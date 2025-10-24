/**
 * Tests for template engine
 */

import { TemplateEngine } from '../src/templates/template-engine';

describe('TemplateEngine', () => {
  let engine: TemplateEngine;

  beforeEach(() => {
    engine = new TemplateEngine();
  });

  describe('process', () => {
    it('should process simple variables', () => {
      const result = engine.process('{name}.txt', { name: 'myfile' });

      expect(result).toBe('myfile.txt');
    });

    it('should process date variables', () => {
      const date = new Date('2024-01-15');
      const result = engine.process('{date:YYYY-MM-DD}', { date });

      expect(result).toBe('2024-01-15');
    });

    it('should process time variables', () => {
      const date = new Date('2024-01-15T14:30:45');
      const result = engine.process('{time:HH-mm-ss}', { date });

      expect(result).toBe('14-30-45');
    });

    it('should process timestamp', () => {
      const date = new Date('2024-01-15T00:00:00Z');
      const result = engine.process('{timestamp}', { date });

      expect(result).toBe(date.getTime().toString());
    });

    it('should process uuid', () => {
      const result = engine.process('{uuid}');

      expect(result).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      );
    });

    it('should process nanoid', () => {
      const result = engine.process('{nanoid:8}');

      expect(result).toHaveLength(8);
    });

    it('should process random', () => {
      const result = engine.process('{random:10}');

      expect(result).toHaveLength(10);
      expect(result).toMatch(/^[A-Za-z0-9]+$/);
    });

    it('should process index with padding', () => {
      const result = engine.process('{index:3}', { index: 5 });

      expect(result).toBe('005');
    });

    it('should process version', () => {
      const result = engine.process('v{version}', { version: '1.2.3' });

      expect(result).toBe('v1.2.3');
    });

    it('should process multiple variables', () => {
      const result = engine.process('{name}_{version}_{index:2}', {
        name: 'file',
        version: '1.0',
        index: 3,
      });

      expect(result).toBe('file_1.0_03');
    });

    it('should leave unknown variables unchanged', () => {
      const result = engine.process('{unknown}_{name}', { name: 'file' });

      expect(result).toBe('{unknown}_file');
    });
  });

  describe('validate', () => {
    it('should validate correct templates', () => {
      const result = engine.validate('{name}_{version}');

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect unclosed braces', () => {
      const result = engine.validate('{name}_{version');

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should detect empty variables', () => {
      const result = engine.validate('{name}_{}');

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('extractVariables', () => {
    it('should extract all variables', () => {
      const variables = engine.extractVariables(
        '{name}_{version}_{date:YYYY-MM-DD}'
      );

      expect(variables).toContain('name');
      expect(variables).toContain('version');
      expect(variables).toContain('date');
    });
  });

  describe('registerResolver', () => {
    it('should use custom resolver', () => {
      engine.registerResolver('custom', {
        resolve: () => 'custom-value',
      });

      const result = engine.process('{custom}');

      expect(result).toBe('custom-value');
    });
  });
});
