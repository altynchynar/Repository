/**
 * Tests for the main engine
 */

import { FileNamingEngine } from '../src/core/engine';
import { NamingCase } from '../src/core/types';

describe('FileNamingEngine', () => {
  let engine: FileNamingEngine;

  beforeEach(() => {
    engine = new FileNamingEngine();
  });

  describe('generate', () => {
    it('should generate file name with strategy', () => {
      const result = engine.generate('my file', {
        strategy: NamingCase.KEBAB_CASE,
        extension: 'txt',
      });

      expect(result).toBe('my-file.txt');
    });

    it('should generate file name with prefix and suffix', () => {
      const result = engine.generate('file', {
        strategy: NamingCase.KEBAB_CASE,
        prefix: 'test-',
        suffix: '-backup',
        extension: 'txt',
      });

      expect(result).toBe('test-file-backup.txt');
    });

    it('should generate file name with template', () => {
      const result = engine.generate('report', {
        template: '{name}_{version}',
        extension: 'pdf',
        metadata: { version: '1.0.0' },
      });

      expect(result).toBe('report_1.0.0.pdf');
    });

    it('should respect max length', () => {
      const result = engine.generate('verylongfilename', {
        maxLength: 10,
        extension: 'txt',
      });

      expect(result.length).toBeLessThanOrEqual(10);
    });
  });

  describe('validate', () => {
    it('should validate correct file names', () => {
      const result = engine.validate('my-file.txt');

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect illegal characters', () => {
      const result = engine.validate('my<file>.txt');

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].code).toBe('INVALID_CHARACTERS');
    });

    it('should detect length violations', () => {
      const longName = 'a'.repeat(300) + '.txt';
      const result = engine.validate(longName, { maxLength: 255 });

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'TOO_LONG')).toBe(true);
    });

    it('should validate with platform-specific rules', () => {
      const result = engine.validate('CON.txt', { platform: 'windows' });

      expect(result.valid).toBe(false);
    });
  });

  describe('parse', () => {
    it('should parse file name components', () => {
      const result = engine.parse('my-file.txt');

      expect(result.components.name).toBe('my-file');
      expect(result.components.extension).toBe('txt');
    });

    it('should detect version in file name', () => {
      const result = engine.parse('my-file_v1.2.3.txt');

      expect(result.components.version).toBe('1.2.3');
    });

    it('should detect naming case', () => {
      const result = engine.parse('myFileName.txt');

      expect(result.detectedCase).toBe(NamingCase.CAMEL_CASE);
    });
  });

  describe('sanitize', () => {
    it('should remove illegal characters', () => {
      const result = engine.sanitize('my<file>name*.txt');

      expect(result).not.toContain('<');
      expect(result).not.toContain('>');
      expect(result).not.toContain('*');
    });

    it('should handle multiple consecutive illegal chars', () => {
      const result = engine.sanitize('my<<<file>>>.txt');

      expect(result).toBe('my_file.txt');
    });
  });

  describe('normalize', () => {
    it('should sanitize and convert case', () => {
      const result = engine.normalize('My File Name.txt', NamingCase.KEBAB_CASE);

      expect(result).toBe('my-file-name.txt');
    });
  });

  describe('convert', () => {
    it('should convert between cases', () => {
      const result = engine.convert('MyFileName.txt', NamingCase.SNAKE_CASE);

      expect(result).toBe('my_file_name.txt');
    });
  });

  describe('plugins', () => {
    it('should load plugins', async () => {
      const plugin = {
        name: 'test-plugin',
        version: '1.0.0',
        init: jest.fn(),
      };

      await engine.loadPlugin(plugin);

      expect(engine.getPlugins()).toHaveLength(1);
      expect(plugin.init).toHaveBeenCalledWith(engine);
    });
  });
});
