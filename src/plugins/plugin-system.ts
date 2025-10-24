/**
 * Plugin system for extending the file naming engine
 */

import { Plugin, NamingStrategy, ValidationRule } from '../core/types';
import { FileNamingEngine } from '../core/engine';

/**
 * Plugin manager for loading and managing plugins
 */
export class PluginManager {
  private plugins: Map<string, Plugin> = new Map();
  private engine: FileNamingEngine;

  constructor(engine: FileNamingEngine) {
    this.engine = engine;
  }

  /**
   * Load a plugin
   */
  async load(plugin: Plugin): Promise<void> {
    if (this.plugins.has(plugin.name)) {
      throw new Error(`Plugin '${plugin.name}' is already loaded`);
    }

    await plugin.init(this.engine);

    this.plugins.set(plugin.name, plugin);
  }

  /**
   * Unload a plugin
   */
  unload(pluginName: string): boolean {
    return this.plugins.delete(pluginName);
  }

  /**
   * Get a loaded plugin
   */
  get(pluginName: string): Plugin | undefined {
    return this.plugins.get(pluginName);
  }

  /**
   * Get all loaded plugins
   */
  getAll(): Plugin[] {
    return Array.from(this.plugins.values());
  }

  /**
   * Check if plugin is loaded
   */
  isLoaded(pluginName: string): boolean {
    return this.plugins.has(pluginName);
  }
}

/**
 * Base class for creating plugins
 */
export abstract class BasePlugin implements Plugin {
  abstract name: string;
  abstract version: string;

  strategies?: NamingStrategy[];
  rules?: ValidationRule[];
  templates?: Record<string, string>;

  async init(engine: FileNamingEngine): Promise<void> {
    // Override in subclass if needed
  }
}

/**
 * Example plugin: Git-friendly naming
 */
export class GitFriendlyPlugin extends BasePlugin {
  name = 'git-friendly';
  version = '1.0.0';

  rules: ValidationRule[] = [
    {
      name: 'git-friendly',
      priority: 100,
      validate: (fileName: string) => {
        const errors = [];
        const warnings = [];

        // Check for spaces
        if (fileName.includes(' ')) {
          warnings.push({
            code: 'GIT_SPACES',
            message: 'File name contains spaces (use hyphens or underscores for better Git compatibility)',
            severity: 'warning' as const,
          });
        }

        // Check for uppercase letters
        if (/[A-Z]/.test(fileName)) {
          warnings.push({
            code: 'GIT_UPPERCASE',
            message: 'File name contains uppercase letters (lowercase is recommended for Git)',
            severity: 'warning' as const,
          });
        }

        return {
          valid: errors.length === 0,
          errors,
          warnings,
        };
      },
    },
  ];
}

/**
 * Example plugin: Timestamp utilities
 */
export class TimestampPlugin extends BasePlugin {
  name = 'timestamp';
  version = '1.0.0';

  templates = {
    'timestamp-iso': '{date:YYYY-MM-DD}T{time:HH-mm-ss}_{name}',
    'timestamp-unix': '{timestamp}_{name}',
    'timestamp-short': '{date:YYMMDD}_{name}',
  };

  async init(engine: FileNamingEngine): Promise<void> {
    const templateEngine = engine.getTemplateEngine();

    // Register custom resolver for relative dates
    templateEngine.registerResolver('days-ago', {
      resolve: (variable: string, context?: any) => {
        const days = context?.daysAgo || 0;
        const date = new Date();
        date.setDate(date.getDate() - days);
        return date.toISOString().split('T')[0];
      },
    });
  }
}

/**
 * Example plugin: Semantic versioning
 */
export class SemanticVersionPlugin extends BasePlugin {
  name = 'semantic-version';
  version = '1.0.0';

  rules: ValidationRule[] = [
    {
      name: 'semver',
      priority: 50,
      validate: (fileName: string) => {
        const errors = [];
        const warnings = [];

        // Check if file name contains version
        const versionPattern = /v?(\d+\.\d+\.\d+)/;
        const match = fileName.match(versionPattern);

        if (match) {
          // Validate semantic version format
          const version = match[1];
          const parts = version.split('.').map(Number);

          if (parts.some(isNaN)) {
            errors.push({
              code: 'INVALID_SEMVER',
              message: 'Invalid semantic version format',
              severity: 'error' as const,
            });
          }
        }

        return {
          valid: errors.length === 0,
          errors,
          warnings,
        };
      },
    },
  ];

  templates = {
    'versioned-major': '{name}_v{major}.0.0',
    'versioned-minor': '{name}_v{major}.{minor}.0',
    'versioned-patch': '{name}_v{major}.{minor}.{patch}',
  };
}

/**
 * Example plugin: Media file naming
 */
export class MediaFilePlugin extends BasePlugin {
  name = 'media-file';
  version = '1.0.0';

  templates = {
    'photo': '{date:YYYY-MM-DD}_{location}_{event}',
    'video': '{date:YYYY-MM-DD}_{time:HH-mm}_{description}',
    'audio': '{artist}_{title}_{date:YYYY}',
  };

  rules: ValidationRule[] = [
    {
      name: 'media-extension',
      priority: 40,
      validate: (fileName: string, options?: any) => {
        const errors = [];
        const warnings = [];

        const mediaExtensions = [
          'jpg', 'jpeg', 'png', 'gif', 'webp', 'svg',
          'mp4', 'avi', 'mov', 'mkv', 'webm',
          'mp3', 'wav', 'flac', 'aac', 'ogg',
        ];

        const ext = fileName.split('.').pop()?.toLowerCase();

        if (ext && !mediaExtensions.includes(ext)) {
          warnings.push({
            code: 'NON_MEDIA_EXT',
            message: 'File extension is not a common media format',
            severity: 'warning' as const,
          });
        }

        return {
          valid: true,
          errors,
          warnings,
        };
      },
    },
  ];
}

/**
 * Plugin factory for creating custom plugins
 */
export function createPlugin(config: {
  name: string;
  version: string;
  strategies?: NamingStrategy[];
  rules?: ValidationRule[];
  templates?: Record<string, string>;
  init?: (engine: FileNamingEngine) => void | Promise<void>;
}): Plugin {
  return {
    name: config.name,
    version: config.version,
    strategies: config.strategies,
    rules: config.rules,
    templates: config.templates,
    init: config.init || (() => {}),
  };
}
