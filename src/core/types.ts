/**
 * Core types and interfaces for the File Naming Engine
 */

/**
 * Naming case styles
 */
export enum NamingCase {
  CAMEL_CASE = 'camelCase',
  PASCAL_CASE = 'PascalCase',
  SNAKE_CASE = 'snake_case',
  KEBAB_CASE = 'kebab-case',
  CONSTANT_CASE = 'CONSTANT_CASE',
  DOT_CASE = 'dot.case',
  PATH_CASE = 'path/case',
  TRAIN_CASE = 'Train-Case',
  LOWER_CASE = 'lowercase',
  UPPER_CASE = 'UPPERCASE',
}

/**
 * File name components
 */
export interface FileNameComponents {
  base: string;
  name: string;
  extension?: string;
  version?: string;
  timestamp?: string;
  metadata?: Record<string, any>;
}

/**
 * Options for file name generation
 */
export interface GenerationOptions {
  strategy?: NamingCase;
  template?: string;
  prefix?: string;
  suffix?: string;
  extension?: string;
  includeTimestamp?: boolean;
  includeVersion?: boolean;
  separator?: string;
  maxLength?: number;
  metadata?: Record<string, any>;
  uniqueId?: boolean;
  idLength?: number;
}

/**
 * Options for file name validation
 */
export interface ValidationOptions {
  allowedCases?: NamingCase[];
  maxLength?: number;
  minLength?: number;
  allowedExtensions?: string[];
  forbiddenPatterns?: RegExp[];
  requiredPatterns?: RegExp[];
  allowSpaces?: boolean;
  allowUnicode?: boolean;
  platform?: 'windows' | 'unix' | 'cross-platform';
  customRules?: ValidationRule[];
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

/**
 * Validation error
 */
export interface ValidationError {
  code: string;
  message: string;
  field?: string;
  severity: 'error';
}

/**
 * Validation warning
 */
export interface ValidationWarning {
  code: string;
  message: string;
  field?: string;
  severity: 'warning';
}

/**
 * Validation rule interface
 */
export interface ValidationRule {
  name: string;
  validate: (fileName: string, options?: any) => ValidationResult;
  priority?: number;
}

/**
 * Naming strategy interface
 */
export interface NamingStrategy {
  name: string;
  case: NamingCase;
  transform: (input: string) => string;
  validate: (input: string) => boolean;
}

/**
 * Template variable resolver
 */
export interface TemplateResolver {
  resolve: (variable: string, context?: any) => string;
}

/**
 * File operation result
 */
export interface OperationResult<T = any> {
  success: boolean;
  data?: T;
  error?: Error;
  message?: string;
}

/**
 * Batch operation options
 */
export interface BatchOptions {
  dryRun?: boolean;
  conflictResolution?: 'skip' | 'overwrite' | 'rename' | 'error';
  onProgress?: (current: number, total: number, item: string) => void;
  onError?: (error: Error, item: string) => void;
}

/**
 * Plugin interface
 */
export interface Plugin {
  name: string;
  version: string;
  init: (engine: any) => void | Promise<void>;
  strategies?: NamingStrategy[];
  rules?: ValidationRule[];
  templates?: Record<string, string>;
}

/**
 * Configuration interface
 */
export interface EngineConfig {
  defaultStrategy?: NamingCase;
  validationOptions?: ValidationOptions;
  generationOptions?: GenerationOptions;
  plugins?: Plugin[];
  customStrategies?: NamingStrategy[];
  customRules?: ValidationRule[];
  templates?: Record<string, string>;
}

/**
 * Parse result
 */
export interface ParseResult {
  original: string;
  components: FileNameComponents;
  detectedCase?: NamingCase;
  valid: boolean;
}

/**
 * Conflict resolution strategy
 */
export type ConflictResolution = 'skip' | 'overwrite' | 'rename' | 'error';

/**
 * File info for operations
 */
export interface FileInfo {
  path: string;
  name: string;
  extension?: string;
  size?: number;
  created?: Date;
  modified?: Date;
}
