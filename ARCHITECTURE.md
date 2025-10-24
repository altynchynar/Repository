# Architecture Documentation

## Overview

The File Naming Engine is designed with modularity, extensibility, and scalability in mind. It follows SOLID principles and uses design patterns like Strategy, Plugin, and Template Method.

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    File Naming Engine                    │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Core       │  │  Strategies  │  │    Rules     │  │
│  │   Engine     │──│   System     │  │   Engine     │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│         │                 │                  │           │
│         └─────────────────┴──────────────────┘           │
│                          │                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Template    │  │   Plugin     │  │    Config    │  │
│  │  Engine      │  │   System     │  │   Manager    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│         │                 │                  │           │
│         └─────────────────┴──────────────────┘           │
│                          │                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │     File     │  │     CLI      │  │     API      │  │
│  │  Operations  │  │  Interface   │  │   Interface  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Core Engine (`src/core/engine.ts`)

The central orchestrator that coordinates all operations.

**Responsibilities:**
- Generate file names
- Validate file names
- Parse file names
- Sanitize and normalize
- Manage strategies and rules
- Load and coordinate plugins

**Design Patterns:**
- Facade: Provides a unified interface to all subsystems
- Registry: Manages strategies and rules

### 2. Naming Strategies (`src/strategies/`)

Implements the Strategy pattern for different naming conventions.

**Key Classes:**
- `NamingStrategy` interface
- Individual strategy implementations (camelCase, kebab-case, etc.)
- `NAMING_STRATEGIES` registry

**Design Patterns:**
- Strategy: Different algorithms for name transformation
- Registry: Centralized strategy management

### 3. Validation Rules (`src/rules/`)

Rule engine for file name validation.

**Key Classes:**
- `ValidationRule` interface
- Individual rule implementations
- `RuleRegistry` for managing rules

**Design Patterns:**
- Chain of Responsibility: Rules are applied in sequence
- Composite: Multiple validation results combined
- Registry: Centralized rule management

### 4. Template Engine (`src/templates/`)

Processes template strings with variable substitution.

**Key Features:**
- Built-in variables (date, time, uuid, etc.)
- Custom resolvers
- Template validation
- Format specifiers

**Design Patterns:**
- Template Method: Defines algorithm structure
- Strategy: Different variable resolvers

### 5. Plugin System (`src/plugins/`)

Extensibility mechanism for adding custom functionality.

**Key Classes:**
- `Plugin` interface
- `PluginManager` for loading plugins
- `BasePlugin` abstract class
- Built-in plugin implementations

**Design Patterns:**
- Plugin: External extension mechanism
- Factory: Plugin creation
- Observer: Plugin lifecycle hooks

### 6. File Operations (`src/operations/`)

File system interaction layer.

**Key Functions:**
- `batchRename`: Batch file renaming
- `organizeFiles`: File organization
- `findFiles`: File discovery
- `validateDirectory`: Directory validation

**Design Patterns:**
- Command: File operations as commands
- Iterator: File collection processing

### 7. Configuration Manager (`src/config/`)

Handles configuration loading and saving.

**Key Features:**
- JSON-based configuration
- Hierarchical config discovery
- Validation
- Defaults management

**Design Patterns:**
- Singleton: Default configuration instance
- Builder: Configuration construction

## Data Flow

### File Name Generation

```
Input String
     │
     ▼
Template Processing (if template provided)
     │
     ▼
Naming Strategy Application
     │
     ▼
Prefix/Suffix Addition
     │
     ▼
Metadata Injection
     │
     ▼
Length Constraint Application
     │
     ▼
Generated File Name
```

### File Name Validation

```
File Name
     │
     ▼
Empty Name Check
     │
     ▼
Illegal Characters Check
     │
     ▼
Reserved Names Check
     │
     ▼
Length Validation
     │
     ▼
Extension Validation
     │
     ▼
Custom Rules Application
     │
     ▼
Validation Result (errors + warnings)
```

## Extension Points

### 1. Custom Naming Strategies

```typescript
const customStrategy: NamingStrategy = {
  name: 'Custom',
  case: 'custom' as NamingCase,
  transform: (input) => /* custom logic */,
  validate: (input) => /* validation logic */
};

engine.registerStrategy(customStrategy);
```

### 2. Custom Validation Rules

```typescript
const customRule: ValidationRule = {
  name: 'custom-rule',
  priority: 100,
  validate: (fileName, options) => {
    // Validation logic
    return { valid: true, errors: [], warnings: [] };
  }
};

engine.registerRule(customRule);
```

### 3. Custom Template Resolvers

```typescript
templateEngine.registerResolver('custom', {
  resolve: (variable, context) => {
    // Resolution logic
    return 'custom-value';
  }
});
```

### 4. Custom Plugins

```typescript
const plugin = createPlugin({
  name: 'my-plugin',
  version: '1.0.0',
  strategies: [/* custom strategies */],
  rules: [/* custom rules */],
  templates: { /* custom templates */ },
  init: async (engine) => {
    // Initialization logic
  }
});
```

## Performance Considerations

### 1. Caching

- Strategy lookup is O(1) using Map
- Rule registry maintains sorted order
- Template compilation could be cached

### 2. Batch Operations

- File operations support progress callbacks
- Async/await for non-blocking operations
- Stream processing for large file sets

### 3. Scalability

- Stateless engine instances
- No global state (except default instance)
- Thread-safe by design (no shared mutable state)

## Testing Strategy

### Unit Tests

- Individual strategies
- Validation rules
- Template engine
- Core engine methods

### Integration Tests

- End-to-end workflows
- Plugin system
- CLI commands
- File operations

### Test Coverage

- Target: 80%+ code coverage
- Focus on core logic and edge cases
- Mock file system operations

## Security Considerations

### 1. Path Traversal Prevention

- Validate all file paths
- Prevent `../` in generated names
- Platform-specific checks

### 2. Injection Prevention

- Sanitize template inputs
- Validate custom resolvers
- Escape special characters

### 3. Resource Limits

- Maximum file name length
- Template complexity limits
- Batch operation limits

## Future Enhancements

### Short Term

1. Web UI for file name generation
2. More built-in plugins
3. Performance optimizations
4. Enhanced CLI features

### Long Term

1. Machine learning for naming suggestions
2. Integration with cloud storage
3. Real-time collaboration features
4. Multi-language support (i18n)

## API Stability

### Stable APIs (v1.x)

- Core engine interface
- Standard naming strategies
- Basic validation rules
- Template syntax
- CLI commands

### Experimental APIs

- Plugin system (may evolve)
- Advanced file operations
- Custom resolvers

## Dependencies

### Runtime

- `commander`: CLI framework
- `nanoid`: Unique ID generation
- `chalk`: Terminal colors

### Development

- `typescript`: Type system
- `jest`: Testing framework
- `eslint`: Linting
- `prettier`: Code formatting

## Contribution Guidelines

See CONTRIBUTING.md for:
- Code style
- Testing requirements
- Pull request process
- Development setup
