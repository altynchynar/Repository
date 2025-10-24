/**
 * Main File Naming Engine
 * Central orchestrator for all file naming operations
 */

import {
  EngineConfig,
  GenerationOptions,
  ValidationOptions,
  ValidationResult,
  ParseResult,
  FileNameComponents,
  NamingCase,
  NamingStrategy,
  ValidationRule,
  Plugin,
} from './types';
import { NAMING_STRATEGIES, getStrategy, detectCase, convertCase } from '../strategies/naming-strategies';
import { RuleRegistry, DEFAULT_RULES } from '../rules/validation-rules';
import { TemplateEngine, TEMPLATE_PRESETS } from '../templates/template-engine';
import { ILLEGAL_CHARS } from './constants';

export class FileNamingEngine {
  private config: EngineConfig;
  private ruleRegistry: RuleRegistry;
  private templateEngine: TemplateEngine;
  private strategies: Map<NamingCase, NamingStrategy>;
  private plugins: Plugin[] = [];

  constructor(config: EngineConfig = {}) {
    this.config = config;
    this.ruleRegistry = new RuleRegistry();
    this.templateEngine = new TemplateEngine();
    this.strategies = new Map(NAMING_STRATEGIES);

    // Register custom strategies
    if (config.customStrategies) {
      config.customStrategies.forEach(strategy => {
        this.registerStrategy(strategy);
      });
    }

    // Register custom rules
    if (config.customRules) {
      config.customRules.forEach(rule => {
        this.ruleRegistry.register(rule);
      });
    }

    // Load plugins
    if (config.plugins) {
      config.plugins.forEach(plugin => this.loadPlugin(plugin));
    }
  }

  /**
   * Generate a file name from input
   */
  generate(input: string, options: GenerationOptions = {}): string {
    const opts = { ...this.config.generationOptions, ...options };
    let result = input;

    // Apply template if provided
    if (opts.template) {
      result = this.templateEngine.process(opts.template, {
        name: input,
        ...opts.metadata,
      });
    }

    // Extract name and extension
    const parts = result.split('.');
    const extension = opts.extension || (parts.length > 1 ? parts.pop() : undefined);
    let name = parts.join('.');

    // Apply naming strategy
    if (opts.strategy) {
      const strategy = this.strategies.get(opts.strategy);
      if (strategy) {
        name = strategy.transform(name);
      }
    }

    // Add prefix
    if (opts.prefix) {
      name = opts.prefix + name;
    }

    // Add suffix
    if (opts.suffix) {
      name = name + opts.suffix;
    }

    // Add timestamp
    if (opts.includeTimestamp) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      name = `${name}_${timestamp}`;
    }

    // Add version
    if (opts.includeVersion && opts.metadata?.version) {
      name = `${name}_v${opts.metadata.version}`;
    }

    // Add unique ID
    if (opts.uniqueId) {
      const { nanoid } = require('nanoid');
      const id = nanoid(opts.idLength || 8);
      name = `${name}_${id}`;
    }

    // Add extension
    if (extension) {
      name = `${name}.${extension}`;
    }

    // Apply max length constraint
    if (opts.maxLength && name.length > opts.maxLength) {
      const excess = name.length - opts.maxLength;
      const nameWithoutExt = extension ? name.slice(0, -(extension.length + 1)) : name;
      const truncated = nameWithoutExt.slice(0, -excess);
      name = extension ? `${truncated}.${extension}` : truncated;
    }

