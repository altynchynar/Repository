#!/usr/bin/env node

/**
 * Command-line interface for the File Naming Engine
 */

import { Command } from 'commander';
import * as path from 'path';
import { FileNamingEngine } from '../core/engine';
import { NamingCase } from '../core/types';
import { ConfigManager } from '../config/config-manager';
import { batchRename, findFiles, organizeFiles, validateDirectory } from '../operations/file-operations';
import { FILE_EXTENSIONS } from '../core/constants';

const program = new Command();
const packageJson = require('../../package.json');

program
  .name('fne')
  .description('File Naming Engine - Comprehensive file naming and validation tool')
  .version(packageJson.version);

/**
 * Generate command
 */
program
  .command('generate <input>')
  .alias('gen')
  .description('Generate a file name from input')
  .option('-s, --strategy <case>', 'Naming strategy (camelCase, kebab-case, etc.)')
  .option('-t, --template <template>', 'Template pattern')
  .option('-p, --prefix <prefix>', 'Add prefix')
  .option('-x, --suffix <suffix>', 'Add suffix')
  .option('-e, --extension <ext>', 'File extension')
  .option('--timestamp', 'Include timestamp')
  .option('--version <version>', 'Include version')
  .option('--unique', 'Add unique ID')
  .option('--max-length <length>', 'Maximum length', parseInt)
  .action((input, options) => {
    const engine = new FileNamingEngine();

    const result = engine.generate(input, {
      strategy: options.strategy as NamingCase,
      template: options.template,
      prefix: options.prefix,
      suffix: options.suffix,
      extension: options.extension,
      includeTimestamp: options.timestamp,
      includeVersion: options.version,
      metadata: { version: options.version },
      uniqueId: options.unique,
      maxLength: options.maxLength,
    });

    console.log(result);
  });

/**
 * Validate command
 */
program
  .command('validate <filename>')
  .alias('val')
  .description('Validate a file name')
  .option('--platform <platform>', 'Target platform (windows, unix, cross-platform)', 'cross-platform')
  .option('--max-length <length>', 'Maximum length', parseInt)
  .option('--allow-spaces', 'Allow spaces in file name')
  .option('--allow-unicode', 'Allow unicode characters')
  .action((filename, options) => {
    const engine = new FileNamingEngine();

    const result = engine.validate(filename, {
      platform: options.platform,
      maxLength: options.maxLength,
      allowSpaces: options.allowSpaces,
      allowUnicode: options.allowUnicode,
    });

    console.log(`File: ${filename}`);
    console.log(`Valid: ${result.valid ? '✓' : '✗'}`);

    if (result.errors.length > 0) {
      console.log('\nErrors:');
      result.errors.forEach(error => {
        console.log(`  - [${error.code}] ${error.message}`);
      });
    }

    if (result.warnings.length > 0) {
      console.log('\nWarnings:');
      result.warnings.forEach(warning => {
        console.log(`  - [${warning.code}] ${warning.message}`);
      });
    }

    process.exit(result.valid ? 0 : 1);
  });

/**
 * Parse command
 */
program
  .command('parse <filename>')
  .description('Parse a file name into components')
  .action((filename) => {
    const engine = new FileNamingEngine();
    const result = engine.parse(filename);

    console.log('Original:', result.original);
    console.log('Components:');
    console.log('  Name:', result.components.name);
    console.log('  Extension:', result.components.extension || 'none');
    console.log('  Version:', result.components.version || 'none');
    console.log('  Timestamp:', result.components.timestamp || 'none');
    console.log('Detected Case:', result.detectedCase || 'unknown');
    console.log('Valid:', result.valid ? '✓' : '✗');
  });

/**
 * Convert command
 */
program
  .command('convert <filename> <case>')
  .alias('conv')
  .description('Convert file name to different case')
  .action((filename, targetCase) => {
    const engine = new FileNamingEngine();

    if (!Object.values(NamingCase).includes(targetCase as NamingCase)) {
      console.error(`Invalid case: ${targetCase}`);
      console.error('Available cases:', Object.values(NamingCase).join(', '));
      process.exit(1);
    }

    const result = engine.convert(filename, targetCase as NamingCase);
    console.log(result);
  });

/**
 * Sanitize command
 */
