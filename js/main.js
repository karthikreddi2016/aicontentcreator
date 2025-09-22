// Main.js - Frontend integration for AI Content Creator

document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const contentTypeSelect = document.getElementById('contentType');
    const topicInput = document.getElementById('topicInput');
    const keywordsInput = document.getElementById('keywordsInput');
    const toneSelect = document.getElementById('toneSelect');
    const wordCountRange = document.getElementById('wordCountRange');
    const wordCountValue = document.getElementById('wordCountValue');
    const contentEditor = document.getElementById('contentEditor');
    const generateBtn = document.getElementById('generateBtn');
    const saveBtn = document.getElementById('saveBtn');
    const generateKeywordsBtn = document.getElementById('generateKeywordsBtn');
    const generationSteps = document.getElementById('generationSteps');
    
    // Export elements
    const exportBtn = document.getElementById('exportBtn');
    const exportMenu = document.getElementById('exportMenu');
    const exportMarkdown = document.getElementById('exportMarkdown');
    const exportHTML = document.getElementById('exportHTML');
    const exportPDF = document.getElementById('exportPDF');
    const copyClipboard = document.getElementById('copyClipboard');
    
    // Step indicators
    const keywordStep = document.getElementById('keywordStep');
    const outlineStep = document.getElementById('outlineStep');
    const draftStep = document.getElementById('draftStep');
    const seoStep = document.getElementById('seoStep');
    
    // Loaders
    const keywordLoader = document.getElementById('keywordLoader');
    const outlineLoader = document.getElementById('outlineLoader');
    const draftLoader = document.getElementById('draftLoader');
    const seoLoader = document.getElementById('seoLoader');
    
    // Current content state
    let currentContent = {
        id: null,
        keywords: [],
        outline: null,
        draft: null,
        seo: null
    };
    
    // Update word count display
    wordCountRange.addEventListener('input', () => {
        wordCountValue.textContent = wordCountRange.value;
    });
    
    // Generate keywords
    generateKeywordsBtn.addEventListener('click', async () => {
        const topic = topicInput.value.trim();
        if (!topic) {
            alert('Please enter a topic first');
            return;
        }
        
        try {
            showGenerationSteps();
            setStepActive('keyword');
            
            // Generate keywords using Gemini API
            const keywords = await generateKeywords(topic);
            currentContent.keywords = keywords;
            
            // Update keywords input
            keywordsInput.value = keywords.join(', ');
            
            setStepComplete('keyword');
        } catch (error) {
            console.error('Error generating keywords:', error);
            setStepError('keyword');
            alert('Failed to generate keywords. Please try again.');
        }
    });
    
    // Generate full content
    generateBtn.addEventListener('click', async () => {
        const topic = topicInput.value.trim();
        const contentType = contentTypeSelect.value;
        const tone = toneSelect.value;
        const wordCount = wordCountRange.value;
        const keywords = keywordsInput.value.split(',').map(k => k.trim()).filter(k => k);
        
        if (!topic) {
            alert('Please enter a topic first');
            return;
        }
        
        try {
            showGenerationSteps();
            
            // Step 1: Keywords (if not already generated)
            if (!currentContent.keywords.length && keywords.length) {
                setStepActive('keyword');
                currentContent.keywords = keywords;
                setStepComplete('keyword');
            } else if (!currentContent.keywords.length) {
                setStepActive('keyword');
                const generatedKeywords = await generateKeywords(topic);
                currentContent.keywords = generatedKeywords;
                keywordsInput.value = generatedKeywords.join(', ');
                setStepComplete('keyword');
            } else {
                setStepComplete('keyword');
            }
            
            // Step 2: Outline
            setStepActive('outline');
            const outline = await generateOutline(topic, contentType, parseInt(wordCount), currentContent.keywords);
            currentContent.outline = outline;
            setStepComplete('outline');
            
            // Step 3: Draft
            setStepActive('draft');
            const draft = await generateDraft(topic, outline, tone, parseInt(wordCount), currentContent.keywords);
            currentContent.draft = draft;
            setStepComplete('draft');
            
            // Step 4: SEO
            setStepActive('seo');
            const seoData = await generateSEO(topic, draft, currentContent.keywords);
            currentContent.seo = seoData;
            setStepComplete('seo');
            
            // Display the content
            contentEditor.value = currentContent.draft;
            
            // Update SEO fields
            if (currentContent.seo) {
                document.getElementById('metaTitle').value = currentContent.seo.meta_title || '';
                document.getElementById('metaDescription').value = currentContent.seo.meta_description || '';
                document.getElementById('tldrSummary').value = currentContent.seo.tl_dr || '';
                document.getElementById('slugInput').value = currentContent.seo.slug || '';
                
                // Update suggested tags
                const tagContainer = document.getElementById('tagContainer');
                // Clear existing demo tags
                tagContainer.innerHTML = '';
                
                // Add suggested tags
                if (currentContent.seo.suggested_tags && currentContent.seo.suggested_tags.length) {
                    currentContent.seo.suggested_tags.forEach(tag => {
                        const tagSpan = document.createElement('span');
                        tagSpan.className = 'bg-gray-800 text-sm px-3 py-1 rounded-full flex items-center';
                        tagSpan.innerHTML = `<span>${tag}</span>`;
                        tagContainer.appendChild(tagSpan);
                    });
                }
                
                // Add the "Add tag" button back
                const addTagBtn = document.createElement('button');
                addTagBtn.id = 'addTagBtn';
                addTagBtn.className = 'text-purple-400 hover:text-purple-300 text-sm flex items-center';
                addTagBtn.innerHTML = '<i data-feather="plus" class="w-4 h-4 mr-1"></i>Add tag';
                tagContainer.appendChild(addTagBtn);
                
                // Update suggested internal links
                const linksContainer = document.getElementById('suggestedLinks');
                linksContainer.innerHTML = '';
                
                if (currentContent.seo.suggested_internal_links && currentContent.seo.suggested_internal_links.length) {
                    currentContent.seo.suggested_internal_links.forEach(link => {
                        const linkDiv = document.createElement('div');
                        linkDiv.className = 'bg-gray-800 p-2 rounded flex items-center';
                        linkDiv.innerHTML = `
                            <div class="flex-1">
                                <div class="font-medium">${link.title || 'Untitled'}</div>
                                <div class="text-sm text-gray-400">${link.url || '#'}</div>
                            </div>
                            <button class="text-purple-400 hover:text-purple-300">
                                <i data-feather="plus-circle" class="w-5 h-5"></i>
                            </button>
                        `;
                        linksContainer.appendChild(linkDiv);
                    });
                }
                
                // Re-initialize Feather icons for dynamically added elements
                if (window.feather) {
                    feather.replace();
                }
            }
            
        } catch (error) {
            console.error('Error generating content:', error);
            setStepError('draft');
            alert('An error occurred during content generation. Please try again.');
        }
    });
    
    // Save content (placeholder for future implementation)
    saveBtn.addEventListener('click', () => {
        if (!currentContent.draft) {
            alert('Please generate content first');
            return;
        }
        
        alert('Content saved successfully! (Note: This is a placeholder. Actual save functionality to be implemented)');
    });
    
    // Display markdown content
    function renderMarkdown() {
        if (currentContent.draft) {
            const renderedHTML = marked.parse(currentContent.draft);
            const previewTab = document.getElementById('previewTab');
            
            if (previewTab) {
                previewTab.innerHTML = renderedHTML;
            }
        }
    }
    
    // Tab switching for editor/preview
    const editorTab = document.getElementById('editorTab');
    const previewTab = document.getElementById('previewTab');
    const editorTabBtn = document.getElementById('editorTabBtn');
    const previewTabBtn = document.getElementById('previewTabBtn');
    
    if (editorTabBtn && previewTabBtn) {
        editorTabBtn.addEventListener('click', () => {
            editorTab.classList.remove('hidden');
            previewTab.classList.add('hidden');
            editorTabBtn.classList.add('bg-purple-900/50', 'text-purple-300');
            previewTabBtn.classList.remove('bg-purple-900/50', 'text-purple-300');
        });
        
        previewTabBtn.addEventListener('click', () => {
            editorTab.classList.add('hidden');
            previewTab.classList.remove('hidden');
            editorTabBtn.classList.remove('bg-purple-900/50', 'text-purple-300');
            previewTabBtn.classList.add('bg-purple-900/50', 'text-purple-300');
            renderMarkdown();
        });
    }
    
    // SEO features
    const metaTitle = document.getElementById('metaTitle');
    const metaTitleCount = document.getElementById('metaTitleCount');
    const metaDescription = document.getElementById('metaDescription');
    const metaDescCount = document.getElementById('metaDescCount');
    const seoScore = document.getElementById('seoScore');
    const keywordDensity = document.getElementById('keywordDensity');
    const keywordsList = document.getElementById('keywordsList');
    const serpTitle = document.getElementById('serpTitle');
    const serpUrl = document.getElementById('serpUrl');
    const serpDescription = document.getElementById('serpDescription');
    
    // Update SERP preview when meta title/description change
    if (metaTitle && metaTitleCount) {
        metaTitle.addEventListener('input', () => {
            const count = metaTitle.value.length;
            metaTitleCount.textContent = `${count}/60 characters`;
            
            if (count > 60) {
                metaTitleCount.classList.add('text-red-400');
            } else {
                metaTitleCount.classList.remove('text-red-400');
            }
            
            // Update SERP preview
            serpTitle.textContent = metaTitle.value || 'Your Page Title';
            updateSeoScore();
        });
    }
    
    if (metaDescription && metaDescCount) {
        metaDescription.addEventListener('input', () => {
            const count = metaDescription.value.length;
            metaDescCount.textContent = `${count}/160 characters`;
            
            if (count > 160) {
                metaDescCount.classList.add('text-red-400');
            } else {
                metaDescCount.classList.remove('text-red-400');
            }
            
            // Update SERP preview
            serpDescription.textContent = metaDescription.value || 'Your meta description will appear here. Make sure it\'s compelling and includes your target keywords.';
            updateSeoScore();
        });
    }
    
    // Update URL in SERP preview based on title
    function updateSerpUrl() {
        const title = metaTitle.value || 'your-page';
        const slug = title.toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .substring(0, 50);
        serpUrl.textContent = `https://example.com/${slug}`;
    }
    
    // Listen for title changes to update URL
    if (metaTitle) {
        metaTitle.addEventListener('change', updateSerpUrl);
    }
    
    // Analyze content for keyword density
    function analyzeKeywords() {
        if (!contentEditor.value || !keywordsInput.value) return;
        
        const content = contentEditor.value.toLowerCase();
        const contentWords = content.split(/\s+/).length;
        const keywords = keywordsInput.value.split(',').map(k => k.trim().toLowerCase());
        
        // Clear previous analysis
        keywordsList.innerHTML = '';
        
        // Analyze each keyword
        let totalOccurrences = 0;
        keywords.forEach(keyword => {
            if (!keyword) return;
            
            const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
            const matches = content.match(regex) || [];
            const occurrences = matches.length;
            totalOccurrences += occurrences;
            
            const density = contentWords > 0 ? (occurrences / contentWords * 100).toFixed(1) : 0;
            let status = 'text-yellow-400';
            let statusText = 'Low';
            
            if (density > 3) {
                status = 'text-red-400';
                statusText = 'Overused';
            } else if (density >= 0.5 && density <= 3) {
                status = 'text-green-400';
                statusText = 'Optimal';
            }
            
            const keywordItem = document.createElement('div');
            keywordItem.className = 'flex justify-between';
            keywordItem.innerHTML = `
                <span>${keyword} (${occurrences})</span>
                <span class="${status}">${statusText}</span>
            `;
            keywordsList.appendChild(keywordItem);
        });
        
        // Update overall keyword density
        const overallDensity = contentWords > 0 ? (totalOccurrences / contentWords * 100).toFixed(1) : 0;
        keywordDensity.textContent = `${overallDensity}%`;
        
        updateSeoScore();
    }
    
    // Calculate SEO score based on various factors
    function updateSeoScore() {
        let score = 0;
        const maxScore = 100;
        
        // Meta title length (optimal: 50-60 chars)
        const titleLength = metaTitle.value.length;
        if (titleLength >= 40 && titleLength <= 60) {
            score += 20;
        } else if (titleLength > 0) {
            score += 10;
        }
        
        // Meta description length (optimal: 150-160 chars)
        const descLength = metaDescription.value.length;
        if (descLength >= 140 && descLength <= 160) {
            score += 20;
        } else if (descLength > 0) {
            score += 10;
        }
        
        // Keyword presence in title and description
        const keywords = keywordsInput.value.split(',').map(k => k.trim().toLowerCase());
        if (keywords.length > 0 && keywords[0]) {
            const titleLower = metaTitle.value.toLowerCase();
            const descLower = metaDescription.value.toLowerCase();
            
            // Check if primary keyword is in title
            if (titleLower.includes(keywords[0])) {
                score += 15;
            }
            
            // Check if primary keyword is in description
            if (descLower.includes(keywords[0])) {
                score += 15;
            }
            
            // Check if primary keyword is in first 100 chars of content
            const contentStart = contentEditor.value.substring(0, 100).toLowerCase();
            if (contentStart.includes(keywords[0])) {
                score += 10;
            }
        }
        
        // Content length score
        const contentLength = contentEditor.value.length;
        if (contentLength > 1500) {
            score += 20;
        } else if (contentLength > 800) {
            score += 15;
        } else if (contentLength > 300) {
            score += 10;
        }
        
        // Update score display
        seoScore.textContent = Math.min(score, maxScore);
        
        // Update score color
        if (score >= 80) {
            seoScore.className = 'bg-green-500 text-white rounded-full h-8 w-8 flex items-center justify-center text-sm font-bold';
        } else if (score >= 60) {
            seoScore.className = 'bg-yellow-500 text-white rounded-full h-8 w-8 flex items-center justify-center text-sm font-bold';
        } else {
            seoScore.className = 'bg-red-500 text-white rounded-full h-8 w-8 flex items-center justify-center text-sm font-bold';
        }
    }
    
    // Analyze keywords when content changes
    contentEditor.addEventListener('input', debounce(analyzeKeywords, 1000));
    keywordsInput.addEventListener('change', analyzeKeywords);
    
    // Debounce function to limit how often a function is called
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Export functionality
    // Toggle export menu
    exportBtn.addEventListener('click', () => {
        exportMenu.classList.toggle('hidden');
    });

    // Close export menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!exportBtn.contains(e.target) && !exportMenu.contains(e.target)) {
            exportMenu.classList.add('hidden');
        }
    });

    // Export as Markdown
    exportMarkdown.addEventListener('click', () => {
        if (!contentEditor.value) {
            alert('No content to export');
            return;
        }
        downloadFile(contentEditor.value, 'content.md', 'text/markdown');
        exportMenu.classList.add('hidden');
    });

    // Export as HTML
    exportHTML.addEventListener('click', () => {
        if (!contentEditor.value) {
            alert('No content to export');
            return;
        }
        const htmlContent = marked.parse(contentEditor.value);
        downloadFile(htmlContent, 'content.html', 'text/html');
        exportMenu.classList.add('hidden');
    });

    // Export as PDF
    exportPDF.addEventListener('click', () => {
        alert('PDF export will be implemented with a PDF library');
        exportMenu.classList.add('hidden');
    });

    // Copy to clipboard
    copyClipboard.addEventListener('click', () => {
        if (!contentEditor.value) {
            alert('No content to copy');
            return;
        }
        navigator.clipboard.writeText(contentEditor.value)
            .then(() => {
                // Show success message
                const originalText = copyClipboard.innerHTML;
                copyClipboard.innerHTML = '<i data-feather="check" class="w-4 h-4 mr-2"></i> Copied!';
                feather.replace();
                
                setTimeout(() => {
                    copyClipboard.innerHTML = originalText;
                    feather.replace();
                }, 2000);
            })
            .catch(err => {
                console.error('Failed to copy: ', err);
                alert('Failed to copy to clipboard');
            });
        exportMenu.classList.add('hidden');
    });

    // Helper function to download files
    function downloadFile(content, filename, contentType) {
        const a = document.createElement('a');
        const file = new Blob([content], {type: contentType});
        a.href = URL.createObjectURL(file);
        a.download = filename;
        a.click();
        URL.revokeObjectURL(a.href);
    }

    // Helper functions
    function showGenerationSteps() {
        generationSteps.classList.remove('hidden');
    }
    
    function setStepActive(step) {
        const stepElement = document.getElementById(`${step}Step`);
        const loaderElement = document.getElementById(`${step}Loader`);
        
        stepElement.classList.remove('bg-green-500', 'bg-red-500');
        stepElement.classList.add('bg-blue-500');
        loaderElement.classList.remove('hidden');
    }
    
    function setStepComplete(step) {
        const stepElement = document.getElementById(`${step}Step`);
        const loaderElement = document.getElementById(`${step}Loader`);
        
        stepElement.classList.remove('bg-blue-500', 'bg-red-500');
        stepElement.classList.add('bg-green-500');
        loaderElement.classList.add('hidden');
    }
    
    function setStepError(step) {
        const stepElement = document.getElementById(`${step}Step`);
        const loaderElement = document.getElementById(`${step}Loader`);
        
        stepElement.classList.remove('bg-blue-500', 'bg-green-500');
        stepElement.classList.add('bg-red-500');
        loaderElement.classList.add('hidden');
    }

    // Gemini API Integration Functions
    async function generateKeywords(topic) {
        const prompt = `Generate 5-7 relevant SEO keywords for content about "${topic}". Return only a comma-separated list without numbers or bullet points.`;
        
        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prompt: prompt,
                    model: 'gemini-pro'
                }),
            });
            
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            // Parse the response to extract keywords
            const keywords = data.content.split(',').map(k => k.trim()).filter(k => k);
            return keywords.slice(0, 7); // Return max 7 keywords
        } catch (error) {
            console.error('Error generating keywords:', error);
            // Return some fallback keywords
            return [topic, 'guide', 'tips', 'best practices', 'how to'];
        }
    }

    async function generateOutline(topic, contentType, wordCount, keywords) {
        const prompt = `Create a detailed outline for a ${contentType} about "${topic}" with approximately ${wordCount} words. 
        Focus on these keywords: ${keywords.join(', ')}.
        Return the outline in markdown format with clear sections and sub-sections.`;
        
        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prompt: prompt,
                    model: 'gemini-pro'
                }),
            });
            
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            return data.content;
        } catch (error) {
            console.error('Error generating outline:', error);
            throw new Error('Failed to generate outline');
        }
    }

    async function generateDraft(topic, outline, tone, wordCount, keywords) {
        const prompt = `Write a ${tone} ${wordCount}-word article based on this outline: ${outline}
        Focus on these keywords: ${keywords.join(', ')}.
        Write in a ${tone} tone and ensure the content is engaging and informative.`;
        
        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prompt: prompt,
                    model: 'gemini-pro'
                }),
            });
            
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            return data.content;
        } catch (error) {
            console.error('Error generating draft:', error);
            throw new Error('Failed to generate content draft');
        }
    }

    async function generateSEO(topic, content, keywords) {
        const prompt = `Generate SEO metadata for this content about "${topic}":
        Content: ${content.substring(0, 1000)}...
        
        Provide:
        1. A compelling meta title (50-60 chars)
        2. A engaging meta description (150-160 chars)
        3. A URL slug
        4. A brief TL;DR summary
        5. 5-7 relevant tags
        6. 3-5 suggested internal links with titles
        
        Return as JSON format with these keys: meta_title, meta_description, slug, tl_dr, suggested_tags, suggested_internal_links.`;
        
        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prompt: prompt,
                    model: 'gemini-pro'
                }),
            });
            
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            // Try to parse the JSON response
            try {
                return JSON.parse(data.content);
            } catch (e) {
                console.error('Failed to parse SEO JSON:', e);
                // Return fallback SEO data
                return {
                    meta_title: `${topic} - Complete Guide`,
                    meta_description: `Learn everything about ${topic} with our comprehensive guide. Discover best practices and tips.`,
                    slug: topic.toLowerCase().replace(/\s+/g, '-'),
                    tl_dr: `This article provides a comprehensive overview of ${topic}, covering key concepts and practical applications.`,
                    suggested_tags: [topic, ...keywords.slice(0, 4)],
                    suggested_internal_links: []
                };
            }
        } catch (error) {
            console.error('Error generating SEO:', error);
            // Return fallback SEO data
            return {
                meta_title: `${topic} - Complete Guide`,
                meta_description: `Learn everything about ${topic} with our comprehensive guide. Discover best practices and tips.`,
                slug: topic.toLowerCase().replace(/\s+/g, '-'),
                tl_dr: `This article provides a comprehensive overview of ${topic}, covering key concepts and practical applications.`,
                suggested_tags: [topic, ...keywords.slice(0, 4)],
                suggested_internal_links: []
            };
        }
    }
});