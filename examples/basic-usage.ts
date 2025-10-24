/**
 * Basic usage examples for File Naming Engine
 */

import { createEngine, NamingCase } from '../src';

console.log('=== File Naming Engine - Basic Usage Examples ===\n');

// Create an engine instance
const engine = createEngine();

// Example 1: Generate file names
console.log('1. Generate File Names:');
console.log('---');

const generated1 = engine.generate('my awesome file', {
  strategy: NamingCase.KEBAB_CASE,
  extension: 'txt',
});
console.log('Input: "my awesome file"');
console.log('Strategy: kebab-case');
console.log('Output:', generated1);
console.log();

const generated2 = engine.generate('user profile', {
  strategy: NamingCase.CAMEL_CASE,
  extension: 'js',
  prefix: 'get',
});
console.log('Input: "user profile"');
console.log('Strategy: camelCase with prefix');
console.log('Output:', generated2);
console.log();

// Example 2: Using templates
console.log('2. Using Templates:');
console.log('---');

const withTemplate = engine.generate('report', {
  template: '{date:YYYY-MM-DD}_{name}',
  extension: 'pdf',
});
console.log('Template: {date:YYYY-MM-DD}_{name}');
console.log('Output:', withTemplate);
console.log();

const withUniqueId = engine.generate('document', {
  template: '{name}_{nanoid:8}',
  extension: 'docx',
});
console.log('Template: {name}_{nanoid:8}');
console.log('Output:', withUniqueId);
console.log();

// Example 3: Validate file names
console.log('3. Validate File Names:');
console.log('---');

const validName = 'my-document.txt';
const invalidName = 'my<invalid>file.txt';

const result1 = engine.validate(validName);
console.log(`Validating: "${validName}"`);
console.log('Valid:', result1.valid ? '✓' : '✗');
console.log();

const result2 = engine.validate(invalidName);
console.log(`Validating: "${invalidName}"`);
console.log('Valid:', result2.valid ? '✓' : '✗');
if (!result2.valid) {
  console.log('Errors:');
  result2.errors.forEach(error => {
    console.log(`  - [${error.code}] ${error.message}`);
  });
}
console.log();

// Example 4: Parse file names
console.log('4. Parse File Names:');
console.log('---');

const parsed = engine.parse('my-document_v1.2.3_2024-01-01.pdf');
console.log('Input: "my-document_v1.2.3_2024-01-01.pdf"');
console.log('Parsed components:');
console.log('  Name:', parsed.components.name);
console.log('  Extension:', parsed.components.extension);
console.log('  Version:', parsed.components.version);
console.log('  Timestamp:', parsed.components.timestamp);
console.log('  Detected Case:', parsed.detectedCase || 'unknown');
console.log();

// Example 5: Convert between cases
console.log('5. Convert Between Cases:');
console.log('---');

const originalName = 'MyFileName.txt';
console.log('Original:', originalName);

const conversions = [
  NamingCase.CAMEL_CASE,
  NamingCase.SNAKE_CASE,
  NamingCase.KEBAB_CASE,
  NamingCase.CONSTANT_CASE,
];

conversions.forEach(targetCase => {
  const converted = engine.convert(originalName, targetCase);
  console.log(`  ${targetCase}:`, converted);
});
console.log();

// Example 6: Sanitize file names
console.log('6. Sanitize File Names:');
console.log('---');

const dirtyName = 'my file<with>illegal:characters*.txt';
console.log('Input:', dirtyName);

const sanitized = engine.sanitize(dirtyName);
console.log('Sanitized:', sanitized);
console.log();

// Example 7: Normalize file names
console.log('7. Normalize File Names:');
console.log('---');

const messyName = 'My   File__Name  With  Spaces.txt';
console.log('Input:', messyName);

const normalized = engine.normalize(messyName, NamingCase.KEBAB_CASE);
console.log('Normalized:', normalized);
console.log();

console.log('=== End of Examples ===');
