/**
 * Constants used throughout the file naming engine
 */

/**
 * Platform-specific illegal characters
 */
export const ILLEGAL_CHARS = {
  windows: ['<', '>', ':', '"', '/', '\\', '|', '?', '*'],
  unix: ['\0', '/'],
  crossPlatform: ['<', '>', ':', '"', '/', '\\', '|', '?', '*', '\0'],
} as const;

/**
 * Reserved names on Windows
 */
export const WINDOWS_RESERVED_NAMES = [
  'CON', 'PRN', 'AUX', 'NUL',
  'COM1', 'COM2', 'COM3', 'COM4', 'COM5', 'COM6', 'COM7', 'COM8', 'COM9',
  'LPT1', 'LPT2', 'LPT3', 'LPT4', 'LPT5', 'LPT6', 'LPT7', 'LPT8', 'LPT9',
] as const;

/**
 * Default maximum file name length (most filesystems)
 */
export const DEFAULT_MAX_LENGTH = 255;

/**
 * Common file extensions by category
 */
export const FILE_EXTENSIONS = {
  image: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico'],
  video: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'],
  audio: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a'],
  document: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'],
  spreadsheet: ['xls', 'xlsx', 'csv', 'ods'],
  presentation: ['ppt', 'pptx', 'odp'],
  code: ['js', 'ts', 'py', 'java', 'cpp', 'c', 'go', 'rs', 'php', 'rb'],
  web: ['html', 'css', 'scss', 'sass', 'less'],
  data: ['json', 'xml', 'yaml', 'yml', 'toml', 'ini'],
  archive: ['zip', 'tar', 'gz', 'rar', '7z', 'bz2'],
} as const;

/**
 * Template variable patterns
 */
export const TEMPLATE_PATTERNS = {
  VARIABLE: /\{([^}]+)\}/g,
  DATE: /\{date(?::([^}]+))?\}/g,
  TIME: /\{time(?::([^}]+))?\}/g,
  TIMESTAMP: /\{timestamp\}/g,
  UUID: /\{uuid\}/g,
  NANOID: /\{nanoid(?::(\d+))?\}/g,
  RANDOM: /\{random(?::(\d+))?\}/g,
  INDEX: /\{index(?::(\d+))?\}/g,
  VERSION: /\{version\}/g,
} as const;

/**
 * Validation error codes
 */
export const ERROR_CODES = {
  INVALID_CHARACTERS: 'INVALID_CHARACTERS',
  RESERVED_NAME: 'RESERVED_NAME',
  TOO_LONG: 'TOO_LONG',
  TOO_SHORT: 'TOO_SHORT',
  INVALID_EXTENSION: 'INVALID_EXTENSION',
  INVALID_CASE: 'INVALID_CASE',
  FORBIDDEN_PATTERN: 'FORBIDDEN_PATTERN',
  MISSING_REQUIRED_PATTERN: 'MISSING_REQUIRED_PATTERN',
  EMPTY_NAME: 'EMPTY_NAME',
  STARTS_WITH_DOT: 'STARTS_WITH_DOT',
  ENDS_WITH_SPACE: 'ENDS_WITH_SPACE',
} as const;

/**
 * Default separators for different cases
 */
export const CASE_SEPARATORS = {
  snake_case: '_',
  'kebab-case': '-',
  'dot.case': '.',
  'path/case': '/',
  'Train-Case': '-',
} as const;
