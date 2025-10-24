/**
 * Configuration management for the file naming engine
 */

import * as fs from 'fs';
import * as path from 'path';
import { EngineConfig, NamingCase } from '../core/types';

/**
 * Default configuration file name
 */
export const DEFAULT_CONFIG_FILE = '.fne.config.json';

/**
 * Configuration manager
 */
export class ConfigManager {
  private configPath: string;
  private config: EngineConfig;

  constructor(configPath?: string) {
    this.configPath = configPath || this.findConfigFile() || DEFAULT_CONFIG_FILE;
    this.config = this.load();
  }

  /**
   * Load configuration from file
   */
  load(): EngineConfig {
    if (fs.existsSync(this.configPath)) {
      try {
        const content = fs.readFileSync(this.configPath, 'utf-8');
        return JSON.parse(content);
      } catch (error) {
        console.warn(`Failed to load config from ${this.configPath}:`, error);
      }
    }

    return this.getDefaultConfig();
  }

  /**
   * Save configuration to file
   */
  save(config?: EngineConfig): void {
    const configToSave = config || this.config;

    try {
      const content = JSON.stringify(configToSave, null, 2);
      fs.writeFileSync(this.configPath, content, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to save config to ${this.configPath}: ${error}`);
    }
  }

  /**
   * Get current configuration
   */
  get(): EngineConfig {
    return this.config;
  }

  /**
   * Update configuration
   */
  update(updates: Partial<EngineConfig>): void {
    this.config = { ...this.config, ...updates };
  }

  /**
   * Reset to default configuration
   */
  reset(): void {
    this.config = this.getDefaultConfig();
  }

  /**
   * Find configuration file in current or parent directories
   */
  private findConfigFile(): string | null {
    let currentDir = process.cwd();
    const root = path.parse(currentDir).root;

    while (currentDir !== root) {
      const configPath = path.join(currentDir, DEFAULT_CONFIG_FILE);
      if (fs.existsSync(configPath)) {
        return configPath;
      }
      currentDir = path.dirname(currentDir);
    }

    return null;
  }

  /**
   * Get default configuration
   */
  private getDefaultConfig(): EngineConfig {
    return {
      defaultStrategy: NamingCase.KEBAB_CASE,
      validationOptions: {
        maxLength: 255,
        minLength: 1,
        allowSpaces: false,
        allowUnicode: false,
        platform: 'cross-platform',
      },
      generationOptions: {
        strategy: NamingCase.KEBAB_CASE,
        maxLength: 255,
      },
      templates: {
        default: '{name}',
        timestamped: '{date:YYYY-MM-DD}_{name}',
        versioned: '{name}_v{version}',
        unique: '{name}_{nanoid:8}',
      },
    };
  }

  /**
   * Create a new config file with defaults
   */
  static init(targetPath?: string): string {
    const configPath = targetPath || path.join(process.cwd(), DEFAULT_CONFIG_FILE);

    if (fs.existsSync(configPath)) {
      throw new Error(`Config file already exists: ${configPath}`);
    }

    const manager = new ConfigManager(configPath);
    manager.save(manager.getDefaultConfig());

    return configPath;
  }

  /**
   * Validate configuration
   */
  static validate(config: EngineConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (config.defaultStrategy && !Object.values(NamingCase).includes(config.defaultStrategy)) {
      errors.push(`Invalid default strategy: ${config.defaultStrategy}`);
    }

    if (config.validationOptions) {
      const { maxLength, minLength } = config.validationOptions;

      if (maxLength !== undefined && maxLength < 1) {
        errors.push('maxLength must be at least 1');
      }

      if (minLength !== undefined && minLength < 0) {
        errors.push('minLength must be non-negative');
      }

      if (maxLength !== undefined && minLength !== undefined && minLength > maxLength) {
        errors.push('minLength cannot be greater than maxLength');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

/**
 * Load configuration from file or return default
 */
export function loadConfig(configPath?: string): EngineConfig {
  const manager = new ConfigManager(configPath);
  return manager.get();
}

/**
 * Save configuration to file
 */
export function saveConfig(config: EngineConfig, configPath?: string): void {
  const manager = new ConfigManager(configPath);
  manager.save(config);
}
