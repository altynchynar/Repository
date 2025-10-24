/**
 * File Naming Engine - Main Export
 *
 * A comprehensive, extensible file naming engine with validation,
 * generation, and transformation capabilities.
 */

// Core exports
export { FileNamingEngine, createEngine, getDefaultEngine } from './core/engine';
export * from './core/types';
export * from './core/constants';

// Strategy exports
export {
  NAMING_STRATEGIES,
  getStrategy,
  detectCase,
  convertCase,
  camelCaseStrategy,
  pascalCaseStrategy,
  snakeCaseStrategy,
  kebabCaseStrategy,
  constantCaseStrategy,
  dotCaseStrategy,
  pathCaseStrategy,
  trainCaseStrategy,
  lowerCaseStrategy,
  upperCaseStrategy,
} from './strategies/naming-strategies';

// Rule exports
export {
  DEFAULT_RULES,
  RuleRegistry,
  illegalCharactersRule,
  reservedNameRule,
  maxLengthRule,
  minLengthRule,
  emptyNameRule,
  allowedExtensionsRule,
  spacesRule,
  unicodeRule,
  dotFileRule,
  forbiddenPatternsRule,
  requiredPatternsRule,
} from './rules/validation-rules';

// Template exports
export {
  TemplateEngine,
  TEMPLATE_PRESETS,
  TemplateContext,
} from './templates/template-engine';

// Operation exports
export {
  getFileInfo,
  fileExists,
  renameFile,
  batchRename,
  findFiles,
  organizeFiles,
  validateDirectory,
} from './operations/file-operations';

// Plugin exports
export {
  PluginManager,
  BasePlugin,
  GitFriendlyPlugin,
  TimestampPlugin,
  SemanticVersionPlugin,
  MediaFilePlugin,
  createPlugin,
} from './plugins/plugin-system';

// Config exports
export {
  ConfigManager,
  loadConfig,
  saveConfig,
  DEFAULT_CONFIG_FILE,
} from './config/config-manager';

/**
 * Quick start examples
 */

// Example 1: Generate a file name
// const engine = createEngine();
// const fileName = engine.generate('my file name', {
//   strategy: NamingCase.KEBAB_CASE,
//   extension: 'txt',
//   includeTimestamp: true
// });

// Example 2: Validate a file name
// const engine = createEngine();
// const result = engine.validate('my-file.txt', {
//   maxLength: 255,
//   platform: 'cross-platform'
// });
// console.log(result.valid);

// Example 3: Convert case
// const engine = createEngine();
// const converted = engine.convert('MyFileName.txt', NamingCase.SNAKE_CASE);
// console.log(converted); // my_file_name.txt

// Example 4: Parse file name
// const engine = createEngine();
// const parsed = engine.parse('my-file_v1.2.3_2024-01-01.txt');
// console.log(parsed.components);

// Example 5: Use templates
// const engine = createEngine();
// const fileName = engine.generate('report', {
//   template: '{date:YYYY-MM-DD}_{name}_{nanoid:8}',
//   extension: 'pdf'
// });
