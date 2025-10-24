# File Naming Engine

A comprehensive Python utility for generating, sanitizing, validating, and transforming file names across different platforms and naming conventions.

## Features

- **File Sanitization**: Remove or replace invalid characters for cross-platform compatibility
- **Filename Validation**: Check if filenames are valid for specific platforms
- **Case Conversion**: Convert between multiple naming conventions:
  - snake_case
  - camelCase
  - PascalCase
  - kebab-case
  - Title Case
- **Unique Name Generation**: Generate unique filenames using timestamps or counters
- **Template-based Naming**: Create filenames from customizable templates
- **Extension Management**: Split, change, and manage file extensions
- **Filename Truncation**: Limit filename length while preserving extensions
- **Platform-aware**: Support for Windows, Linux, macOS, and cross-platform scenarios

## Installation

Simply copy `file_naming_engine.py` to your project directory.

```bash
# No external dependencies required - uses only Python standard library
```

## Quick Start

```python
from file_naming_engine import FileNamingEngine

# Create an engine instance
engine = FileNamingEngine('cross-platform')

# Sanitize a filename
clean_name = engine.sanitize("my<file>name:with*invalid|chars?.txt")
# Result: "my_file_name_with_invalid_chars_.txt"

# Validate a filename
is_valid, error = engine.validate("valid_filename.txt")
print(f"Valid: {is_valid}")  # True

# Convert case
snake = engine.to_snake_case("MyFileName")  # "my_file_name"
camel = engine.to_camel_case("my_file_name")  # "myFileName"
pascal = engine.to_pascal_case("my-file-name")  # "MyFileName"
kebab = engine.to_kebab_case("MyFileName")  # "my-file-name"

# Generate unique filenames
unique = engine.generate_unique("report", "pdf", strategy='timestamp')
# Result: "report_20241024_143052.pdf"

# Use templates
filename = engine.from_template("{type}_report_{date}.{ext}",
                                type="sales", ext="xlsx")
# Result: "sales_report_20241024.xlsx"
```

## Detailed Usage

### Sanitization

Remove or replace invalid characters to create safe filenames:

```python
engine = FileNamingEngine('cross-platform')

# Basic sanitization
engine.sanitize("file:name.txt")  # "file_name.txt"
engine.sanitize("file<>name.txt")  # "file__name.txt"

# Custom replacement character
engine.sanitize("file:name.txt", replacement="-")  # "file-name.txt"

# Handles edge cases
engine.sanitize("   ...file...   ")  # "file"
engine.sanitize("")  # "unnamed"
engine.sanitize("CON.txt")  # "_CON.txt" (Windows reserved name)
```

### Validation

Check if a filename is valid for a specific platform:

```python
# Cross-platform validation (most restrictive)
engine = FileNamingEngine('cross-platform')
is_valid, error = engine.validate("file:name.txt")
# (False, "Filename contains invalid characters for cross-platform")

# Platform-specific validation
linux_engine = FileNamingEngine('linux')
is_valid, error = linux_engine.validate("file:name.txt")
# (True, None) - colons are valid on Linux

# Check for other issues
is_valid, error = engine.validate("a" * 300 + ".txt")
# (False, "Filename is too long (max 255 bytes)")
```

### Case Conversion

Convert between different naming conventions:

```python
text = "My File Name"

# Available conversions
FileNamingEngine.to_snake_case(text)   # "my_file_name"
FileNamingEngine.to_camel_case(text)   # "myFileName"
FileNamingEngine.to_pascal_case(text)  # "MyFileName"
FileNamingEngine.to_kebab_case(text)   # "my-file-name"
FileNamingEngine.to_title_case(text)   # "My File Name"

# Works with any input format
FileNamingEngine.to_snake_case("MyFileName")     # "my_file_name"
FileNamingEngine.to_camel_case("my_file_name")   # "myFileName"
FileNamingEngine.to_pascal_case("my-file-name")  # "MyFileName"
```

### Unique Name Generation

Generate unique filenames to avoid collisions:

```python
engine = FileNamingEngine()

# Timestamp strategy (compact format)
name = engine.generate_unique("report", "pdf", strategy='timestamp')
# "report_20241024_143052.pdf"

# Datetime strategy (readable format)
name = engine.generate_unique("report", "pdf", strategy='datetime')
# "report_2024-10-24_14-30-52.pdf"

# Counter strategy (incremental numbering)
name = engine.generate_unique("report", "pdf", strategy='counter')
# "report.pdf" if file doesn't exist
# "report_2.pdf" if file exists
# "report_3.pdf" if report_2.pdf exists, etc.
```

### Template-based Naming

Create filenames from templates with placeholders:

