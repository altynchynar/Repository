"""
Unit tests for File Naming Engine
"""

import unittest
import os
import tempfile
from file_naming_engine import FileNamingEngine, quick_sanitize, quick_validate


class TestFileNamingEngine(unittest.TestCase):
    """Test suite for FileNamingEngine class"""

    def setUp(self):
        """Set up test fixtures"""
        self.engine = FileNamingEngine('cross-platform')

    def test_sanitize_basic(self):
        """Test basic sanitization"""
        self.assertEqual(self.engine.sanitize("normal_file.txt"), "normal_file.txt")
        self.assertEqual(self.engine.sanitize("file with spaces.txt"), "file with spaces.txt")

    def test_sanitize_invalid_chars(self):
        """Test sanitization of invalid characters"""
        self.assertEqual(self.engine.sanitize("file<name>.txt"), "file_name_.txt")
        self.assertEqual(self.engine.sanitize("file:name.txt"), "file_name.txt")
        self.assertEqual(self.engine.sanitize("file|name.txt"), "file_name.txt")
        self.assertEqual(self.engine.sanitize('file"name.txt'), "file_name.txt")
        self.assertEqual(self.engine.sanitize("file*name.txt"), "file_name.txt")

    def test_sanitize_leading_trailing(self):
        """Test removal of leading/trailing spaces and dots"""
        self.assertEqual(self.engine.sanitize("  filename.txt  "), "filename.txt")
        self.assertEqual(self.engine.sanitize("..filename.txt"), "filename.txt")
        self.assertEqual(self.engine.sanitize("filename.txt..."), "filename.txt")

    def test_sanitize_empty(self):
        """Test sanitization of empty or invalid names"""
        self.assertEqual(self.engine.sanitize(""), "unnamed")
        self.assertEqual(self.engine.sanitize("..."), "unnamed")
        self.assertEqual(self.engine.sanitize("   "), "unnamed")

    def test_sanitize_windows_reserved(self):
        """Test handling of Windows reserved names"""
        engine = FileNamingEngine('windows')
        self.assertEqual(engine.sanitize("CON.txt"), "_CON.txt")
        self.assertEqual(engine.sanitize("PRN.txt"), "_PRN.txt")
        self.assertEqual(engine.sanitize("AUX.txt"), "_AUX.txt")
        self.assertEqual(engine.sanitize("COM1.txt"), "_COM1.txt")

    def test_sanitize_multiple_replacements(self):
        """Test handling of multiple consecutive invalid characters"""
        self.assertEqual(self.engine.sanitize("file:::name.txt"), "file_name.txt")
        self.assertEqual(self.engine.sanitize("file***name.txt"), "file_name.txt")

    def test_validate_valid_names(self):
        """Test validation of valid filenames"""
        is_valid, error = self.engine.validate("valid_filename.txt")
        self.assertTrue(is_valid)
        self.assertIsNone(error)

        is_valid, error = self.engine.validate("file123.txt")
        self.assertTrue(is_valid)

    def test_validate_invalid_names(self):
        """Test validation of invalid filenames"""
        is_valid, error = self.engine.validate("")
        self.assertFalse(is_valid)
        self.assertIsNotNone(error)

        is_valid, error = self.engine.validate("file:name.txt")
        self.assertFalse(is_valid)

        is_valid, error = self.engine.validate("filename.")
        self.assertFalse(is_valid)

    def test_validate_length(self):
        """Test validation of filename length"""
        long_name = "a" * 256 + ".txt"
        is_valid, error = self.engine.validate(long_name)
        self.assertFalse(is_valid)
        self.assertIn("too long", error.lower())

    def test_to_snake_case(self):
        """Test conversion to snake_case"""
        self.assertEqual(FileNamingEngine.to_snake_case("MyFileName"), "my_file_name")
        self.assertEqual(FileNamingEngine.to_snake_case("myFileName"), "my_file_name")
        self.assertEqual(FileNamingEngine.to_snake_case("My File Name"), "my_file_name")
        self.assertEqual(FileNamingEngine.to_snake_case("my-file-name"), "my_file_name")
        self.assertEqual(FileNamingEngine.to_snake_case("MY_FILE_NAME"), "my_file_name")

    def test_to_camel_case(self):
        """Test conversion to camelCase"""
        self.assertEqual(FileNamingEngine.to_camel_case("my_file_name"), "myFileName")
        self.assertEqual(FileNamingEngine.to_camel_case("My File Name"), "myFileName")
        self.assertEqual(FileNamingEngine.to_camel_case("my-file-name"), "myFileName")
        self.assertEqual(FileNamingEngine.to_camel_case("MyFileName"), "myFileName")

    def test_to_pascal_case(self):
        """Test conversion to PascalCase"""
        self.assertEqual(FileNamingEngine.to_pascal_case("my_file_name"), "MyFileName")
        self.assertEqual(FileNamingEngine.to_pascal_case("my file name"), "MyFileName")
        self.assertEqual(FileNamingEngine.to_pascal_case("my-file-name"), "MyFileName")
        self.assertEqual(FileNamingEngine.to_pascal_case("myFileName"), "MyFileName")

    def test_to_kebab_case(self):
        """Test conversion to kebab-case"""
        self.assertEqual(FileNamingEngine.to_kebab_case("MyFileName"), "my-file-name")
        self.assertEqual(FileNamingEngine.to_kebab_case("myFileName"), "my-file-name")
        self.assertEqual(FileNamingEngine.to_kebab_case("My File Name"), "my-file-name")
        self.assertEqual(FileNamingEngine.to_kebab_case("my_file_name"), "my-file-name")

    def test_to_title_case(self):
        """Test conversion to Title Case"""
        self.assertEqual(FileNamingEngine.to_title_case("my_file_name"), "My File Name")
        self.assertEqual(FileNamingEngine.to_title_case("myFileName"), "My File Name")
        self.assertEqual(FileNamingEngine.to_title_case("my-file-name"), "My File Name")

    def test_generate_unique_timestamp(self):
        """Test unique name generation with timestamp"""
        name1 = self.engine.generate_unique("report", "pdf", strategy='timestamp')
        self.assertTrue(name1.startswith("report_"))
        self.assertTrue(name1.endswith(".pdf"))

        # Names should contain timestamp
        self.assertRegex(name1, r'report_\d{8}_\d{6}\.pdf')

    def test_generate_unique_datetime(self):
        """Test unique name generation with datetime"""
        name = self.engine.generate_unique("report", "pdf", strategy='datetime')
        self.assertTrue(name.startswith("report_"))
        self.assertTrue(name.endswith(".pdf"))
        self.assertRegex(name, r'report_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}\.pdf')

    def test_generate_unique_counter(self):
        """Test unique name generation with counter"""
        with tempfile.TemporaryDirectory() as tmpdir:
            os.chdir(tmpdir)

            # First file should have no counter
            name1 = self.engine.generate_unique("test", "txt", strategy='counter')
            self.assertEqual(name1, "test.txt")

            # Create the file
            open(name1, 'w').close()

            # Second file should have counter
            name2 = self.engine.generate_unique("test", "txt", strategy='counter')
            self.assertEqual(name2, "test_2.txt")

    def test_from_template(self):
        """Test template-based name generation"""
        name = self.engine.from_template("{type}_report.{ext}", type="sales", ext="pdf")
        self.assertEqual(name, "sales_report.pdf")

        # Test with automatic date
        name = self.engine.from_template("report_{date}.pdf")
        self.assertRegex(name, r'report_\d{8}\.pdf')

    def test_split_name_extension(self):
        """Test splitting filename into name and extension"""
        name, ext = self.engine.split_name_extension("file.txt")
        self.assertEqual(name, "file")
        self.assertEqual(ext, ".txt")

        name, ext = self.engine.split_name_extension("file.tar.gz")
        self.assertEqual(name, "file.tar")
        self.assertEqual(ext, ".gz")

        name, ext = self.engine.split_name_extension("file")
        self.assertEqual(name, "file")
        self.assertEqual(ext, "")

    def test_change_extension(self):
        """Test changing file extension"""
        self.assertEqual(self.engine.change_extension("file.txt", ".pdf"), "file.pdf")
        self.assertEqual(self.engine.change_extension("file.txt", "pdf"), "file.pdf")
        self.assertEqual(self.engine.change_extension("file", ".txt"), "file.txt")

    def test_truncate(self):
        """Test filename truncation"""
        long_name = "a" * 300 + ".txt"
        truncated = self.engine.truncate(long_name, max_length=255, preserve_extension=True)

        # Should be within limit
        self.assertLessEqual(len(truncated.encode('utf-8')), 255)

        # Should preserve extension
        self.assertTrue(truncated.endswith(".txt"))

    def test_truncate_without_extension_preservation(self):
        """Test truncation without preserving extension"""
        long_name = "a" * 300 + ".txt"
        truncated = self.engine.truncate(long_name, max_length=100, preserve_extension=False)

        self.assertLessEqual(len(truncated.encode('utf-8')), 100)

    def test_quick_sanitize(self):
        """Test quick sanitize helper function"""
        result = quick_sanitize("file:name.txt")
        self.assertEqual(result, "file_name.txt")

    def test_quick_validate(self):
        """Test quick validate helper function"""
        self.assertTrue(quick_validate("valid_file.txt"))
        self.assertFalse(quick_validate("invalid:file.txt"))

    def test_platform_specific_linux(self):
        """Test Linux-specific sanitization"""
        engine = FileNamingEngine('linux')
        # Colons are valid on Linux
        self.assertEqual(engine.sanitize("file:name.txt"), "file:name.txt")

    def test_platform_specific_windows(self):
        """Test Windows-specific sanitization"""
        engine = FileNamingEngine('windows')
        # Colons are invalid on Windows
        self.assertEqual(engine.sanitize("file:name.txt"), "file_name.txt")

    def test_unicode_handling(self):
        """Test handling of unicode characters"""
        # Unicode should be normalized to ASCII
        result = self.engine.sanitize("café.txt")
        self.assertEqual(result, "cafe.txt")

        result = self.engine.sanitize("naïve.txt")
        self.assertEqual(result, "naive.txt")


class TestEdgeCases(unittest.TestCase):
    """Test edge cases and boundary conditions"""

    def setUp(self):
        self.engine = FileNamingEngine()

    def test_empty_string(self):
        """Test handling of empty strings"""
        self.assertEqual(self.engine.sanitize(""), "unnamed")

    def test_only_invalid_chars(self):
        """Test string with only invalid characters"""
        self.assertEqual(self.engine.sanitize(":::***"), "unnamed")

    def test_very_long_name(self):
        """Test handling of very long names"""
        long_name = "a" * 1000 + ".txt"
        sanitized = self.engine.sanitize(long_name)
        # Should still be sanitized even if long
        self.assertIsNotNone(sanitized)

    def test_special_characters(self):
        """Test various special characters"""
        test_cases = [
            ("file@name.txt", "file@name.txt"),  # @ is valid
            ("file#name.txt", "file#name.txt"),  # # is valid
            ("file$name.txt", "file$name.txt"),  # $ is valid
            ("file%name.txt", "file%name.txt"),  # % is valid
        ]

        for input_name, expected in test_cases:
            result = self.engine.sanitize(input_name)
            self.assertEqual(result, expected)


if __name__ == '__main__':
    unittest.main(verbosity=2)
