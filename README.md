# Filename Standardization Engine v2.0

A web-based tool that automatically generates standardized filenames for documents using intelligent text analysis and classification.

## Features

- **Drag & Drop Interface**: Simple and intuitive file upload
- **Multi-Format Support**: PDF, DOCX, DOC, and TXT files
- **Intelligent Analysis**:
  - Automatic date extraction with priority handling
  - Department classification using keyword analysis
  - Document type detection
  - Smart description generation
- **Batch Processing**: Handle multiple files at once
- **Copy to Clipboard**: One-click filename copying
- **Visual Analysis Details**: See how each filename was generated

## Filename Format

```
YYYY.MM.DD_DEPT_TYPE_description[_v#].ext
```

### Components

1. **Date** (YYYY.MM.DD): Extracted from document with priority:
   - Transaction date
   - Signing date
   - Document date
   - File creation date

2. **Department Code** (DEPT):
   - BD (Business Development)
   - OPS (Operations)
   - FIN (Finance)
   - LEGAL (Legal)
   - TECH (Technology)
   - PROC (Procurement)
   - HR (Human Resources)
   - ADMIN (Administrative)
   - MKT (Marketing)
   - QA (Quality Assurance)
   - SAFE (Safety)
   - IT (Information Technology)
   - RD (Research & Development)
   - EXEC (Executive)

3. **Document Type** (TYPE):
   - CON (Contract)
   - SPEC (Specification)
   - DOC (Document)
   - REP (Report)
   - INV (Invoice)
   - PROP (Proposal)
   - PRES (Presentation)
   - PLAN (Plan)
   - CERT (Certificate)
   - CORR (Correspondence)
   - FORM (Form)
   - TECH (Technical Document)
   - POLICY (Policy)
   - MANUAL (Manual)
   - MEMO (Memorandum)
   - SUMM (Summary)
   - EMAIL (Email)
   - QUOTE (Quote)
   - PO (Purchase Order)
   - NDA (Non-Disclosure Agreement)
   - MOU (Memorandum of Understanding)
   - AMEND (Amendment)

4. **Description**: 3-5 words describing the document content
   - Lowercase
   - Hyphen-separated
   - No special characters

5. **Version** (optional): Added for duplicate filenames (_v2, _v3, etc.)

## Usage

### Quick Start

1. Open `index.html` in your web browser
2. Drag and drop documents into the upload zone
3. View the generated standardized filenames
4. Copy filenames to clipboard with one click

### Local Development

Simply open the `index.html` file in any modern web browser. No build process or server required.

```bash
# Open directly
open index.html

# Or use a simple HTTP server
python -m http.server 8000
# Then visit http://localhost:8000
```

## How It Works

### 1. Text Extraction

The engine extracts text from various document formats:
- **PDF**: Uses PDF.js library to parse and extract text
- **DOCX**: Uses Mammoth.js to extract text from Word documents
- **TXT**: Direct text reading

### 2. Date Extraction

Searches for dates using prioritized patterns:
1. Transaction-related dates (highest priority)
2. Signing/execution dates
3. Document dates
4. File modification date (fallback)

Multiple date formats supported:
- `MM/DD/YYYY`
- `DD/MM/YYYY`
- `YYYY-MM-DD`
- Written formats (e.g., "January 15, 2024")

### 3. Department Classification

Analyzes document content using keyword matching:
- Each department has associated keywords
- Frequency analysis determines the most relevant department
- Defaults to ADMIN if no clear match

### 4. Document Type Detection

Similar to department classification:
- Pattern matching for document type indicators
- Weighted scoring system
- Defaults to DOC for general documents

### 5. Description Generation

Generates meaningful descriptions:
- Extracts key terms from document content
- Removes stop words
- Uses frequency analysis
- Falls back to cleaned filename if needed
- Ensures lowercase, hyphenated format

### 6. Version Control

Automatically handles duplicate filenames:
- Tracks processed filenames
- Adds version suffixes (_v2, _v3, etc.)
- Prevents overwriting

## Examples

### Input Documents

**Example 1: Sales Contract**
- Date in document: "Signed on 03/15/2024"
- Content: "Sales Agreement between ABC Corp..."
- Generated: `2024.03.15_BD_CON_sales-agreement-abc-corp.pdf`

**Example 2: Financial Report**
- Date: "Q4 2023 Financial Report dated December 31, 2023"
- Content: "Annual financial summary..."
- Generated: `2023.12.31_FIN_REP_annual-financial-summary.pdf`

**Example 3: HR Policy**
- Date: File creation 01/10/2024
- Content: "Employee Handbook and Policies"
- Generated: `2024.01.10_HR_POLICY_employee-handbook-policies.pdf`

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Opera: Full support

Requires a modern browser with support for:
- ES6 JavaScript
- File API
- Drag and Drop API
- Clipboard API

## Dependencies

Loaded via CDN (no installation required):
- [PDF.js](https://mozilla.github.io/pdf.js/) v3.11.174 - PDF text extraction
- [Mammoth.js](https://github.com/mwilliamson/mammoth.js) v1.6.0 - DOCX text extraction

## Limitations

- PDF extraction limited to first 10 pages for performance
- Document analysis based on keyword matching (not AI/ML)
- Date extraction may not work for all date formats
- Best results with English documents

## Privacy

- All processing happens in your browser
- No data is sent to external servers
- No files are uploaded to the cloud
- Completely client-side application

## Customization

### Adding Department Codes

Edit `DEPARTMENTS` object in `app.js`:

```javascript
const DEPARTMENTS = {
    'NEWDEPT': ['keyword1', 'keyword2', 'keyword3'],
    // ... existing departments
};
```

### Adding Document Types

Edit `DOCUMENT_TYPES` object in `app.js`:

```javascript
const DOCUMENT_TYPES = {
    'NEWTYPE': ['keyword1', 'keyword2'],
    // ... existing types
};
```

### Styling

Modify `styles.css` to customize colors, fonts, and layout.

## Troubleshooting

### PDFs not processing
- Ensure PDF.js library is loading correctly
- Check browser console for errors
- Some encrypted PDFs may not be readable

### Inaccurate classifications
- Add more specific keywords to department/type definitions
- Adjust keyword weighting in classification functions
- Consider the document content quality

### Dates not extracting correctly
- Check if date format is in supported list
- Add new date patterns to `extractDate()` function
- Verify document contains readable date text

## Future Enhancements

- [ ] Add support for more file formats (RTF, ODT)
- [ ] Implement machine learning for better classification
- [ ] Add custom rule configuration UI
- [ ] Export/import configuration presets
- [ ] Batch rename and download functionality
- [ ] API integration for server-side processing
- [ ] Advanced date extraction with NLP
- [ ] Multi-language support

## License

MIT License - Feel free to use and modify as needed.

## Contributing

Contributions welcome! Please feel free to submit issues or pull requests.

## Version History

**v2.0** (Current)
- Complete rewrite with modern JavaScript
- Improved text extraction
- Enhanced classification algorithms
- Better UI/UX with drag-and-drop
- Real-time analysis display

---

Built with modern web technologies for reliable document filename standardization.
