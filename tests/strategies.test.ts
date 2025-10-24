/**
 * Tests for naming strategies
 */

import {
  camelCaseStrategy,
  pascalCaseStrategy,
  snakeCaseStrategy,
  kebabCaseStrategy,
  constantCaseStrategy,
  detectCase,
  convertCase,
} from '../src/strategies/naming-strategies';
import { NamingCase } from '../src/core/types';

describe('Naming Strategies', () => {
  describe('camelCase', () => {
    it('should transform to camelCase', () => {
      expect(camelCaseStrategy.transform('my file name')).toBe('myFileName');
      expect(camelCaseStrategy.transform('MyFileName')).toBe('myFileName');
      expect(camelCaseStrategy.transform('my_file_name')).toBe('myFileName');
    });

    it('should validate camelCase', () => {
      expect(camelCaseStrategy.validate('myFileName')).toBe(true);
      expect(camelCaseStrategy.validate('MyFileName')).toBe(false);
      expect(camelCaseStrategy.validate('my_file_name')).toBe(false);
    });
  });

  describe('PascalCase', () => {
    it('should transform to PascalCase', () => {
      expect(pascalCaseStrategy.transform('my file name')).toBe('MyFileName');
      expect(pascalCaseStrategy.transform('myFileName')).toBe('MyFileName');
    });

    it('should validate PascalCase', () => {
      expect(pascalCaseStrategy.validate('MyFileName')).toBe(true);
      expect(pascalCaseStrategy.validate('myFileName')).toBe(false);
    });
  });

  describe('snake_case', () => {
    it('should transform to snake_case', () => {
      expect(snakeCaseStrategy.transform('my file name')).toBe('my_file_name');
      expect(snakeCaseStrategy.transform('MyFileName')).toBe('my_file_name');
    });

    it('should validate snake_case', () => {
      expect(snakeCaseStrategy.validate('my_file_name')).toBe(true);
      expect(snakeCaseStrategy.validate('MyFileName')).toBe(false);
    });
  });

  describe('kebab-case', () => {
    it('should transform to kebab-case', () => {
      expect(kebabCaseStrategy.transform('my file name')).toBe('my-file-name');
      expect(kebabCaseStrategy.transform('MyFileName')).toBe('my-file-name');
    });

    it('should validate kebab-case', () => {
      expect(kebabCaseStrategy.validate('my-file-name')).toBe(true);
      expect(kebabCaseStrategy.validate('MyFileName')).toBe(false);
    });
  });

  describe('CONSTANT_CASE', () => {
    it('should transform to CONSTANT_CASE', () => {
      expect(constantCaseStrategy.transform('my file name')).toBe(
        'MY_FILE_NAME'
      );
      expect(constantCaseStrategy.transform('MyFileName')).toBe('MY_FILE_NAME');
    });

    it('should validate CONSTANT_CASE', () => {
      expect(constantCaseStrategy.validate('MY_FILE_NAME')).toBe(true);
      expect(constantCaseStrategy.validate('my_file_name')).toBe(false);
    });
  });

  describe('detectCase', () => {
    it('should detect naming case', () => {
      expect(detectCase('myFileName')).toBe(NamingCase.CAMEL_CASE);
      expect(detectCase('MyFileName')).toBe(NamingCase.PASCAL_CASE);
      expect(detectCase('my_file_name')).toBe(NamingCase.SNAKE_CASE);
      expect(detectCase('my-file-name')).toBe(NamingCase.KEBAB_CASE);
      expect(detectCase('MY_FILE_NAME')).toBe(NamingCase.CONSTANT_CASE);
    });

    it('should return null for unknown case', () => {
      expect(detectCase('My File Name')).toBe(null);
    });
  });

  describe('convertCase', () => {
    it('should convert between cases', () => {
      const input = 'MyFileName';

      expect(convertCase(input, NamingCase.CAMEL_CASE)).toBe('myFileName');
      expect(convertCase(input, NamingCase.SNAKE_CASE)).toBe('my_file_name');
      expect(convertCase(input, NamingCase.KEBAB_CASE)).toBe('my-file-name');
      expect(convertCase(input, NamingCase.CONSTANT_CASE)).toBe('MY_FILE_NAME');
    });
  });
});
