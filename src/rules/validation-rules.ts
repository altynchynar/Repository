/**
 * Validation rules for file names
 */

import {
  ValidationRule,
  ValidationResult,
  ValidationOptions,
} from '../core/types';
import {
  ILLEGAL_CHARS,
  WINDOWS_RESERVED_NAMES,
  DEFAULT_MAX_LENGTH,
  ERROR_CODES,
} from '../core/constants';

/**
 * Create a validation error
 */
function createError(code: string, message: string, field?: string): ValidationResult {
  return {
    valid: false,
    errors: [{ code, message, field, severity: 'error' }],
    warnings: [],
  };
}

/**
 * Create a validation warning
 */
function createWarning(code: string, message: string, field?: string): ValidationResult {
  return {
    valid: true,
    errors: [],
    warnings: [{ code, message, field, severity: 'warning' }],
  };
}

/**
 * Create a success result
 */
function createSuccess(): ValidationResult {
  return {
    valid: true,
    errors: [],
    warnings: [],
  };
}

/**
 * Rule: Check for illegal characters based on platform
 */
export const illegalCharactersRule: ValidationRule = {
  name: 'illegal-characters',
  priority: 1,
  validate: (fileName: string, options?: ValidationOptions): ValidationResult => {
    const platform = options?.platform || 'cross-platform';
    const illegalChars = ILLEGAL_CHARS[platform];

    for (const char of fileName) {
      if (illegalChars.includes(char)) {
        return createError(
          ERROR_CODES.INVALID_CHARACTERS,
          `File name contains illegal character: '${char}' (platform: ${platform})`
        );
      }
    }

    return createSuccess();
  },
};

/**
 * Rule: Check for reserved names (Windows)
 */
export const reservedNameRule: ValidationRule = {
  name: 'reserved-name',
  priority: 2,
  validate: (fileName: string): ValidationResult => {
    const nameWithoutExt = fileName.split('.')[0].toUpperCase();

    if (WINDOWS_RESERVED_NAMES.includes(nameWithoutExt as any)) {
      return createError(
        ERROR_CODES.RESERVED_NAME,
        `File name '${nameWithoutExt}' is reserved on Windows systems`
      );
    }

    return createSuccess();
  },
};

/**
 * Rule: Check maximum length
 */
export const maxLengthRule: ValidationRule = {
  name: 'max-length',
  priority: 3,
  validate: (fileName: string, options?: ValidationOptions): ValidationResult => {
    const maxLength = options?.maxLength || DEFAULT_MAX_LENGTH;

    if (fileName.length > maxLength) {
      return createError(
        ERROR_CODES.TOO_LONG,
        `File name exceeds maximum length of ${maxLength} characters (current: ${fileName.length})`
      );
    }

    // Warning if approaching limit
    if (fileName.length > maxLength * 0.9) {
      return createWarning(
        ERROR_CODES.TOO_LONG,
        `File name is approaching maximum length (${fileName.length}/${maxLength})`
      );
    }

    return createSuccess();
  },
};

/**
 * Rule: Check minimum length
 */
export const minLengthRule: ValidationRule = {
  name: 'min-length',
  priority: 3,
  validate: (fileName: string, options?: ValidationOptions): ValidationResult => {
    const minLength = options?.minLength || 1;

    if (fileName.length < minLength) {
      return createError(
        ERROR_CODES.TOO_SHORT,
        `File name is shorter than minimum length of ${minLength} characters`
      );
    }

    return createSuccess();
  },
};

/**
 * Rule: Check if name is empty
 */
export const emptyNameRule: ValidationRule = {
  name: 'empty-name',
  priority: 1,
  validate: (fileName: string): ValidationResult => {
    if (!fileName || fileName.trim().length === 0) {
      return createError(ERROR_CODES.EMPTY_NAME, 'File name cannot be empty');
    }

    return createSuccess();
  },
};

/**
 * Rule: Check allowed extensions
 */
export const allowedExtensionsRule: ValidationRule = {
  name: 'allowed-extensions',
  priority: 4,
  validate: (fileName: string, options?: ValidationOptions): ValidationResult => {
    if (!options?.allowedExtensions || options.allowedExtensions.length === 0) {
      return createSuccess();
    }

    const extension = fileName.split('.').pop()?.toLowerCase();

    if (!extension) {
      return createWarning(
        ERROR_CODES.INVALID_EXTENSION,
        'File has no extension'
      );
    }

    if (!options.allowedExtensions.includes(extension)) {
      return createError(
        ERROR_CODES.INVALID_EXTENSION,
        `File extension '.${extension}' is not allowed. Allowed: ${options.allowedExtensions.join(', ')}`
      );
    }

    return createSuccess();
  },
};

