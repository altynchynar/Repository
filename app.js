// Filename Standardization Engine v2.0
// Main Application Logic

// Configure PDF.js worker
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// Department and Type Definitions
const DEPARTMENTS = {
    'BD': ['business development', 'sales', 'partnership', 'vendor', 'supplier', 'client acquisition'],
    'OPS': ['operations', 'operational', 'process', 'workflow', 'logistics', 'supply chain'],
    'FIN': ['finance', 'financial', 'accounting', 'budget', 'expense', 'revenue', 'payment', 'invoice', 'tax'],
    'LEGAL': ['legal', 'contract', 'agreement', 'compliance', 'regulatory', 'terms', 'conditions', 'liability'],
    'TECH': ['technical', 'technology', 'software', 'hardware', 'system', 'architecture', 'development'],
    'PROC': ['procurement', 'purchasing', 'acquisition', 'sourcing', 'rfp', 'rfq', 'tender'],
    'HR': ['human resources', 'employee', 'personnel', 'staffing', 'recruitment', 'hiring', 'onboarding'],
    'ADMIN': ['administrative', 'administration', 'office', 'general', 'facility', 'maintenance'],
    'MKT': ['marketing', 'advertising', 'promotion', 'campaign', 'branding', 'social media'],
    'QA': ['quality assurance', 'quality control', 'testing', 'inspection', 'audit', 'verification'],
    'SAFE': ['safety', 'security', 'health', 'risk', 'hazard', 'incident', 'emergency'],
    'IT': ['information technology', 'network', 'infrastructure', 'server', 'database', 'cybersecurity'],
    'RD': ['research', 'development', 'innovation', 'prototype', 'experiment', 'study'],
    'EXEC': ['executive', 'board', 'director', 'management', 'strategic', 'leadership', 'ceo', 'cfo']
};

const DOCUMENT_TYPES = {
    'CON': ['contract', 'agreement', 'terms and conditions'],
    'SPEC': ['specification', 'requirements', 'specs'],
    'DOC': ['document', 'documentation', 'general'],
    'REP': ['report', 'analysis', 'findings', 'results'],
    'INV': ['invoice', 'bill', 'billing'],
    'PROP': ['proposal', 'bid', 'offer'],
    'PRES': ['presentation', 'slides', 'deck'],
    'PLAN': ['plan', 'planning', 'strategy', 'roadmap'],
    'CERT': ['certificate', 'certification', 'accreditation'],
    'CORR': ['correspondence', 'letter', 'communication'],
    'FORM': ['form', 'application', 'questionnaire'],
    'TECH': ['technical document', 'manual', 'guide', 'handbook'],
    'POLICY': ['policy', 'procedure', 'guideline', 'standard'],
    'MANUAL': ['manual', 'instructions', 'user guide'],
    'MEMO': ['memorandum', 'memo', 'note'],
    'SUMM': ['summary', 'executive summary', 'overview', 'abstract'],
    'EMAIL': ['email', 'message', 'correspondence'],
    'QUOTE': ['quote', 'quotation', 'estimate'],
    'PO': ['purchase order', 'po ', 'order form'],
    'NDA': ['non-disclosure', 'nda', 'confidentiality'],
    'MOU': ['memorandum of understanding', 'mou'],
    'AMEND': ['amendment', 'addendum', 'modification', 'revision']
};

// Global state
let processedFiles = new Map();

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeDropZone();
});

function initializeDropZone() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');

    // Click to browse
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    // File selection
    fileInput.addEventListener('change', (e) => {
        handleFiles(Array.from(e.target.files));
    });

    // Drag and drop events
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
    });
}

async function handleFiles(files) {
    const loading = document.getElementById('loading');
    const dropZone = document.getElementById('dropZone');
    const results = document.getElementById('results');

    loading.style.display = 'block';
    dropZone.style.display = 'none';

    for (const file of files) {
        try {
            const text = await extractText(file);
            const analysis = analyzeDocument(text, file);
            const standardizedFilename = generateFilename(analysis, file);

            displayResult(file, standardizedFilename, analysis);
        } catch (error) {
            console.error('Error processing file:', error);
            displayError(file, error.message);
        }
    }

    loading.style.display = 'none';
    results.style.display = 'block';
}

