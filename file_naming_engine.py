"""
File Naming Engine

A comprehensive utility for generating, sanitizing, validating, and transforming file names.
Supports multiple naming conventions and provides utilities for safe file naming.
"""

import re
import os
from datetime import datetime
from typing import Optional, List
from pathlib import Path
import unicodedata


class FileNamingEngine:
    """
    Main class for file naming operations including sanitization, validation,
    case conversion, and unique name generation.
    """

    # Platform-specific invalid characters
    INVALID_CHARS = {
        'windows': r'[<>:"/\\|?*\x00-\x1f]',
        'linux': r'[\x00/]',
        'macos': r'[\x00/:]'
    }

    # Reserved names on Windows
    WINDOWS_RESERVED = {
        'CON', 'PRN', 'AUX', 'NUL',
        'COM1', 'COM2', 'COM3', 'COM4', 'COM5', 'COM6', 'COM7', 'COM8', 'COM9',
        'LPT1', 'LPT2', 'LPT3', 'LPT4', 'LPT5', 'LPT6', 'LPT7', 'LPT8', 'LPT9'
    }

    def __init__(self, platform: str = 'cross-platform'):
        """
        Initialize the file naming engine.

        Args:
            platform: Target platform ('windows', 'linux', 'macos', or 'cross-platform')
        """
        self.platform = platform
        if platform == 'cross-platform':
            # Use the most restrictive rules for cross-platform compatibility
            self.invalid_pattern = r'[<>:"/\\|?*\x00-\x1f]'
        else:
            self.invalid_pattern = self.INVALID_CHARS.get(platform, self.INVALID_CHARS['linux'])

    def sanitize(self, filename: str, replacement: str = '_') -> str:
        """
        Sanitize a filename by removing or replacing invalid characters.

        Args:
            filename: The filename to sanitize
            replacement: Character to replace invalid characters with

        Returns:
            Sanitized filename
        """
        # Normalize unicode characters
        filename = unicodedata.normalize('NFKD', filename)
        filename = filename.encode('ASCII', 'ignore').decode('ASCII')

        # Replace invalid characters
        sanitized = re.sub(self.invalid_pattern, replacement, filename)

        # Remove leading/trailing spaces and dots
        sanitized = sanitized.strip('. ')

        # Handle multiple consecutive replacements
        if replacement:
            sanitized = re.sub(re.escape(replacement) + '+', replacement, sanitized)

        # Ensure filename is not empty or just replacement characters
        if not sanitized or (replacement and sanitized.strip(replacement) == ''):
            sanitized = 'unnamed'

        # Check for Windows reserved names
        name_without_ext = os.path.splitext(sanitized)[0].upper()
        if name_without_ext in self.WINDOWS_RESERVED and self.platform in ['windows', 'cross-platform']:
            sanitized = f"_{sanitized}"

        return sanitized

    def validate(self, filename: str) -> tuple[bool, Optional[str]]:
        """
        Validate a filename.

        Args:
            filename: The filename to validate

        Returns:
            Tuple of (is_valid, error_message)
        """
        if not filename:
            return False, "Filename cannot be empty"

        if filename.startswith('.') and len(filename) == 1:
            return False, "Filename cannot be just a dot"

        if filename.endswith('.'):
            return False, "Filename cannot end with a dot"

        if re.search(self.invalid_pattern, filename):
            return False, f"Filename contains invalid characters for {self.platform}"

        # Check length (255 is common filesystem limit)
        if len(filename.encode('utf-8')) > 255:
            return False, "Filename is too long (max 255 bytes)"

        # Check for Windows reserved names
        name_without_ext = os.path.splitext(filename)[0].upper()
        if name_without_ext in self.WINDOWS_RESERVED and self.platform in ['windows', 'cross-platform']:
            return False, f"'{name_without_ext}' is a reserved name on Windows"

        return True, None

    @staticmethod
    def to_snake_case(text: str) -> str:
        """
        Convert text to snake_case.

        Args:
            text: Text to convert

        Returns:
            snake_case version of text
        """
        # Insert underscores before uppercase letters
        text = re.sub('(.)([A-Z][a-z]+)', r'\1_\2', text)
        text = re.sub('([a-z0-9])([A-Z])', r'\1_\2', text)

        # Replace spaces and hyphens with underscores
        text = re.sub(r'[\s\-]+', '_', text)

        # Remove any non-alphanumeric characters except underscores
        text = re.sub(r'[^a-zA-Z0-9_]', '', text)

        # Clean up multiple consecutive underscores
        text = re.sub(r'_+', '_', text)

        # Remove leading/trailing underscores
        text = text.strip('_')

        # Convert to lowercase
        return text.lower()

    @staticmethod
    def to_camel_case(text: str) -> str:
        """
        Convert text to camelCase.

        Args:
            text: Text to convert

        Returns:
            camelCase version of text
        """
        # Insert spaces before uppercase letters for camelCase/PascalCase input
        text = re.sub('(.)([A-Z][a-z]+)', r'\1 \2', text)
        text = re.sub('([a-z0-9])([A-Z])', r'\1 \2', text)

        # Split on spaces, underscores, and hyphens
        words = re.split(r'[\s_\-]+', text)

        # Remove non-alphanumeric characters and filter empty strings
        words = [re.sub(r'[^a-zA-Z0-9]', '', word) for word in words]
        words = [word for word in words if word]

        if not words:
            return ''

        # First word lowercase, rest title case
        return words[0].lower() + ''.join(word.capitalize() for word in words[1:])

    @staticmethod
    def to_pascal_case(text: str) -> str:
        """
        Convert text to PascalCase.

        Args:
            text: Text to convert

        Returns:
            PascalCase version of text
        """
        # Insert spaces before uppercase letters for camelCase/PascalCase input
        text = re.sub('(.)([A-Z][a-z]+)', r'\1 \2', text)
        text = re.sub('([a-z0-9])([A-Z])', r'\1 \2', text)

        # Split on spaces, underscores, and hyphens
        words = re.split(r'[\s_\-]+', text)

        # Remove non-alphanumeric characters and capitalize
        words = [re.sub(r'[^a-zA-Z0-9]', '', word).capitalize() for word in words]
        words = [word for word in words if word]

        return ''.join(words)

    @staticmethod
    def to_kebab_case(text: str) -> str:
        """
        Convert text to kebab-case.

        Args:
            text: Text to convert

        Returns:
            kebab-case version of text
        """
        # Insert hyphens before uppercase letters
        text = re.sub('(.)([A-Z][a-z]+)', r'\1-\2', text)
        text = re.sub('([a-z0-9])([A-Z])', r'\1-\2', text)

        # Replace spaces and underscores with hyphens
        text = re.sub(r'[\s_]+', '-', text)

        # Remove any non-alphanumeric characters except hyphens
        text = re.sub(r'[^a-zA-Z0-9\-]', '', text)

        # Clean up multiple consecutive hyphens
        text = re.sub(r'-+', '-', text)

        # Remove leading/trailing hyphens
        text = text.strip('-')

        # Convert to lowercase
        return text.lower()

    @staticmethod
    def to_title_case(text: str) -> str:
        """
        Convert text to Title Case with spaces.

        Args:
            text: Text to convert

        Returns:
            Title Case version of text
        """
        # Split on underscores, hyphens, and handle camelCase
        text = re.sub('(.)([A-Z][a-z]+)', r'\1 \2', text)
        text = re.sub('([a-z0-9])([A-Z])', r'\1 \2', text)
        text = re.sub(r'[\s_\-]+', ' ', text)

        # Remove non-alphanumeric except spaces
        text = re.sub(r'[^a-zA-Z0-9\s]', '', text)

        return text.title()

    def generate_unique(self, base_name: str, extension: str = '',
                       strategy: str = 'timestamp') -> str:
        """
        Generate a unique filename.

        Args:
            base_name: Base name for the file
            extension: File extension (with or without dot)
            strategy: Strategy for uniqueness ('timestamp', 'datetime', 'counter')

        Returns:
            Unique filename
        """
        base_name = self.sanitize(base_name)

        if extension and not extension.startswith('.'):
            extension = f'.{extension}'

        if strategy == 'timestamp':
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            return f"{base_name}_{timestamp}{extension}"

        elif strategy == 'datetime':
            timestamp = datetime.now().strftime('%Y-%m-%d_%H-%M-%S')
            return f"{base_name}_{timestamp}{extension}"

        elif strategy == 'counter':
            counter = 1
            while True:
                if counter == 1:
                    filename = f"{base_name}{extension}"
                else:
                    filename = f"{base_name}_{counter}{extension}"

                if not os.path.exists(filename):
                    return filename
                counter += 1

        else:
            raise ValueError(f"Unknown strategy: {strategy}")

    def from_template(self, template: str, **kwargs) -> str:
        """
        Generate a filename from a template.

        Args:
            template: Template string with placeholders (e.g., "{type}_{date}_{name}")
            **kwargs: Values to substitute in the template

        Returns:
            Generated filename
        """
        # Add common defaults
        defaults = {
            'date': datetime.now().strftime('%Y%m%d'),
            'datetime': datetime.now().strftime('%Y%m%d_%H%M%S'),
            'timestamp': str(int(datetime.now().timestamp()))
        }

        # Merge with provided kwargs (kwargs take precedence)
        values = {**defaults, **kwargs}

        # Generate filename from template
        filename = template.format(**values)

        # Sanitize the result
        return self.sanitize(filename)

    def split_name_extension(self, filename: str) -> tuple[str, str]:
        """
        Split a filename into name and extension.

        Args:
            filename: The filename to split

        Returns:
            Tuple of (name, extension)
        """
        path = Path(filename)
        return path.stem, path.suffix

    def change_extension(self, filename: str, new_extension: str) -> str:
        """
        Change the extension of a filename.

        Args:
            filename: Original filename
            new_extension: New extension (with or without dot)

        Returns:
            Filename with new extension
        """
        name, _ = self.split_name_extension(filename)

        if new_extension and not new_extension.startswith('.'):
            new_extension = f'.{new_extension}'

        return f"{name}{new_extension}"

    def truncate(self, filename: str, max_length: int = 255,
                preserve_extension: bool = True) -> str:
        """
        Truncate a filename to a maximum length.

        Args:
            filename: Filename to truncate
            max_length: Maximum length in bytes
            preserve_extension: Whether to preserve the file extension

        Returns:
            Truncated filename
        """
        if preserve_extension:
            name, ext = self.split_name_extension(filename)
            ext_length = len(ext.encode('utf-8'))
            available_length = max_length - ext_length

            # Truncate name to fit
            while len(name.encode('utf-8')) > available_length and name:
                name = name[:-1]

            return f"{name}{ext}"
        else:
            # Simple truncation
            while len(filename.encode('utf-8')) > max_length and filename:
                filename = filename[:-1]
            return filename