    return name;
  }

  /**
   * Validate a file name
   */
  validate(fileName: string, options?: ValidationOptions): ValidationResult {
    const opts = { ...this.config.validationOptions, ...options };
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    // Get all rules and apply them
    const rules = this.ruleRegistry.getAll();

    for (const rule of rules) {
      const ruleResult = rule.validate(fileName, opts);

      if (!ruleResult.valid) {
        result.valid = false;
      }

      result.errors.push(...ruleResult.errors);
      result.warnings.push(...ruleResult.warnings);
    }

    // Apply custom rules from options
    if (opts.customRules) {
      for (const rule of opts.customRules) {
        const ruleResult = rule.validate(fileName, opts);

        if (!ruleResult.valid) {
          result.valid = false;
        }

        result.errors.push(...ruleResult.errors);
        result.warnings.push(...ruleResult.warnings);
      }
    }

    return result;
  }

  /**
   * Parse a file name into components
   */
  parse(fileName: string): ParseResult {
    const parts = fileName.split('.');
    const extension = parts.length > 1 ? parts.pop() : undefined;
    const name = parts.join('.');

    // Detect naming case
    const detectedCase = detectCase(name);

    // Extract version if present
    const versionMatch = name.match(/_v?(\d+\.\d+\.\d+|\d+)/);
    const version = versionMatch ? versionMatch[1] : undefined;

    // Extract timestamp if present
    const timestampMatch = name.match(/(\d{4}-\d{2}-\d{2}[_T]\d{2}-\d{2}-\d{2})/);
    const timestamp = timestampMatch ? timestampMatch[1] : undefined;

    const components: FileNameComponents = {
      base: fileName,
      name,
      extension,
      version,
      timestamp,
      metadata: {},
    };

    const validation = this.validate(fileName);

    return {
      original: fileName,
      components,
      detectedCase: detectedCase || undefined,
      valid: validation.valid,
    };
  }

  /**
   * Sanitize a file name (remove illegal characters)
   */
  sanitize(fileName: string, platform: 'windows' | 'unix' | 'cross-platform' = 'cross-platform'): string {
    const illegalChars = ILLEGAL_CHARS[platform];
    let sanitized = fileName;

    // Replace illegal characters with underscores
    for (const char of illegalChars) {
      sanitized = sanitized.replace(new RegExp(`\\${char}`, 'g'), '_');
    }

    // Remove consecutive underscores
    sanitized = sanitized.replace(/_+/g, '_');

    // Remove leading/trailing underscores and spaces
    sanitized = sanitized.trim().replace(/^[_\s]+|[_\s]+$/g, '');

    return sanitized;
  }

  /**
   * Normalize a file name (sanitize + apply default case)
   */
  normalize(fileName: string, targetCase?: NamingCase): string {
    let normalized = this.sanitize(fileName);

    if (targetCase) {
      const parts = normalized.split('.');
      const extension = parts.length > 1 ? parts.pop() : undefined;
      const name = parts.join('.');

      const transformedName = convertCase(name, targetCase);
      normalized = extension ? `${transformedName}.${extension}` : transformedName;
    }

    return normalized;
  }

  /**
   * Convert file name to different case
   */
  convert(fileName: string, targetCase: NamingCase): string {
    return this.normalize(fileName, targetCase);
  }

  /**
   * Register a custom naming strategy
   */
  registerStrategy(strategy: NamingStrategy): void {
    this.strategies.set(strategy.case, strategy);
  }

  /**
   * Register a custom validation rule
   */
  registerRule(rule: ValidationRule): void {
    this.ruleRegistry.register(rule);
  }

  /**
   * Load a plugin
   */
  async loadPlugin(plugin: Plugin): Promise<void> {
    await plugin.init(this);

    if (plugin.strategies) {
      plugin.strategies.forEach(strategy => this.registerStrategy(strategy));
    }

    if (plugin.rules) {
      plugin.rules.forEach(rule => this.registerRule(rule));
    }

    if (plugin.templates) {
      Object.entries(plugin.templates).forEach(([name, template]) => {
        // Store templates in config
        this.config.templates = this.config.templates || {};
        this.config.templates[name] = template;
      });
    }

    this.plugins.push(plugin);
  }

  /**
   * Get template engine
   */
  getTemplateEngine(): TemplateEngine {
    return this.templateEngine;
  }

  /**
   * Get available strategies
   */
  getStrategies(): NamingStrategy[] {
    return Array.from(this.strategies.values());
  }

  /**
   * Get validation rules
   */
  getRules(): ValidationRule[] {
    return this.ruleRegistry.getAll();
  }

  /**
   * Get loaded plugins
   */
  getPlugins(): Plugin[] {
    return this.plugins;
  }

  /**
   * Get configuration
   */
  getConfig(): EngineConfig {
    return this.config;
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<EngineConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

/**
 * Create a new engine instance
 */
export function createEngine(config?: EngineConfig): FileNamingEngine {
  return new FileNamingEngine(config);
}

/**
 * Default engine instance (singleton)
 */
let defaultEngine: FileNamingEngine | null = null;

export function getDefaultEngine(): FileNamingEngine {
  if (!defaultEngine) {
    defaultEngine = new FileNamingEngine();
  }
  return defaultEngine;
}
