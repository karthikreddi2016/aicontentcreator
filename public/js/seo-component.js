/**
 * SEO Component
 * Provides UI components for displaying SEO analysis results
 */

class SEOComponent {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`Container with ID "${containerId}" not found`);
            return;
        }
        
        this.keywords = [];
        this.content = {
            title: '',
            metaDescription: '',
            draft: ''
        };
        
        this.init();
    }
    
    /**
     * Initialize the SEO component
     */
    init() {
        this.render();
        this.attachEventListeners();
    }
    
    /**
     * Set content for analysis
     * @param {Object} content - Content object with title, metaDescription, and draft
     */
    setContent(content) {
        this.content = {
            title: content.title || '',
            metaDescription: content.metaDescription || '',
            draft: content.draft || ''
        };
        
        this.updateAnalysis();
    }
    
    /**
     * Set keywords for analysis
     * @param {Array} keywords - Array of keywords
     */
    setKeywords(keywords) {
        this.keywords = Array.isArray(keywords) ? keywords : [];
        this.updateAnalysis();
    }
    
    /**
     * Update SEO analysis based on current content and keywords
     */
    updateAnalysis() {
        if (!this.content.draft || this.keywords.length === 0) {
            return;
        }
        
        this.results = SEO.analyzeContent(this.content, this.keywords);
        this.updateUI();
    }
    
    /**
     * Update UI with analysis results
     */
    updateUI() {
        if (!this.results) return;
        
        // Update score
        this.updateScoreDisplay();
        
        // Update metrics
        this.updateMetrics();
        
        // Update SERP preview
        this.updateSERPPreview();
        
        // Update suggestions
        this.updateSuggestions();
        
        // Update keyword analysis
        this.updateKeywordAnalysis();
    }
    
    /**
     * Render the initial SEO component structure
     */
    render() {
        this.container.innerHTML = `
            <div class="seo-tabs">
                <div class="seo-tab active" data-tab="overview">Overview</div>
                <div class="seo-tab" data-tab="keywords">Keywords</div>
                <div class="seo-tab" data-tab="serp">SERP Preview</div>
            </div>
            
            <div class="seo-tab-content active" data-tab-content="overview">
                <div class="seo-score-container">
                    <div class="seo-score-circle">
                        <span class="seo-score-value">0</span>
                    </div>
                    <div>
                        <h3 class="text-lg font-semibold">SEO Score</h3>
                        <p class="seo-score-label">Add keywords to analyze content</p>
                    </div>
                </div>
                
                <div class="seo-metrics"></div>
                
                <div class="seo-suggestions">
                    <h3 class="text-lg font-semibold mb-3">Suggestions</h3>
                    <div class="seo-suggestions-list"></div>
                </div>
            </div>
            
            <div class="seo-tab-content" data-tab-content="keywords">
                <div class="keyword-analysis">
                    <h3 class="text-lg font-semibold mb-3">Keyword Analysis</h3>
                    <div class="keyword-input-container mb-4">
                        <div class="flex">
                            <input type="text" id="keyword-input" class="flex-1 border rounded-l px-3 py-2 dark:bg-gray-800 dark:border-gray-600" placeholder="Add keyword...">
                            <button id="add-keyword-btn" class="bg-blue-500 text-white px-4 py-2 rounded-r hover:bg-blue-600">Add</button>
                        </div>
                        <div class="keyword-chips mt-2 flex flex-wrap gap-2"></div>
                    </div>
                    <div class="keyword-table-container">
                        <table class="keyword-table">
                            <thead>
                                <tr>
                                    <th>Keyword</th>
                                    <th>Occurrences</th>
                                    <th>Density</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody class="keyword-table-body"></tbody>
                        </table>
                    </div>
                </div>
            </div>
            
            <div class="seo-tab-content" data-tab-content="serp">
                <h3 class="text-lg font-semibold mb-3">SERP Preview</h3>
                <div class="serp-preview">
                    <div class="serp-preview-title">Your page title will appear here</div>
                    <div class="serp-preview-url">example.com</div>
                    <div class="serp-preview-description">Your meta description will appear here. Make sure it's compelling and includes your target keywords.</div>
                </div>
                
                <div class="mt-4">
                    <h4 class="text-md font-semibold mb-2">Title</h4>
                    <input type="text" id="serp-title-input" class="w-full border rounded px-3 py-2 mb-3 dark:bg-gray-800 dark:border-gray-600" placeholder="Enter page title">
                    
                    <h4 class="text-md font-semibold mb-2">Meta Description</h4>
                    <textarea id="serp-description-input" class="w-full border rounded px-3 py-2 h-24 dark:bg-gray-800 dark:border-gray-600" placeholder="Enter meta description"></textarea>
                    
                    <div class="flex justify-end mt-3">
                        <button id="update-serp-btn" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Update Preview</button>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * Attach event listeners to interactive elements
     */
    attachEventListeners() {
        // Tab switching
        const tabs = this.container.querySelectorAll('.seo-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });
        
        // Add keyword button
        const addKeywordBtn = this.container.querySelector('#add-keyword-btn');
        const keywordInput = this.container.querySelector('#keyword-input');
        
        if (addKeywordBtn && keywordInput) {
            addKeywordBtn.addEventListener('click', () => {
                this.addKeyword(keywordInput.value);
                keywordInput.value = '';
            });
            
            keywordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addKeyword(keywordInput.value);
                    keywordInput.value = '';
                }
            });
        }
        
        // Update SERP preview button
        const updateSerpBtn = this.container.querySelector('#update-serp-btn');
        if (updateSerpBtn) {
            updateSerpBtn.addEventListener('click', () => {
                const title = this.container.querySelector('#serp-title-input').value;
                const description = this.container.querySelector('#serp-description-input').value;
                
                this.content.title = title;
                this.content.metaDescription = description;
                
                this.updateAnalysis();
            });
        }
    }
    
    /**
     * Switch between tabs
     * @param {string} tabId - ID of the tab to switch to
     */
    switchTab(tabId) {
        // Update tab buttons
        const tabs = this.container.querySelectorAll('.seo-tab');
        tabs.forEach(tab => {
            if (tab.getAttribute('data-tab') === tabId) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });
        
        // Update tab content
        const tabContents = this.container.querySelectorAll('.seo-tab-content');
        tabContents.forEach(content => {
            if (content.getAttribute('data-tab-content') === tabId) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });
    }
    
    /**
     * Add a keyword for analysis
     * @param {string} keyword - Keyword to add
     */
    addKeyword(keyword) {
        keyword = keyword.trim();
        if (!keyword || this.keywords.includes(keyword)) {
            return;
        }
        
        this.keywords.push(keyword);
        this.updateKeywordChips();
        this.updateAnalysis();
    }
    
    /**
     * Remove a keyword from analysis
     * @param {string} keyword - Keyword to remove
     */
    removeKeyword(keyword) {
        const index = this.keywords.indexOf(keyword);
        if (index !== -1) {
            this.keywords.splice(index, 1);
            this.updateKeywordChips();
            this.updateAnalysis();
        }
    }
    
    /**
     * Update keyword chips display
     */
    updateKeywordChips() {
        const chipsContainer = this.container.querySelector('.keyword-chips');
        if (!chipsContainer) return;
        
        chipsContainer.innerHTML = '';
        
        this.keywords.forEach(keyword => {
            const chip = document.createElement('div');
            chip.className = 'bg-gray-200 dark:bg-gray-700 rounded-full px-3 py-1 flex items-center';
            chip.innerHTML = `
                <span class="mr-1">${keyword}</span>
                <button class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none" data-keyword="${keyword}">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-x"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            `;
            
            const removeBtn = chip.querySelector('button');
            removeBtn.addEventListener('click', () => {
                this.removeKeyword(keyword);
            });
            
            chipsContainer.appendChild(chip);
        });
    }
    
    /**
     * Update the SEO score display
     */
    updateScoreDisplay() {
        const scoreValue = this.container.querySelector('.seo-score-value');
        const scoreCircle = this.container.querySelector('.seo-score-circle');
        const scoreLabel = this.container.querySelector('.seo-score-label');
        
        if (!scoreValue || !scoreCircle || !scoreLabel) return;
        
        const score = this.results.overallScore;
        
        // Update score value
        scoreValue.textContent = score;
        
        // Update score circle color and percentage
        let scoreColor;
        if (score >= 80) {
            scoreColor = '#22c55e'; // Green
            scoreLabel.textContent = 'Excellent';
        } else if (score >= 60) {
            scoreColor = '#eab308'; // Yellow
            scoreLabel.textContent = 'Good';
        } else {
            scoreColor = '#ef4444'; // Red
            scoreLabel.textContent = 'Needs Improvement';
        }
        
        scoreCircle.style.setProperty('--score-color', scoreColor);
        scoreCircle.style.setProperty('--score-percent', `${score}%`);
    }
    
    /**
     * Update metrics display
     */
    updateMetrics() {
        const metricsContainer = this.container.querySelector('.seo-metrics');
        if (!metricsContainer) return;
        
        metricsContainer.innerHTML = `
            <div class="seo-metric-card">
                <div class="seo-metric-title">Readability</div>
                <div class="seo-metric-value" style="--metric-color: ${this.getMetricColor(this.results.readabilityScore)}">
                    <i data-feather="book-open" class="seo-metric-icon"></i>
                    ${this.results.readabilityScore}/100
                </div>
            </div>
            
            <div class="seo-metric-card">
                <div class="seo-metric-title">Title Optimization</div>
                <div class="seo-metric-value" style="--metric-color: ${this.getMetricColor(this.results.titleScore)}">
                    <i data-feather="type" class="seo-metric-icon"></i>
                    ${this.results.titleScore}/100
                </div>
            </div>
            
            <div class="seo-metric-card">
                <div class="seo-metric-title">Meta Description</div>
                <div class="seo-metric-value" style="--metric-color: ${this.getMetricColor(this.results.metaDescriptionScore)}">
                    <i data-feather="align-left" class="seo-metric-icon"></i>
                    ${this.results.metaDescriptionScore}/100
                </div>
            </div>
            
            <div class="seo-metric-card">
                <div class="seo-metric-title">Keyword Spread</div>
                <div class="seo-metric-value" style="--metric-color: ${this.getMetricColor(this.results.keywordSpreadScore)}">
                    <i data-feather="layout" class="seo-metric-icon"></i>
                    ${this.results.keywordSpreadScore}/100
                </div>
            </div>
        `;
        
        // Initialize Feather icons
        if (window.feather) {
            feather.replace();
        }
    }
    
    /**
     * Update SERP preview
     */
    updateSERPPreview() {
        const titlePreview = this.container.querySelector('.serp-preview-title');
        const urlPreview = this.container.querySelector('.serp-preview-url');
        const descriptionPreview = this.container.querySelector('.serp-preview-description');
        
        const titleInput = this.container.querySelector('#serp-title-input');
        const descriptionInput = this.container.querySelector('#serp-description-input');
        
        if (!titlePreview || !urlPreview || !descriptionPreview) return;
        
        // Update SERP preview
        const serpData = SEO.generateSERPPreview(
            this.content.title,
            this.content.metaDescription,
            window.location.hostname || 'example.com'
        );
        
        titlePreview.textContent = serpData.titleTruncated || 'Your page title will appear here';
        descriptionPreview.textContent = serpData.metaDescriptionTruncated || 'Your meta description will appear here. Make sure it\'s compelling and includes your target keywords.';
        
        // Update input fields if they exist
        if (titleInput) {
            titleInput.value = this.content.title;
        }
        
        if (descriptionInput) {
            descriptionInput.value = this.content.metaDescription;
        }
    }
    
    /**
     * Update suggestions list
     */
    updateSuggestions() {
        const suggestionsContainer = this.container.querySelector('.seo-suggestions-list');
        if (!suggestionsContainer) return;
        
        if (!this.results.suggestions || this.results.suggestions.length === 0) {
            suggestionsContainer.innerHTML = '<p class="text-gray-500">No suggestions available.</p>';
            return;
        }
        
        suggestionsContainer.innerHTML = '';
        
        this.results.suggestions.forEach(suggestion => {
            const suggestionEl = document.createElement('div');
            suggestionEl.className = 'seo-suggestion-item';
            suggestionEl.innerHTML = `
                <i data-feather="alert-circle" class="seo-suggestion-icon"></i>
                <div class="seo-suggestion-text">${suggestion}</div>
            `;
            
            suggestionsContainer.appendChild(suggestionEl);
        });
        
        // Initialize Feather icons
        if (window.feather) {
            feather.replace();
        }
    }
    
    /**
     * Update keyword analysis table
     */
    updateKeywordAnalysis() {
        const tableBody = this.container.querySelector('.keyword-table-body');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        if (!this.results.keywordDensity || Object.keys(this.results.keywordDensity).length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="4" class="text-center text-gray-500">No keyword data available.</td>';
            tableBody.appendChild(row);
            return;
        }
        
        for (const [keyword, data] of Object.entries(this.results.keywordDensity)) {
            const row = document.createElement('tr');
            
            let statusClass = 'keyword-status-optimal';
            let statusText = 'Optimal';
            
            if (data.optimal === 'low') {
                statusClass = 'keyword-status-low';
                statusText = 'Too Low';
            } else if (data.optimal === 'high') {
                statusClass = 'keyword-status-high';
                statusText = 'Too High';
            }
            
            row.innerHTML = `
                <td>${keyword}</td>
                <td>${data.count}</td>
                <td>${data.density}%</td>
                <td><span class="keyword-status ${statusClass}">${statusText}</span></td>
            `;
            
            tableBody.appendChild(row);
        }
    }
    
    /**
     * Get color based on metric score
     * @param {number} score - Metric score
     * @returns {string} Color code
     */
    getMetricColor(score) {
        if (score >= 80) {
            return '#22c55e'; // Green
        } else if (score >= 60) {
            return '#eab308'; // Yellow
        } else {
            return '#ef4444'; // Red
        }
    }
    
    /**
     * Highlight keywords in content
     * @param {string} elementId - ID of element containing content
     */
    highlightKeywordsInElement(elementId) {
        const element = document.getElementById(elementId);
        if (!element || !this.keywords.length) return;
        
        const content = element.innerHTML;
        element.innerHTML = SEO.highlightKeywords(content, this.keywords);
    }
}

// Export the SEOComponent class
window.SEOComponent = SEOComponent;