def quick_sanitize(filename: str, platform: str = 'cross-platform') -> str:
    """
    Quick helper function to sanitize a filename.

    Args:
        filename: Filename to sanitize
        platform: Target platform

    Returns:
        Sanitized filename
    """
    engine = FileNamingEngine(platform)
    return engine.sanitize(filename)


def quick_validate(filename: str, platform: str = 'cross-platform') -> bool:
    """
    Quick helper function to validate a filename.

    Args:
        filename: Filename to validate
        platform: Target platform

    Returns:
        True if valid, False otherwise
    """
    engine = FileNamingEngine(platform)
    is_valid, _ = engine.validate(filename)
    return is_valid


if __name__ == '__main__':
    # Example usage
    engine = FileNamingEngine()

    print("File Naming Engine - Examples\n")

    # Sanitization
    print("1. Sanitization:")
    dirty_name = "my<file>name:with*invalid|chars?.txt"
    clean_name = engine.sanitize(dirty_name)
    print(f"   Original: {dirty_name}")
    print(f"   Sanitized: {clean_name}\n")

    # Validation
    print("2. Validation:")
    is_valid, error = engine.validate("valid_filename.txt")
    print(f"   'valid_filename.txt': {is_valid}")
    is_valid, error = engine.validate("invalid:file.txt")
    print(f"   'invalid:file.txt': {is_valid} - {error}\n")

    # Case conversion
    print("3. Case Conversion:")
    text = "My File Name"
    print(f"   Original: {text}")
    print(f"   snake_case: {engine.to_snake_case(text)}")
    print(f"   camelCase: {engine.to_camel_case(text)}")
    print(f"   PascalCase: {engine.to_pascal_case(text)}")
    print(f"   kebab-case: {engine.to_kebab_case(text)}\n")

    # Unique name generation
    print("4. Unique Name Generation:")
    unique = engine.generate_unique("report", "pdf", strategy='timestamp')
    print(f"   Generated: {unique}\n")

    # Template-based naming
    print("5. Template-based Naming:")
    filename = engine.from_template("{type}_report_{date}.{ext}",
                                    type="sales", ext="xlsx")
    print(f"   Generated: {filename}")
