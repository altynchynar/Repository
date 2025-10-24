# File Naming Engine

A comprehensive, extensible TypeScript library for file naming operations including generation, validation, transformation, and management.

## Features

- **Multiple Naming Conventions**: Support for camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, and more
- **Template System**: Powerful template engine with built-in variables (date, time, uuid, nanoid, etc.)
- **Validation Engine**: Extensive validation rules with platform-specific checks
- **File Operations**: Batch rename, organize, sanitize, and validate files
- **Plugin System**: Extensible architecture for custom strategies and rules
- **CLI Tool**: Full-featured command-line interface
- **Configuration Management**: Project-level configuration files
- **TypeScript**: Full type safety and IntelliSense support

## Installation

```bash
npm install file-naming-engine
```

## Quick Start

### As a Library

```typescript
import { createEngine, NamingCase } from 'file-naming-engine';

// Create an engine instance
const engine = createEngine();

// Generate a file name
const fileName = engine.generate('my file', {
  strategy: NamingCase.KEBAB_CASE,
  extension: 'txt',
  includeTimestamp: true
});
console.log(fileName); // my-file_2024-01-01_12-30-45.txt

// Validate a file name
const result = engine.validate('my-file.txt');
console.log(result.valid); // true

// Convert case
const converted = engine.convert('MyFileName.txt', NamingCase.SNAKE_CASE);
console.log(converted); // my_file_name.txt

// Parse file name
const parsed = engine.parse('my-file_v1.2.3.txt');
console.log(parsed.components);
// { name: 'my-file', extension: 'txt', version: '1.2.3', ... }
```

### As a CLI Tool

```bash
# Generate a file name
fne generate "my file" --strategy kebab-case --extension txt

# Validate a file name
fne validate my-file.txt

# Convert case
fne convert MyFileName.txt snake_case

# Batch rename files
fne batch-rename ./documents --strategy kebab-case --dry-run

# Validate all files in directory
fne validate-dir ./project --recursive
```

## Naming Strategies

The engine supports 10 different naming conventions:

| Strategy | Example | Use Case |
|----------|---------|----------|
| `camelCase` | `myFileName` | JavaScript/TypeScript variables |
| `PascalCase` | `MyFileName` | Classes, Components |
| `snake_case` | `my_file_name` | Python, database fields |
| `kebab-case` | `my-file-name` | URLs, CSS classes |
| `CONSTANT_CASE` | `MY_FILE_NAME` | Constants |
| `dot.case` | `my.file.name` | Domain names, package names |
| `path/case` | `my/file/name` | File paths |
| `Train-Case` | `My-File-Name` | HTTP headers |
| `lowercase` | `myfilename` | Simple identifiers |
| `UPPERCASE` | `MYFILENAME` | Emphasis |

## Template System

Use templates for powerful file name generation:

```typescript
// Built-in template variables
const fileName = engine.generate('report', {
  template: '{date:YYYY-MM-DD}_{name}_{nanoid:8}',
  extension: 'pdf'
});
// Output: 2024-01-01_report_a7b3c9d1.pdf
```

### Available Template Variables

- `{name}` - Base file name
- `{date:format}` - Date with custom format (YYYY-MM-DD, etc.)
- `{time:format}` - Time with custom format (HH-mm-ss, etc.)
- `{timestamp}` - Unix timestamp
- `{uuid}` - UUID v4
- `{nanoid:length}` - Nano ID with custom length
- `{random:length}` - Random alphanumeric string
- `{index:padding}` - Index with zero padding
- `{version}` - Version string

### Template Presets

```typescript
import { TEMPLATE_PRESETS } from 'file-naming-engine';

// Available presets:
// - timestamped: {date:YYYY-MM-DD}_{time:HH-mm-ss}_{name}
// - versioned: {name}_v{version}
// - indexed: {name}_{index:3}
// - unique: {name}_{nanoid:8}
// - dated: {date:YYYY-MM-DD}_{name}
// - sequential: {date:YYYY-MM-DD}_{index:4}_{name}
// - uuid: {uuid}_{name}
```

## Validation

Comprehensive validation with detailed error reporting:

```typescript
const result = engine.validate('invalid<file>.txt', {
  platform: 'cross-platform',
  maxLength: 255,
  allowSpaces: false
});

if (!result.valid) {
  result.errors.forEach(error => {
    console.log(`[${error.code}] ${error.message}`);
  });
}
```

### Validation Rules

- Illegal characters (platform-specific)
- Reserved names (Windows)
- Length constraints (min/max)
- File extensions
- Spaces and unicode
- Custom regex patterns
- Case validation

## File Operations

### Batch Rename

```typescript
import { batchRename } from 'file-naming-engine';

const result = await batchRename(
  ['file1.txt', 'file2.txt'],
  (name, index) => engine.convert(name, NamingCase.KEBAB_CASE),
  {
    dryRun: true,
    conflictResolution: 'rename',
    onProgress: (current, total, file) => {
      console.log(`[${current}/${total}] ${file}`);
    }
  }
);
```