```python
engine = FileNamingEngine()

# Using custom values
filename = engine.from_template(
    "{project}_{type}_report_{date}.{ext}",
    project="acme",
    type="sales",
    ext="xlsx"
)
# "acme_sales_report_20241024.xlsx"

# Built-in placeholders
# {date} - Current date (YYYYMMDD)
# {datetime} - Current datetime (YYYYMMDD_HHMMSS)
# {timestamp} - Unix timestamp

filename = engine.from_template("backup_{datetime}.tar.gz")
# "backup_20241024_143052.tar.gz"
```

### Extension Management

Work with file extensions:

```python
engine = FileNamingEngine()

# Split name and extension
name, ext = engine.split_name_extension("document.txt")
# name="document", ext=".txt"

name, ext = engine.split_name_extension("archive.tar.gz")
# name="archive.tar", ext=".gz"

# Change extension
new_name = engine.change_extension("document.txt", ".pdf")
# "document.pdf"

new_name = engine.change_extension("document.txt", "md")
# "document.md" (dot is added automatically)
```

### Filename Truncation

Limit filename length while preserving important parts:

```python
engine = FileNamingEngine()

long_name = "a" * 300 + ".txt"

# Truncate with extension preservation
truncated = engine.truncate(long_name, max_length=255, preserve_extension=True)
# Returns a name <= 255 bytes with ".txt" extension preserved

# Simple truncation
truncated = engine.truncate(long_name, max_length=100, preserve_extension=False)
# Returns a name <= 100 bytes (may cut off extension)
```

## Platform Support

The engine supports different platforms with their specific rules:

```python
# Cross-platform (most restrictive - recommended)
engine = FileNamingEngine('cross-platform')

# Windows-specific
engine = FileNamingEngine('windows')
# - Handles reserved names (CON, PRN, AUX, etc.)
# - Restricts < > : " / \ | ? *

# Linux-specific
engine = FileNamingEngine('linux')
# - More permissive (only null byte and / are invalid)

# macOS-specific
engine = FileNamingEngine('macos')
# - Restricts null byte, / and :
```

## Helper Functions

For quick operations without creating an engine instance:

```python
from file_naming_engine import quick_sanitize, quick_validate

# Quick sanitize
clean = quick_sanitize("file:name.txt")  # "file_name.txt"

# Quick validate
is_valid = quick_validate("filename.txt")  # True
is_valid = quick_validate("file:name.txt")  # False
```

## Running Tests

The project includes comprehensive unit tests:

```bash
python test_file_naming_engine.py
```

All tests should pass, covering:
- Sanitization (31+ test cases)
- Validation
- Case conversion
- Unique name generation
- Template-based naming
- Extension management
- Platform-specific behavior
- Edge cases and boundary conditions

## Examples

### Example 1: Batch File Sanitization

```python
from file_naming_engine import FileNamingEngine

engine = FileNamingEngine('cross-platform')

dirty_files = [
    "project:plan.txt",
    "budget<2024>.xlsx",
    "report|final.pdf"
]

clean_files = [engine.sanitize(f) for f in dirty_files]
# ['project_plan.txt', 'budget_2024_.xlsx', 'report_final.pdf']
```

### Example 2: Automated Report Naming

```python
from file_naming_engine import FileNamingEngine

engine = FileNamingEngine()

# Generate timestamped reports
report_name = engine.from_template(
    "{dept}_{type}_report_{datetime}.pdf",
    dept="sales",
    type="monthly"
)
# "sales_monthly_report_20241024_143052.pdf"
```

### Example 3: Converting Naming Conventions

```python
from file_naming_engine import FileNamingEngine

engine = FileNamingEngine()

# Convert Python files to JavaScript convention
python_name = "user_authentication_service"
js_name = engine.to_camel_case(python_name)
# "userAuthenticationService"

# Convert JavaScript to Python convention
js_name = "getUserProfile"
python_name = engine.to_snake_case(js_name)
# "get_user_profile"
```

## API Reference

### FileNamingEngine Class

#### Constructor
- `__init__(platform='cross-platform')`: Initialize the engine for a specific platform

#### Methods
- `sanitize(filename, replacement='_')`: Sanitize a filename
- `validate(filename)`: Validate a filename, returns `(is_valid, error_message)`
- `to_snake_case(text)`: Convert to snake_case
- `to_camel_case(text)`: Convert to camelCase
- `to_pascal_case(text)`: Convert to PascalCase
- `to_kebab_case(text)`: Convert to kebab-case
- `to_title_case(text)`: Convert to Title Case
- `generate_unique(base_name, extension, strategy)`: Generate unique filename
- `from_template(template, **kwargs)`: Generate from template
- `split_name_extension(filename)`: Split into name and extension
- `change_extension(filename, new_extension)`: Change file extension
- `truncate(filename, max_length, preserve_extension)`: Truncate filename

## License

This project is provided as-is for educational and practical use.

## Contributing

Contributions are welcome! Please ensure all tests pass before submitting changes.
