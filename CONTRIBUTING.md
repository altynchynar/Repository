# Contributing to File Naming Engine

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Help others learn and grow

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git
- TypeScript knowledge
- Familiarity with testing frameworks (Jest)

### Development Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/file-naming-engine.git
   cd file-naming-engine
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Build the project:
   ```bash
   npm run build
   ```

5. Run tests:
   ```bash
   npm test
   ```

## Development Workflow

### 1. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

Branch naming conventions:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test improvements

### 2. Make Changes

- Write clean, readable code
- Follow the existing code style
- Add tests for new features
- Update documentation as needed

### 3. Test Your Changes

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Check code coverage
npm run test:coverage

# Lint code
npm run lint

# Format code
npm run format
```

### 4. Commit Your Changes

Follow conventional commit format:

```
type(scope): subject

body (optional)

footer (optional)
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Test changes
- `chore`: Build process or auxiliary tool changes

Examples:
```bash
git commit -m "feat(strategies): add dot-notation strategy"
git commit -m "fix(validation): handle empty file names correctly"
git commit -m "docs(readme): update installation instructions"
```

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a pull request on GitHub.

## Code Style

### TypeScript

- Use TypeScript strict mode
- Provide type annotations for public APIs
- Avoid `any` types when possible
- Use interfaces for object shapes
- Use enums for fixed sets of values

### Formatting

The project uses Prettier with the following settings:
- 2 spaces for indentation
- Single quotes
- Semicolons required
- 80 character line length

Run `npm run format` to auto-format code.

### Naming Conventions

- **Files**: `kebab-case.ts`
- **Classes**: `PascalCase`
- **Interfaces**: `PascalCase`
- **Functions**: `camelCase`
- **Variables**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Private members**: `_prefixedCamelCase`

### Documentation

- Add JSDoc comments for public APIs
- Document parameters and return types
- Include usage examples for complex functions
- Keep comments up-to-date with code changes

Example:
```typescript
/**
 * Generate a file name from input
 *
 * @param input - The input string to transform
 * @param options - Generation options
 * @returns The generated file name
 *
 * @example
 * ```typescript
 * const name = engine.generate('my file', {
 *   strategy: NamingCase.KEBAB_CASE,
 *   extension: 'txt'
 * });
 * // Returns: 'my-file.txt'
 * ```
 */
```

## Testing Guidelines

### Test Structure

```typescript
describe('ComponentName', () => {
  describe('methodName', () => {
    it('should do something specific', () => {
      // Arrange
      const input = 'test';

      // Act
      const result = doSomething(input);

      // Assert
      expect(result).toBe('expected');
    });
  });
});
```

### Test Coverage

- Aim for 80%+ code coverage
- Test happy paths and edge cases
- Test error conditions
- Test boundary values

### Types of Tests

1. **Unit Tests**: Test individual functions/methods
2. **Integration Tests**: Test component interactions
3. **E2E Tests**: Test complete workflows

## Adding New Features

### 1. Naming Strategies

To add a new naming strategy:

1. Create the strategy in `src/strategies/naming-strategies.ts`
2. Add it to `NAMING_STRATEGIES` map
3. Update `NamingCase` enum in `src/core/types.ts`
4. Add tests in `tests/strategies.test.ts`
5. Document in README.md

### 2. Validation Rules

To add a new validation rule:

1. Create the rule in `src/rules/validation-rules.ts`
2. Add it to `DEFAULT_RULES` array
3. Add tests in `tests/rules.test.ts`
4. Document in README.md

### 3. Template Variables

To add a new template variable:

1. Add pattern to `TEMPLATE_PATTERNS` in `src/core/constants.ts`
2. Implement in `TemplateEngine.process()` in `src/templates/template-engine.ts`
3. Add tests in `tests/template-engine.test.ts`
4. Document in README.md

### 4. Plugins

To create a plugin example:

1. Create plugin file in `src/plugins/`
2. Extend `BasePlugin` or implement `Plugin` interface
3. Add tests
4. Create example in `examples/`
5. Document in README.md

## Pull Request Process

### Before Submitting

- [ ] All tests pass
- [ ] Code is formatted (`npm run format`)
- [ ] No linting errors (`npm run lint`)
- [ ] Documentation is updated
- [ ] Commit messages follow conventions
- [ ] Branch is up-to-date with main

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing performed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests pass locally

## Related Issues
Fixes #123
```

### Review Process

1. Automated checks run (CI/CD)
2. Code review by maintainers
3. Address feedback
4. Final approval
5. Merge to main

## Reporting Bugs

### Before Reporting

- Search existing issues
- Check if already fixed in latest version
- Verify it's reproducible

### Bug Report Template

```markdown
## Description
Clear description of the bug

## Steps to Reproduce
1. Step one
2. Step two
3. Step three

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Environment
- OS: [e.g., Windows 10, macOS 12.0]
- Node.js version: [e.g., 18.0.0]
- Package version: [e.g., 1.0.0]

## Additional Context
Screenshots, logs, or other information
```

## Feature Requests

### Feature Request Template

```markdown
## Feature Description
Clear description of the feature

## Use Case
Why is this feature needed?

## Proposed Solution
How should it work?

## Alternatives Considered
Other approaches considered

## Additional Context
Mockups, examples, or other information
```

## Documentation

### Types of Documentation

1. **Code Comments**: Explain why, not what
2. **API Documentation**: JSDoc for all public APIs
3. **README**: High-level overview and quick start
4. **Examples**: Real-world usage examples
5. **Architecture**: System design documentation

### Documentation Standards

- Keep it up-to-date
- Include code examples
- Provide context and rationale
- Use clear, simple language
- Include diagrams where helpful

## Community

### Communication Channels

- GitHub Issues: Bug reports and feature requests
- GitHub Discussions: Questions and discussions
- Pull Requests: Code contributions

### Getting Help

- Check documentation first
- Search existing issues/discussions
- Ask clear, specific questions
- Provide context and examples

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- Release notes
- Project README

Thank you for contributing to File Naming Engine!
