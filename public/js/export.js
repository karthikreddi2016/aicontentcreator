/**
 * Export utilities for ContentGenAI
 * Provides functions to export content in different formats
 * @module exportUtils
 */

/**
 * Copy content to clipboard with fallback for browsers without Clipboard API
 * @param {string} text - The text to copy to clipboard
 * @returns {Promise<boolean>} - Resolves to true if successful
 */
function copyToClipboard(text) {
    return new Promise((resolve, reject) => {
        try {
            navigator.clipboard.writeText(text)
                .then(() => {
                    showExportSuccess('Copied to clipboard!');
                    resolve(true);
                })
                .catch(err => {
                    console.error('Clipboard write failed:', err);
                    reject(err);
                });
        } catch (err) {
            console.error('Clipboard API not available:', err);
            
            // Fallback method
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            
            try {
                const successful = document.execCommand('copy');
                document.body.removeChild(textarea);
                if (successful) {
                    showExportSuccess('Copied to clipboard!');
                    resolve(true);
                } else {
                    showExportError('Failed to copy to clipboard');
                    reject(new Error('Unable to copy to clipboard'));
                }
            } catch (err) {
                document.body.removeChild(textarea);
                showExportError('Failed to copy to clipboard');
                reject(err);
            }
        }
    });
}

/**
 * Export content as Markdown file
 * @param {string} content - Markdown content to export
 * @param {string} filename - Name of the file to download
 */
function exportAsMarkdown(content, filename = 'content.md') {
    const blob = new Blob([content], { type: 'text/markdown' });
    downloadBlob(blob, filename);
    showExportSuccess(`Exported as ${filename}`);
}

/**
 * Export content as HTML file
 * @param {string} markdownContent - Markdown content to convert to HTML
 * @param {string} filename - Name of the file to download
 */
function exportAsHTML(markdownContent, filename = 'content.html') {
    // Convert markdown to HTML using marked library
    const htmlContent = marked.parse(markdownContent);
    
    // Create a complete HTML document
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${filename}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        h1, h2, h3, h4, h5, h6 {
            margin-top: 1.5em;
            margin-bottom: 0.5em;
        }
        p {
            margin-bottom: 1em;
        }
        a {
            color: #0366d6;
            text-decoration: none;
        }
        a:hover {
            text-decoration: underline;
        }
        code {
            background-color: #f6f8fa;
            padding: 0.2em 0.4em;
            border-radius: 3px;
            font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
        }
        pre {
            background-color: #f6f8fa;
            padding: 16px;
            border-radius: 6px;
            overflow: auto;
        }
        pre code {
            background-color: transparent;
            padding: 0;
        }
        img {
            max-width: 100%;
        }
        blockquote {
            border-left: 4px solid #ddd;
            padding-left: 16px;
            margin-left: 0;
            color: #555;
        }
    </style>
</head>
<body>
    ${htmlContent}
</body>
</html>`;

    const blob = new Blob([fullHtml], { type: 'text/html' });
    downloadBlob(blob, filename);
    showExportSuccess(`Exported as ${filename}`);
}

/**
 * Export content as PDF
 * @param {string} markdownContent - Markdown content to convert to PDF
 * @param {string} filename - Name of the file to download
 */
function exportAsPDF(markdownContent, filename = 'content.pdf') {
    // First convert markdown to HTML
    const htmlContent = marked.parse(markdownContent);
    
    // Create a temporary div to hold the HTML content
    const tempDiv = document.createElement('div');
    tempDiv.className = 'pdf-export-container';
    tempDiv.innerHTML = htmlContent;
    tempDiv.style.display = 'none';
    document.body.appendChild(tempDiv);
    
    // Configure PDF options
    const options = {
        margin: [15, 15],
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    
    // Generate PDF
    html2pdf().from(tempDiv).set(options).save()
        .then(() => {
            // Remove the temporary div
            document.body.removeChild(tempDiv);
            showExportSuccess(`Exported as ${filename}`);
        })
        .catch(err => {
            document.body.removeChild(tempDiv);
            console.error('PDF generation failed:', err);
            showExportError('Failed to generate PDF');
        });
}

/**
 * Export content as Word document (DOCX)
 * @param {string} markdownContent - Markdown content to convert to DOCX
 * @param {string} filename - Name of the file to download
 */
function exportAsWord(markdownContent, filename = 'content.docx') {
    // Convert markdown to HTML
    const htmlContent = marked.parse(markdownContent);
    
    // Create a Blob with the HTML content
    const blob = new Blob([`
        <html xmlns:o='urn:schemas-microsoft-com:office:office' 
              xmlns:w='urn:schemas-microsoft-com:office:word' 
              xmlns='http://www.w3.org/TR/REC-html40'>
        <head>
            <meta charset="utf-8">
            <title>${filename}</title>
        </head>
        <body>
            ${htmlContent}
        </body>
        </html>
    `], { type: 'application/msword' });
    
    // Download the file
    downloadBlob(blob, filename);
    showExportSuccess(`Exported as ${filename}`);
}

/**
 * Helper function to download a Blob as a file
 * @param {Blob} blob - The Blob to download
 * @param {string} filename - Name of the file to download
 */
function downloadBlob(blob, filename) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    setTimeout(() => {
        URL.revokeObjectURL(link.href);
        document.body.removeChild(link);
    }, 100);
}

/**
 * Show success notification for export operations
 * @param {string} message - Success message to display
 */
function showExportSuccess(message) {
    const notification = document.createElement('div');
    notification.className = 'export-notification success';
    notification.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2000);
    }, 10);
}

/**
 * Show error notification for export operations
 * @param {string} message - Error message to display
 */
function showExportError(message) {
    const notification = document.createElement('div');
    notification.className = 'export-notification error';
    notification.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }, 10);
}

// Export the functions
window.ExportManager = {
    copyToClipboard,
    exportAsMarkdown,
    exportAsHTML,
    exportAsPDF,
    exportAsWord
};