/**
 * Rule: Check for spaces
 */
export const spacesRule: ValidationRule = {
  name: 'spaces',
  priority: 5,
  validate: (fileName: string, options?: ValidationOptions): ValidationResult => {
    if (options?.allowSpaces === false && fileName.includes(' ')) {
      return createError(
        ERROR_CODES.INVALID_CHARACTERS,
        'File name contains spaces which are not allowed'
      );
    }

    // Warning if spaces at start or end
    if (fileName.startsWith(' ') || fileName.endsWith(' ')) {
      return createWarning(
        ERROR_CODES.ENDS_WITH_SPACE,
        'File name has leading or trailing spaces'
      );
    }

    return createSuccess();
  },
};

/**
 * Rule: Check for unicode characters
 */
export const unicodeRule: ValidationRule = {
  name: 'unicode',
  priority: 5,
  validate: (fileName: string, options?: ValidationOptions): ValidationResult => {
    if (options?.allowUnicode === false && /[^\x00-\x7F]/.test(fileName)) {
      return createWarning(
        ERROR_CODES.INVALID_CHARACTERS,
        'File name contains non-ASCII characters which may cause compatibility issues'
      );
    }

    return createSuccess();
  },
};

/**
 * Rule: Check if starts with dot (hidden file)
 */
export const dotFileRule: ValidationRule = {
  name: 'dot-file',
  priority: 6,
  validate: (fileName: string): ValidationResult => {
    if (fileName.startsWith('.') && fileName.length > 1) {
      return createWarning(
        ERROR_CODES.STARTS_WITH_DOT,
        'File name starts with a dot (hidden file on Unix systems)'
      );
    }

    return createSuccess();
  },
};

/**
 * Rule: Check forbidden patterns
 */
export const forbiddenPatternsRule: ValidationRule = {
  name: 'forbidden-patterns',
  priority: 7,
  validate: (fileName: string, options?: ValidationOptions): ValidationResult => {
    if (!options?.forbiddenPatterns || options.forbiddenPatterns.length === 0) {
      return createSuccess();
    }

    for (const pattern of options.forbiddenPatterns) {
      if (pattern.test(fileName)) {
        return createError(
          ERROR_CODES.FORBIDDEN_PATTERN,
          `File name matches forbidden pattern: ${pattern}`
        );
      }
    }

    return createSuccess();
  },
};

/**
 * Rule: Check required patterns
 */
export const requiredPatternsRule: ValidationRule = {
  name: 'required-patterns',
  priority: 7,
  validate: (fileName: string, options?: ValidationOptions): ValidationResult => {
    if (!options?.requiredPatterns || options.requiredPatterns.length === 0) {
      return createSuccess();
    }

    for (const pattern of options.requiredPatterns) {
      if (!pattern.test(fileName)) {
        return createError(
          ERROR_CODES.MISSING_REQUIRED_PATTERN,
          `File name does not match required pattern: ${pattern}`
        );
      }
    }

    return createSuccess();
  },
};

/**
 * Default validation rules in priority order
 */
export const DEFAULT_RULES: ValidationRule[] = [
  emptyNameRule,
  illegalCharactersRule,
  reservedNameRule,
  maxLengthRule,
  minLengthRule,
  allowedExtensionsRule,
  spacesRule,
  unicodeRule,
  dotFileRule,
  forbiddenPatternsRule,
  requiredPatternsRule,
];

/**
 * Rule registry
 */
export class RuleRegistry {
  private rules: Map<string, ValidationRule> = new Map();

  constructor() {
    // Register default rules
    DEFAULT_RULES.forEach(rule => this.register(rule));
  }

  register(rule: ValidationRule): void {
    this.rules.set(rule.name, rule);
  }

  unregister(ruleName: string): void {
    this.rules.delete(ruleName);
  }

  get(ruleName: string): ValidationRule | undefined {
    return this.rules.get(ruleName);
  }

  getAll(): ValidationRule[] {
    return Array.from(this.rules.values()).sort(
      (a, b) => (a.priority || 999) - (b.priority || 999)
    );
  }
}