program
  .command('sanitize <filename>')
  .alias('san')
  .description('Sanitize a file name (remove illegal characters)')
  .option('--platform <platform>', 'Target platform', 'cross-platform')
  .action((filename, options) => {
    const engine = new FileNamingEngine();
    const result = engine.sanitize(filename, options.platform);
    console.log(result);
  });

/**
 * Batch rename command
 */
program
  .command('batch-rename <directory>')
  .alias('batch')
  .description('Batch rename files in a directory')
  .option('-s, --strategy <case>', 'Naming strategy')
  .option('-p, --pattern <pattern>', 'File pattern (regex)')
  .option('--dry-run', 'Preview changes without applying')
  .option('-r, --recursive', 'Process subdirectories')
  .option('--conflict <resolution>', 'Conflict resolution (skip, overwrite, rename, error)', 'error')
  .action(async (directory, options) => {
    const engine = new FileNamingEngine();

    // Find files
    const pattern = options.pattern ? new RegExp(options.pattern) : undefined;
    const findResult = await findFiles(directory, pattern, options.recursive);

    if (!findResult.success || !findResult.data) {
      console.error('Error finding files:', findResult.message);
      process.exit(1);
    }

    const files = findResult.data;
    console.log(`Found ${files.length} files\n`);

    // Transform function
    const transformer = (fileName: string, index: number) => {
      if (options.strategy) {
        return engine.convert(fileName, options.strategy as NamingCase);
      }
      return fileName;
    };

    // Batch rename
    const result = await batchRename(files, transformer, {
      dryRun: options.dryRun,
      conflictResolution: options.conflict,
      onProgress: (current, total, item) => {
        console.log(`[${current}/${total}] ${item}`);
      },
      onError: (error, item) => {
        console.error(`Error processing ${item}:`, error.message);
      },
    });

    console.log(`\n${result.message}`);
    process.exit(result.success ? 0 : 1);
  });

/**
 * Validate directory command
 */
program
  .command('validate-dir <directory>')
  .description('Validate all files in a directory')
  .option('-r, --recursive', 'Process subdirectories')
  .option('--platform <platform>', 'Target platform', 'cross-platform')
  .action(async (directory, options) => {
    const engine = new FileNamingEngine();

    const result = await validateDirectory(
      directory,
      (fileName) => {
        const validation = engine.validate(fileName, {
          platform: options.platform,
        });

        return {
          valid: validation.valid,
          errors: validation.errors.map(e => e.message),
        };
      },
      options.recursive
    );

    if (!result.success || !result.data) {
      console.error('Error:', result.message);
      process.exit(1);
    }

    const invalidFiles = result.data;

    if (invalidFiles.size === 0) {
      console.log('✓ All files are valid');
      process.exit(0);
    }

    console.log(`✗ Found ${invalidFiles.size} invalid files:\n`);

    for (const [file, errors] of invalidFiles.entries()) {
      console.log(`${file}`);
      errors.forEach(error => console.log(`  - ${error}`));
      console.log();
    }

    process.exit(1);
  });

/**
 * Config commands
 */
const configCmd = program
  .command('config')
  .description('Manage configuration');

configCmd
  .command('init')
  .description('Initialize a new config file')
  .action(() => {
    try {
      const configPath = ConfigManager.init();
      console.log(`✓ Config file created: ${configPath}`);
    } catch (error: any) {
      console.error('Error:', error.message);
      process.exit(1);
    }
  });

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const manager = new ConfigManager();
    const config = manager.get();
    console.log(JSON.stringify(config, null, 2));
  });

/**
 * List strategies command
 */
program
  .command('strategies')
  .alias('strat')
  .description('List available naming strategies')
  .action(() => {
    const engine = new FileNamingEngine();
    const strategies = engine.getStrategies();

    console.log('Available naming strategies:\n');

    strategies.forEach(strategy => {
      console.log(`  ${strategy.case}`);
      console.log(`    Name: ${strategy.name}`);
      console.log(`    Example: ${strategy.transform('my example file name')}`);
      console.log();
    });
  });

/**
 * Info command
 */
program
  .command('info')
  .description('Show engine information')
  .action(() => {
    const engine = new FileNamingEngine();

    console.log('File Naming Engine');
    console.log(`Version: ${packageJson.version}`);
    console.log(`\nStrategies: ${engine.getStrategies().length}`);
    console.log(`Rules: ${engine.getRules().length}`);
    console.log(`Plugins: ${engine.getPlugins().length}`);
  });

program.parse();
