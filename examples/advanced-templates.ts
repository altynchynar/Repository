/**
 * Advanced template usage examples
 */

import { createEngine, TEMPLATE_PRESETS } from '../src';

console.log('=== Advanced Template Examples ===\n');

const engine = createEngine();

// Example 1: Date and time templates
console.log('1. Date and Time Templates:');
console.log('---');

const templates = [
  '{date:YYYY-MM-DD}_{name}',
  '{date:YYYYMMDD}_{name}',
  '{date:YYYY-MM-DD}_{time:HH-mm-ss}_{name}',
  '{timestamp}_{name}',
];

templates.forEach(template => {
  const result = engine.generate('report', { template, extension: 'pdf' });
  console.log(`Template: ${template}`);
  console.log(`Output: ${result}`);
  console.log();
});

// Example 2: Unique identifiers
console.log('2. Unique Identifiers:');
console.log('---');

const uniqueTemplates = [
  '{uuid}_{name}',
  '{name}_{nanoid:8}',
  '{name}_{nanoid:16}',
  '{name}_{random:12}',
];

uniqueTemplates.forEach(template => {
  const result = engine.generate('document', { template, extension: 'txt' });
  console.log(`Template: ${template}`);
  console.log(`Output: ${result}`);
  console.log();
});

// Example 3: Sequential numbering
console.log('3. Sequential Numbering:');
console.log('---');

const templateEngine = engine.getTemplateEngine();

for (let i = 1; i <= 5; i++) {
  templateEngine.setContext({ index: i });
  const result = engine.generate('file', {
    template: '{name}_{index:3}',
    extension: 'txt',
  });
  console.log(`File ${i}:`, result);
}
console.log();

// Example 4: Version templates
console.log('4. Version Templates:');
console.log('---');

const versions = ['1.0.0', '1.2.3', '2.0.0-beta'];

versions.forEach(version => {
  const result = engine.generate('release', {
    template: '{name}_v{version}',
    extension: 'zip',
    metadata: { version },
  });
  console.log(`Version: ${version}`);
  console.log(`Output: ${result}`);
  console.log();
});

// Example 5: Custom metadata
console.log('5. Custom Metadata in Templates:');
console.log('---');

const customTemplate = '{project}_{environment}_{date:YYYY-MM-DD}_{name}';
const result = engine.generate('backup', {
  template: customTemplate,
  extension: 'sql',
  metadata: {
    project: 'myapp',
    environment: 'production',
  },
});

console.log(`Template: ${customTemplate}`);
console.log(`Output: ${result}`);
console.log();

// Example 6: Using presets
console.log('6. Using Template Presets:');
console.log('---');

Object.entries(TEMPLATE_PRESETS).forEach(([name, template]) => {
  const result = engine.generate('example', {
    template,
    extension: 'txt',
    metadata: { version: '1.0.0' },
  });
  console.log(`Preset: ${name}`);
  console.log(`Template: ${template}`);
  console.log(`Output: ${result}`);
  console.log();
});

// Example 7: Custom template resolver
console.log('7. Custom Template Resolver:');
console.log('---');

templateEngine.registerResolver('uppercase', {
  resolve: (variable: string, context?: any) => {
    return context?.name?.toUpperCase() || '';
  },
});

const customResult = engine.generate('hello', {
  template: '{uppercase}_{name}',
  extension: 'txt',
});

console.log('Custom resolver: {uppercase}');
console.log('Output:', customResult);
console.log();

console.log('=== End of Examples ===');
