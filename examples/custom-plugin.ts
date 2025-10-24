/**
 * Example of creating and using a custom plugin
 */

import { createEngine, createPlugin, NamingCase, ValidationRule } from '../src';

console.log('=== Custom Plugin Example ===\n');

// Create a custom plugin for API endpoint naming
const apiNamingPlugin = createPlugin({
  name: 'api-naming',
  version: '1.0.0',

  // Custom validation rules
  rules: [
    {
      name: 'api-convention',
      priority: 100,
      validate: (fileName: string) => {
        const errors = [];
        const warnings = [];

        // Check if follows RESTful conventions
        const restfulPatterns = [
          /^get-/i,
          /^post-/i,
          /^put-/i,
          /^delete-/i,
          /^patch-/i,
        ];

        const hasRestfulPrefix = restfulPatterns.some(pattern =>
          pattern.test(fileName)
        );

        if (!hasRestfulPrefix) {
          warnings.push({
            code: 'NO_HTTP_METHOD',
            message:
              'API endpoint name should start with HTTP method (get-, post-, etc.)',
            severity: 'warning' as const,
          });
        }

        // Check for version in name
        if (!/v\d+/.test(fileName)) {
          warnings.push({
            code: 'NO_VERSION',
            message: 'API endpoint should include version (v1, v2, etc.)',
            severity: 'warning' as const,
          });
        }

        return {
          valid: errors.length === 0,
          errors,
          warnings,
        };
      },
    } as ValidationRule,
  ],

  // Custom templates
  templates: {
    'api-endpoint': '{method}-{resource}-{version}',
    'api-route': 'api/{version}/{resource}',
  },

  // Initialization
  init: async (engine) => {
    console.log('API Naming Plugin initialized!');
  },
});

// Create engine with custom plugin
const engine = createEngine({
  plugins: [apiNamingPlugin],
});

console.log('1. Validate API Endpoint Names:');
console.log('---');

const endpoints = [
  'get-users-v1.js',
  'post-products-v2.js',
  'users.js', // Missing HTTP method
  'get-orders.js', // Missing version
];

endpoints.forEach(endpoint => {
  const result = engine.validate(endpoint);
  console.log(`\nEndpoint: ${endpoint}`);
  console.log(`Valid: ${result.valid ? '✓' : '✗'}`);

  if (result.warnings.length > 0) {
    console.log('Warnings:');
    result.warnings.forEach(warning => {
      console.log(`  - [${warning.code}] ${warning.message}`);
    });
  }
});

console.log('\n\n2. Generate API Endpoint Names:');
console.log('---');

const templateEngine = engine.getTemplateEngine();

const apiEndpoints = [
  { method: 'get', resource: 'users', version: 'v1' },
  { method: 'post', resource: 'products', version: 'v2' },
  { method: 'delete', resource: 'orders', version: 'v1' },
];

apiEndpoints.forEach(({ method, resource, version }) => {
  const result = engine.generate(resource, {
    template: '{method}-{resource}-{version}',
    extension: 'ts',
    metadata: { method, resource, version },
  });

  console.log(
    `\nMethod: ${method.toUpperCase()}, Resource: ${resource}, Version: ${version}`
  );
  console.log(`Generated: ${result}`);
});

console.log('\n\n3. Another Custom Plugin - Database Naming:');
console.log('---');

const dbNamingPlugin = createPlugin({
  name: 'database-naming',
  version: '1.0.0',

  rules: [
    {
      name: 'db-table-name',
      priority: 100,
      validate: (fileName: string) => {
        const errors = [];
        const warnings = [];

        // Must be snake_case
        if (!/^[a-z][a-z0-9_]*$/.test(fileName)) {
          errors.push({
            code: 'INVALID_DB_NAME',
            message: 'Database table names must be in snake_case',
            severity: 'error' as const,
          });
        }

        // Should be plural
        if (!fileName.endsWith('s')) {
          warnings.push({
            code: 'NOT_PLURAL',
            message: 'Database table names should be plural',
            severity: 'warning' as const,
          });
        }

        return {
          valid: errors.length === 0,
          errors,
          warnings,
        };
      },
    } as ValidationRule,
  ],

  templates: {
    'table-name': '{entity}s',
    'migration': '{timestamp}_create_{table}_table',
  },
});

const dbEngine = createEngine({
  plugins: [dbNamingPlugin],
});

const tableNames = [
  'users', // Valid
  'product_items', // Valid
  'Order', // Invalid (not snake_case)
  'customer', // Warning (not plural)
];

console.log('Validating Database Table Names:');

tableNames.forEach(tableName => {
  const result = dbEngine.validate(tableName);
  console.log(`\nTable: ${tableName}`);
  console.log(`Valid: ${result.valid ? '✓' : '✗'}`);

  if (result.errors.length > 0) {
    console.log('Errors:');
    result.errors.forEach(error => {
      console.log(`  - [${error.code}] ${error.message}`);
    });
  }

  if (result.warnings.length > 0) {
    console.log('Warnings:');
    result.warnings.forEach(warning => {
      console.log(`  - [${warning.code}] ${warning.message}`);
    });
  }
});

console.log('\n\n=== End of Custom Plugin Examples ===');
