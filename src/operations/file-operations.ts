/**
 * File system operations for the naming engine
 */

import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';
import {
  OperationResult,
  BatchOptions,
  FileInfo,
  ConflictResolution,
} from '../core/types';

const readdir = promisify(fs.readdir);
const stat = promisify(fs.stat);
const rename = promisify(fs.rename);
const access = promisify(fs.access);

/**
 * Get file information
 */
export async function getFileInfo(filePath: string): Promise<OperationResult<FileInfo>> {
  try {
    const stats = await stat(filePath);
    const parsed = path.parse(filePath);

    const info: FileInfo = {
      path: filePath,
      name: parsed.base,
      extension: parsed.ext.slice(1),
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
    };

    return {
      success: true,
      data: info,
    };
  } catch (error) {
    return {
      success: false,
      error: error as Error,
      message: `Failed to get file info: ${(error as Error).message}`,
    };
  }
}

/**
 * Check if file exists
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath, fs.constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * Rename a single file
 */
export async function renameFile(
  oldPath: string,
  newPath: string,
  conflictResolution: ConflictResolution = 'error'
): Promise<OperationResult<string>> {
  try {
    // Check if source exists
    if (!(await fileExists(oldPath))) {
      return {
        success: false,
        error: new Error('Source file does not exist'),
        message: `Source file does not exist: ${oldPath}`,
      };
    }

    // Handle conflict
    if (await fileExists(newPath)) {
      switch (conflictResolution) {
        case 'skip':
          return {
            success: false,
            message: `Skipped: destination already exists: ${newPath}`,
          };

        case 'overwrite':
          // Continue with rename (will overwrite)
          break;

        case 'rename':
          // Generate unique name
          newPath = await generateUniquePath(newPath);
          break;

        case 'error':
        default:
          return {
            success: false,
            error: new Error('Destination file already exists'),
            message: `Destination file already exists: ${newPath}`,
          };
      }
    }

    await rename(oldPath, newPath);

    return {
      success: true,
      data: newPath,
      message: `Renamed: ${oldPath} -> ${newPath}`,
    };
  } catch (error) {
    return {
      success: false,
      error: error as Error,
      message: `Failed to rename file: ${(error as Error).message}`,
    };
  }
}

/**
 * Generate a unique file path by adding a number suffix
 */
async function generateUniquePath(filePath: string): Promise<string> {
  const parsed = path.parse(filePath);
  let counter = 1;
  let uniquePath = filePath;

  while (await fileExists(uniquePath)) {
    const newName = `${parsed.name}_${counter}${parsed.ext}`;
    uniquePath = path.join(parsed.dir, newName);
    counter++;
  }

  return uniquePath;
}

/**
 * Batch rename files
 */
export async function batchRename(
  files: string[],
  transformer: (fileName: string, index: number) => string,
  options: BatchOptions = {}
): Promise<OperationResult<Map<string, string>>> {
  const {
    dryRun = false,
    conflictResolution = 'error',
    onProgress,
    onError,
  } = options;

  const results = new Map<string, string>();
  const errors: Error[] = [];

  for (let i = 0; i < files.length; i++) {
    const oldPath = files[i];
    const parsed = path.parse(oldPath);
    const newName = transformer(parsed.base, i);
    const newPath = path.join(parsed.dir, newName);

    if (onProgress) {
      onProgress(i + 1, files.length, oldPath);
    }

    if (dryRun) {
      results.set(oldPath, newPath);
      continue;
    }

    const result = await renameFile(oldPath, newPath, conflictResolution);

    if (result.success && result.data) {
      results.set(oldPath, result.data);
    } else {
      const error = result.error || new Error(result.message);
      errors.push(error);

      if (onError) {
        onError(error, oldPath);
      }
    }
  }

  return {
    success: errors.length === 0,
    data: results,
    message: dryRun
      ? `Dry run: ${files.length} files would be renamed`
      : `Renamed ${results.size} of ${files.length} files`,
  };
}

/**
 * Find files in directory matching pattern
 */
export async function findFiles(
  directory: string,
  pattern?: RegExp,
  recursive: boolean = false
): Promise<OperationResult<string[]>> {
  try {
    const files: string[] = [];

    async function scan(dir: string) {
      const entries = await readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory() && recursive) {
          await scan(fullPath);
        } else if (entry.isFile()) {
          if (!pattern || pattern.test(entry.name)) {
            files.push(fullPath);
          }
        }
      }
    }

    await scan(directory);

    return {
      success: true,
      data: files,
      message: `Found ${files.length} files`,
    };
  } catch (error) {
    return {
      success: false,
      error: error as Error,
      message: `Failed to find files: ${(error as Error).message}`,
    };
  }
}

/**
 * Organize files into directories based on a categorizer function
 */
export async function organizeFiles(
  files: string[],
  categorizer: (fileName: string) => string,
  options: BatchOptions = {}
): Promise<OperationResult<Map<string, string[]>>> {
  const {
    dryRun = false,
    onProgress,
    onError,
  } = options;

  const categories = new Map<string, string[]>();
  const errors: Error[] = [];

  for (let i = 0; i < files.length; i++) {
    const filePath = files[i];
    const parsed = path.parse(filePath);
    const category = categorizer(parsed.base);

    if (onProgress) {
      onProgress(i + 1, files.length, filePath);
    }

    // Create category directory if it doesn't exist
    const categoryDir = path.join(parsed.dir, category);

    if (!dryRun) {
      try {
        if (!fs.existsSync(categoryDir)) {
          fs.mkdirSync(categoryDir, { recursive: true });
        }

        const newPath = path.join(categoryDir, parsed.base);
        await rename(filePath, newPath);

        if (!categories.has(category)) {
          categories.set(category, []);
        }
        categories.get(category)!.push(newPath);
      } catch (error) {
        errors.push(error as Error);
        if (onError) {
          onError(error as Error, filePath);
        }
      }
    } else {
      if (!categories.has(category)) {
        categories.set(category, []);
      }
      categories.get(category)!.push(path.join(categoryDir, parsed.base));
    }
  }

  return {
    success: errors.length === 0,
    data: categories,
    message: dryRun
      ? `Dry run: ${files.length} files would be organized into ${categories.size} categories`
      : `Organized ${files.length} files into ${categories.size} categories`,
  };
}

/**
 * Batch validate file names in directory
 */
export async function validateDirectory(
  directory: string,
  validator: (fileName: string) => { valid: boolean; errors: string[] },
  recursive: boolean = false
): Promise<OperationResult<Map<string, string[]>>> {
  const findResult = await findFiles(directory, undefined, recursive);

  if (!findResult.success || !findResult.data) {
    return {
      success: false,
      error: findResult.error,
      message: findResult.message,
    };
  }

  const invalidFiles = new Map<string, string[]>();

  for (const filePath of findResult.data) {
    const parsed = path.parse(filePath);
    const result = validator(parsed.base);

    if (!result.valid) {
      invalidFiles.set(filePath, result.errors);
    }
  }

  return {
    success: invalidFiles.size === 0,
    data: invalidFiles,
    message: invalidFiles.size === 0
      ? 'All files are valid'
      : `Found ${invalidFiles.size} invalid files`,
  };
}