async function extractText(file) {
    const extension = file.name.split('.').pop().toLowerCase();

    switch (extension) {
        case 'pdf':
            return await extractPDFText(file);
        case 'docx':
        case 'doc':
            return await extractDOCXText(file);
        case 'txt':
            return await extractTXTText(file);
        default:
            throw new Error(`Unsupported file type: ${extension}`);
    }
}

async function extractPDFText(file) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';

        for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';
        }

        return fullText;
    } catch (error) {
        throw new Error('Failed to extract PDF text: ' + error.message);
    }
}

async function extractDOCXText(file) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        return result.value;
    } catch (error) {
        throw new Error('Failed to extract DOCX text: ' + error.message);
    }
}

async function extractTXTText(file) {
    return await file.text();
}

function analyzeDocument(text, file) {
    const analysis = {
        date: extractDate(text, file),
        department: classifyDepartment(text),
        type: classifyDocumentType(text),
        description: generateDescription(text, file),
        extension: file.name.split('.').pop().toLowerCase()
    };

    return analysis;
}

function extractDate(text, file) {
    // Date extraction with priority: transaction > signing > document > creation
    const datePatterns = [
        // Transaction dates
        /transaction\s+date[:\s]+(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/i,
        /dated?\s+(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/i,

        // Signing dates
        /sign(?:ed|ing)?\s+(?:date|on)[:\s]+(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/i,
        /executed\s+(?:on|date)[:\s]+(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/i,

        // Document dates
        /date[:\s]+(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/i,
        /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/,

        // ISO format
        /(\d{4}[-\/]\d{1,2}[-\/]\d{1,2})/,

        // Written format
        /(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2},?\s+\d{4}/i
    ];

    for (const pattern of datePatterns) {
        const match = text.match(pattern);
        if (match) {
            const dateStr = match[1] || match[0];
            const date = parseDate(dateStr);
            if (date) return date;
        }
    }

    // Fallback to file modification date
    return new Date(file.lastModified);
}

function parseDate(dateStr) {
    // Try multiple date parsing strategies
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
        return date;
    }

    // Try different separators
    const parts = dateStr.split(/[-\/\.]/);
    if (parts.length === 3) {
        // Try MM/DD/YYYY
        let d = new Date(parts[2], parts[0] - 1, parts[1]);
        if (!isNaN(d.getTime())) return d;

        // Try DD/MM/YYYY
        d = new Date(parts[2], parts[1] - 1, parts[0]);
        if (!isNaN(d.getTime())) return d;

        // Try YYYY/MM/DD
        d = new Date(parts[0], parts[1] - 1, parts[2]);
        if (!isNaN(d.getTime())) return d;
    }

    return new Date();
}

function classifyDepartment(text) {
    const textLower = text.toLowerCase();
    const scores = {};

    for (const [dept, keywords] of Object.entries(DEPARTMENTS)) {
        scores[dept] = 0;
        for (const keyword of keywords) {
            const regex = new RegExp('\\b' + keyword + '\\b', 'gi');
            const matches = textLower.match(regex);
            if (matches) {
                scores[dept] += matches.length;
            }
        }
    }

    // Find department with highest score
    let maxScore = 0;
    let bestDept = 'ADMIN'; // default

    for (const [dept, score] of Object.entries(scores)) {
        if (score > maxScore) {
            maxScore = score;
            bestDept = dept;
        }
    }

    return bestDept;
}

function classifyDocumentType(text) {
    const textLower = text.toLowerCase();
    const scores = {};

    for (const [type, keywords] of Object.entries(DOCUMENT_TYPES)) {
        scores[type] = 0;
        for (const keyword of keywords) {
            const regex = new RegExp('\\b' + keyword + '\\b', 'gi');
            const matches = textLower.match(regex);
            if (matches) {
                scores[type] += matches.length * 2; // Weight type matches higher
            }
        }
    }

    // Find type with highest score
    let maxScore = 0;
    let bestType = 'DOC'; // default

    for (const [type, score] of Object.entries(scores)) {
        if (score > maxScore) {
            maxScore = score;
            bestType = type;
        }
    }

    return bestType;
}

function generateDescription(text, file) {
    // Extract meaningful keywords from text
    const words = text.toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(word => word.length > 3);

    // Remove common words
    const stopWords = new Set([
        'this', 'that', 'with', 'from', 'have', 'been', 'will', 'their', 'what',
        'about', 'which', 'when', 'where', 'would', 'there', 'could', 'should',
        'these', 'those', 'such', 'into', 'through', 'during', 'before', 'after'
    ]);

    const keywords = words.filter(word => !stopWords.has(word));

    // Count word frequency
    const frequency = {};
    keywords.forEach(word => {
        frequency[word] = (frequency[word] || 0) + 1;
    });

    // Get top 5 words
    const topWords = Object.entries(frequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([word]) => word);

    // Generate description (3-5 words)
    let description = topWords.slice(0, 4).join('-');

    // Fallback to filename if no good keywords
    if (!description || description.length < 5) {
        const baseName = file.name.replace(/\.[^/.]+$/, '');
        description = baseName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .substring(0, 50);
    }

    // Clean up description
    description = description
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '');

    return description || 'document';
}

function generateFilename(analysis, file) {
    const { date, department, type, description, extension } = analysis;

    // Format date as YYYY.MM.DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}.${month}.${day}`;

    // Build filename
    let filename = `${dateStr}_${department}_${type}_${description}`;

    // Check for duplicates and add version
    const baseFilename = filename;
    let version = 1;
    let finalFilename = `${baseFilename}.${extension}`;

    while (processedFiles.has(finalFilename)) {
        version++;
        finalFilename = `${baseFilename}_v${version}.${extension}`;
    }

    processedFiles.set(finalFilename, true);

    return finalFilename;
}

function displayResult(file, standardizedFilename, analysis) {
    const resultsList = document.getElementById('resultsList');

    const resultItem = document.createElement('div');
    resultItem.className = 'result-item';

    resultItem.innerHTML = `
        <div class="result-original">
            <strong>Original:</strong> ${file.name}
        </div>
        <div class="result-filename" id="filename-${file.name}">
            ${standardizedFilename}
        </div>
        <div class="analysis-details">
            <div class="analysis-row">
                <span class="analysis-label">Date:</span>
                <span class="analysis-value">${formatDate(analysis.date)}</span>
            </div>
            <div class="analysis-row">
                <span class="analysis-label">Department:</span>
                <span class="analysis-value">${analysis.department}</span>
            </div>
            <div class="analysis-row">
                <span class="analysis-label">Type:</span>
                <span class="analysis-value">${analysis.type}</span>
            </div>
            <div class="analysis-row">
                <span class="analysis-label">Description:</span>
                <span class="analysis-value">${analysis.description}</span>
            </div>
        </div>
        <div class="result-actions">
            <button class="btn btn-primary" onclick="copyFilename('${standardizedFilename}')">
                Copy Filename
            </button>
            <button class="btn btn-secondary" onclick="downloadRenamedFile('${file.name}', '${standardizedFilename}')">
                Download Renamed
            </button>
        </div>
    `;

    resultsList.appendChild(resultItem);
}

function displayError(file, errorMessage) {
    const resultsList = document.getElementById('resultsList');

    const resultItem = document.createElement('div');
    resultItem.className = 'result-item';
    resultItem.style.borderLeft = '4px solid #f56565';

    resultItem.innerHTML = `
        <div class="result-original">
            <strong>Original:</strong> ${file.name}
        </div>
        <div style="color: #c53030; padding: 10px;">
            <strong>Error:</strong> ${errorMessage}
        </div>
    `;

    resultsList.appendChild(resultItem);
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
}

function copyFilename(filename) {
    navigator.clipboard.writeText(filename).then(() => {
        showNotification('Filename copied to clipboard!');
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'copy-notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 2000);
}

function downloadRenamedFile(originalName, newName) {
    // This function would handle downloading the file with the new name
    // In a real implementation, you would need to handle the actual file download
    showNotification('Download functionality would rename and download the file');
}
