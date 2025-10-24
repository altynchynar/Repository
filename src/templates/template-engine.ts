/**
 * Template engine for generating file names from patterns
 */

import { nanoid } from 'nanoid';
import { TemplateResolver } from '../core/types';
import { TEMPLATE_PATTERNS } from '../core/constants';

/**
 * Template context for variable resolution
 */
export interface TemplateContext {
  [key: string]: any;
  date?: Date;
  index?: number;
  version?: string;
}

/**
 * Built-in template resolvers
 */
export class TemplateEngine {
  private customResolvers: Map<string, TemplateResolver> = new Map();
  private context: TemplateContext = {};

  /**
   * Set the context for template resolution
   */
  setContext(context: TemplateContext): void {
    this.context = { ...this.context, ...context };
  }

  /**
   * Register a custom template resolver
   */
  registerResolver(name: string, resolver: TemplateResolver): void {
    this.customResolvers.set(name, resolver);
  }

  /**
   * Process a template string and replace variables
   */
  process(template: string, context?: TemplateContext): string {
    const ctx = { ...this.context, ...context };
    let result = template;

    // Process {date:format} - Date formatting
    result = result.replace(TEMPLATE_PATTERNS.DATE, (match, format) => {
      const date = ctx.date || new Date();
      return this.formatDate(date, format || 'YYYY-MM-DD');
    });

    // Process {time:format} - Time formatting
    result = result.replace(TEMPLATE_PATTERNS.TIME, (match, format) => {
      const date = ctx.date || new Date();
      return this.formatTime(date, format || 'HH-mm-ss');
    });

    // Process {timestamp} - Unix timestamp
    result = result.replace(TEMPLATE_PATTERNS.TIMESTAMP, () => {
      const date = ctx.date || new Date();
      return date.getTime().toString();
    });

    // Process {uuid} - UUID v4
    result = result.replace(TEMPLATE_PATTERNS.UUID, () => {
      return this.generateUUID();
    });

    // Process {nanoid:length} - Nano ID
    result = result.replace(TEMPLATE_PATTERNS.NANOID, (match, length) => {
      const len = length ? parseInt(length, 10) : 21;
      return nanoid(len);
    });

    // Process {random:length} - Random alphanumeric
    result = result.replace(TEMPLATE_PATTERNS.RANDOM, (match, length) => {
      const len = length ? parseInt(length, 10) : 8;
      return this.generateRandom(len);
    });

    // Process {index:padding} - Index with padding
    result = result.replace(TEMPLATE_PATTERNS.INDEX, (match, padding) => {
      const index = ctx.index !== undefined ? ctx.index : 0;
      const pad = padding ? parseInt(padding, 10) : 1;
      return index.toString().padStart(pad, '0');
    });

    // Process {version} - Version string
    result = result.replace(TEMPLATE_PATTERNS.VERSION, () => {
      return ctx.version || '1.0.0';
    });

    // Process custom variables {variable}
    result = result.replace(TEMPLATE_PATTERNS.VARIABLE, (match, variable) => {
      // Check if already processed by specific patterns
      if (match.includes(':') || ['date', 'time', 'timestamp', 'uuid', 'nanoid', 'random', 'index', 'version'].includes(variable)) {
        return match;
      }

      // Check custom resolvers
      const resolver = this.customResolvers.get(variable);
      if (resolver) {
        return resolver.resolve(variable, ctx);
      }

      // Check context
      if (ctx[variable] !== undefined) {
        return String(ctx[variable]);
      }

      // Return original if not found
      return match;
    });

    return result;
  }

  /**
   * Format date according to pattern
   */
  private formatDate(date: Date, format: string): string {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    return format
      .replace('YYYY', year.toString())
      .replace('YY', year.toString().slice(-2))
      .replace('MM', month.toString().padStart(2, '0'))
      .replace('M', month.toString())
      .replace('DD', day.toString().padStart(2, '0'))
      .replace('D', day.toString());
  }

  /**
   * Format time according to pattern
   */
  private formatTime(date: Date, format: string): string {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();

    return format
      .replace('HH', hours.toString().padStart(2, '0'))
      .replace('H', hours.toString())
      .replace('mm', minutes.toString().padStart(2, '0'))
      .replace('m', minutes.toString())
      .replace('ss', seconds.toString().padStart(2, '0'))
      .replace('s', seconds.toString());
  }

  /**
   * Generate UUID v4
   */
  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Generate random alphanumeric string
   */
  private generateRandom(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Validate template syntax
   */
  validate(template: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check for unclosed braces
    const openBraces = (template.match(/\{/g) || []).length;
    const closeBraces = (template.match(/\}/g) || []).length;

    if (openBraces !== closeBraces) {
      errors.push('Unclosed braces in template');
    }

    // Check for empty variables
    if (/\{\s*\}/.test(template)) {
      errors.push('Empty variable in template');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Extract variables from template
   */
  extractVariables(template: string): string[] {
    const matches = template.match(TEMPLATE_PATTERNS.VARIABLE);
    if (!matches) return [];

    return matches.map(match => {
      const variable = match.slice(1, -1); // Remove { }
      return variable.split(':')[0]; // Remove format specifier
    });
  }
}

/**
 * Common template presets
 */
export const TEMPLATE_PRESETS = {
  timestamped: '{date:YYYY-MM-DD}_{time:HH-mm-ss}_{name}',
  versioned: '{name}_v{version}',
  indexed: '{name}_{index:3}',
  unique: '{name}_{nanoid:8}',
  dated: '{date:YYYY-MM-DD}_{name}',
  sequential: '{date:YYYY-MM-DD}_{index:4}_{name}',
  uuid: '{uuid}_{name}',
  simple: '{name}',
} as const;