### Organize Files

```typescript
import { organizeFiles } from 'file-naming-engine';

const result = await organizeFiles(
  files,
  (fileName) => {
    const ext = fileName.split('.').pop();
    return ext === 'jpg' ? 'images' : 'documents';
  }
);
```

### Validate Directory

```typescript
import { validateDirectory } from 'file-naming-engine';

const result = await validateDirectory(
  './project',
  (fileName) => engine.validate(fileName),
  true // recursive
);
```

## Plugin System

Extend the engine with custom plugins:

```typescript
import { createPlugin } from 'file-naming-engine';

const myPlugin = createPlugin({
  name: 'my-plugin',
  version: '1.0.0',
  strategies: [
    {
      name: 'Custom Case',
      case: 'custom-case' as any,
      transform: (input) => input.toUpperCase(),
      validate: (input) => /^[A-Z]+$/.test(input)
    }
  ],
  rules: [
    {
      name: 'my-rule',
      validate: (fileName) => ({
        valid: fileName.length > 5,
        errors: [],
        warnings: []
      })
    }
  ]
});

const engine = createEngine({
  plugins: [myPlugin]
});
```

### Built-in Plugins

- `GitFriendlyPlugin` - Git best practices
- `TimestampPlugin` - Advanced timestamp utilities
- `SemanticVersionPlugin` - Semantic versioning
- `MediaFilePlugin` - Media file conventions

## Configuration

Create a `.fne.config.json` file in your project:

```json
{
  "defaultStrategy": "kebab-case",
  "validationOptions": {
    "maxLength": 255,
    "allowSpaces": false,
    "platform": "cross-platform"
  },
  "generationOptions": {
    "strategy": "kebab-case",
    "maxLength": 255
  },
  "templates": {
    "default": "{name}",
    "timestamped": "{date:YYYY-MM-DD}_{name}"
  }
}
```

Initialize config via CLI:

```bash
fne config init
```

## CLI Reference

### Commands

```bash
# Generate
fne generate <input> [options]
fne gen <input> [options]

# Validate
fne validate <filename> [options]
fne val <filename> [options]

# Parse
fne parse <filename>

# Convert
fne convert <filename> <case>
fne conv <filename> <case>

# Sanitize
fne sanitize <filename> [options]
fne san <filename> [options]

# Batch operations
fne batch-rename <directory> [options]
fne batch <directory> [options]

# Validate directory
fne validate-dir <directory> [options]

# Configuration
fne config init
fne config show

# Information
fne strategies
fne info
```

### Options

```
Generate Options:
  -s, --strategy <case>      Naming strategy
  -t, --template <template>  Template pattern
  -p, --prefix <prefix>      Add prefix
  -x, --suffix <suffix>      Add suffix
  -e, --extension <ext>      File extension
  --timestamp                Include timestamp
  --version <version>        Include version
  --unique                   Add unique ID
  --max-length <length>      Maximum length

Validate Options:
  --platform <platform>      Target platform
  --max-length <length>      Maximum length
  --allow-spaces             Allow spaces
  --allow-unicode            Allow unicode

Batch Options:
  -s, --strategy <case>      Naming strategy
  -p, --pattern <pattern>    File pattern (regex)
  --dry-run                  Preview changes
  -r, --recursive            Process subdirectories
  --conflict <resolution>    Conflict resolution
```

## API Reference

### FileNamingEngine

Main engine class for all operations.

#### Methods

- `generate(input, options)` - Generate file name
- `validate(fileName, options)` - Validate file name
- `parse(fileName)` - Parse file name into components
- `sanitize(fileName, platform)` - Remove illegal characters
- `normalize(fileName, targetCase)` - Sanitize and convert case
- `convert(fileName, targetCase)` - Convert to different case
- `registerStrategy(strategy)` - Add custom strategy
- `registerRule(rule)` - Add custom validation rule
- `loadPlugin(plugin)` - Load a plugin

## Examples

See the `/examples` directory for complete examples:

- Basic usage
- Advanced templates
- Custom plugins
- Batch operations
- CLI automation

## Testing

```bash
npm test
```

## Contributing

Contributions are welcome! Please read our contributing guidelines.

## License

MIT License - see LICENSE file for details

## Support

- Documentation: [GitHub Wiki](https://github.com/username/file-naming-engine/wiki)
- Issues: [GitHub Issues](https://github.com/username/file-naming-engine/issues)
- Discussions: [GitHub Discussions](https://github.com/username/file-naming-engine/discussions)

## Roadmap

- [ ] Web UI for file name generation
- [ ] Additional plugins (Docker, Kubernetes naming conventions)
- [ ] Integration with popular frameworks
- [ ] Machine learning for naming suggestions
- [ ] Internationalization (i18n) support
