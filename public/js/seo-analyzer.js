/**
 * SEO Analyzer for ContentGenAI
 * Provides tools for analyzing content for SEO optimization
 */

class SEOAnalyzer {
    constructor() {
        this.scores = {
            titleLength: 0,
            metaDescriptionLength: 0,
            keywordDensity: 0,
            headingStructure: 0,
            contentLength: 0,
            readability: 0,
            internalLinks: 0,
            imageAlt: 0
        };
        this.maxScore = 100;
        this.results = {};
    }

    /**
     * Analyze content for SEO optimization
     * @param {Object} content - Content to analyze
     * @param {string} content.title - Title of the content
     * @param {string} content.metaDescription - Meta description
     * @param {string} content.markdown - Markdown content
     * @param {Array} content.keywords - Target keywords
     * @returns {Object} - Analysis results
     */
    analyze(content) {
        if (!content) return { score: 0, details: {} };

        // Reset scores
        Object.keys(this.scores).forEach(key => this.scores[key] = 0);
        
        // Analyze different aspects
        this.analyzeTitleLength(content.title);
        this.analyzeMetaDescription(content.metaDescription);
        this.analyzeKeywordDensity(content.markdown, content.keywords);
        this.analyzeHeadingStructure(content.markdown);
        this.analyzeContentLength(content.markdown);
        this.analyzeReadability(content.markdown);
        
        // Calculate overall score
        const totalScore = this.calculateTotalScore();
        
        return {
            score: totalScore,
            details: this.results
        };
    }

    /**
     * Analyze title length
     * @param {string} title - Title to analyze
     */
    analyzeTitleLength(title) {
        if (!title) {
            this.results.titleLength = {
                score: 0,
                message: 'Title is missing',
                status: 'error'
            };
            return;
        }

        const length = title.length;
        let score = 0;
        let message = '';
        let status = 'error';

        if (length < 30) {
            score = 5;
            message = 'Title is too short (under 30 characters)';
            status = 'warning';
        } else if (length > 60) {
            score = 5;
            message = 'Title is too long (over 60 characters)';
            status = 'warning';
        } else {
            score = 10;
            message = 'Title length is optimal (30-60 characters)';
            status = 'success';
        }

        this.scores.titleLength = score;
        this.results.titleLength = {
            score,
            message,
            status,
            value: length
        };
    }

    /**
     * Analyze meta description length
     * @param {string} metaDescription - Meta description to analyze
     */
    analyzeMetaDescription(metaDescription) {
        if (!metaDescription) {
            this.results.metaDescriptionLength = {
                score: 0,
                message: 'Meta description is missing',
                status: 'error'
            };
            return;
        }

        const length = metaDescription.length;
        let score = 0;
        let message = '';
        let status = 'error';

        if (length < 120) {
            score = 5;
            message = 'Meta description is too short (under 120 characters)';
            status = 'warning';
        } else if (length > 160) {
            score = 5;
            message = 'Meta description is too long (over 160 characters)';
            status = 'warning';
        } else {
            score = 10;
            message = 'Meta description length is optimal (120-160 characters)';
            status = 'success';
        }

        this.scores.metaDescriptionLength = score;
        this.results.metaDescriptionLength = {
            score,
            message,
            status,
            value: length
        };
    }

    /**
     * Analyze keyword density
     * @param {string} content - Content to analyze
     * @param {Array} keywords - Target keywords
     */
    analyzeKeywordDensity(content, keywords) {
        if (!content || !keywords || keywords.length === 0) {
            this.results.keywordDensity = {
                score: 0,
                message: 'No content or keywords provided',
                status: 'error',
                details: {}
            };
            return;
        }

        const words = content.toLowerCase().split(/\s+/);
        const totalWords = words.length;
        const keywordCounts = {};
        let totalScore = 0;

        keywords.forEach(keyword => {
            const keywordLower = keyword.toLowerCase();
            const keywordRegex = new RegExp(keywordLower, 'gi');
            const count = (content.match(keywordRegex) || []).length;
            const density = (count / totalWords) * 100;
            
            let keywordScore = 0;
            let status = 'error';
            let message = '';

            if (density === 0) {
                keywordScore = 0;
                message = `Keyword "${keyword}" not found in content`;
                status = 'error';
            } else if (density < 0.5) {
                keywordScore = 5;
                message = `Keyword "${keyword}" density is too low (${density.toFixed(2)}%)`;
                status = 'warning';
            } else if (density > 3) {
                keywordScore = 5;
                message = `Keyword "${keyword}" density is too high (${density.toFixed(2)}%)`;
                status = 'warning';
            } else {
                keywordScore = 10;
                message = `Keyword "${keyword}" density is optimal (${density.toFixed(2)}%)`;
                status = 'success';
            }

            keywordCounts[keyword] = {
                count,
                density: density.toFixed(2),
                score: keywordScore,
                message,
                status
            };

            totalScore += keywordScore;
        });

        // Average score for all keywords
        const averageScore = Math.round(totalScore / keywords.length);
        
        this.scores.keywordDensity = averageScore;
        this.results.keywordDensity = {
            score: averageScore,
            message: `Average keyword density score: ${averageScore}/10`,
            status: averageScore >= 7 ? 'success' : (averageScore >= 5 ? 'warning' : 'error'),
            details: keywordCounts
        };
    }

    /**
     * Analyze heading structure
     * @param {string} content - Content to analyze
     */
    analyzeHeadingStructure(content) {
        if (!content) {
            this.results.headingStructure = {
                score: 0,
                message: 'No content provided',
                status: 'error'
            };
            return;
        }

        const h1Regex = /^# .+$/gm;
        const h2Regex = /^## .+$/gm;
        const h3Regex = /^### .+$/gm;

        const h1Count = (content.match(h1Regex) || []).length;
        const h2Count = (content.match(h2Regex) || []).length;
        const h3Count = (content.match(h3Regex) || []).length;

        let score = 0;
        let message = '';
        let status = 'error';

        // Check if there's exactly one H1
        if (h1Count !== 1) {
            score += 0;
            message = `There should be exactly one H1 heading (found ${h1Count})`;
            status = 'error';
        } else {
            score += 4;
        }

        // Check if there are H2 headings
        if (h2Count === 0) {
            score += 0;
            message = message ? `${message}. No H2 headings found` : 'No H2 headings found';
            status = 'error';
        } else {
            score += 3;
        }

        // Check if there are H3 headings under H2s
        if (h2Count > 0 && h3Count === 0) {
            score += 1;
        } else if (h2Count > 0 && h3Count > 0) {
            score += 3;
        }

        // Final message
        if (score >= 7) {
            message = `Good heading structure: ${h1Count} H1, ${h2Count} H2, ${h3Count} H3`;
            status = 'success';
        } else if (message === '') {
            message = `Heading structure needs improvement: ${h1Count} H1, ${h2Count} H2, ${h3Count} H3`;
            status = 'warning';
        }

        this.scores.headingStructure = score;
        this.results.headingStructure = {
            score,
            message,
            status,
            h1Count,
            h2Count,
            h3Count
        };
    }

    /**
     * Analyze content length
     * @param {string} content - Content to analyze
     */
    analyzeContentLength(content) {
        if (!content) {
            this.results.contentLength = {
                score: 0,
                message: 'No content provided',
                status: 'error'
            };
            return;
        }

        const words = content.split(/\s+/).length;
        let score = 0;
        let message = '';
        let status = 'error';

        if (words < 300) {
            score = 3;
            message = `Content is too short (${words} words). Aim for at least 300 words`;
            status = 'error';
        } else if (words < 600) {
            score = 5;
            message = `Content is a bit short (${words} words). Aim for at least 600 words`;
            status = 'warning';
        } else if (words < 1200) {
            score = 8;
            message = `Good content length (${words} words)`;
            status = 'success';
        } else {
            score = 10;
            message = `Excellent content length (${words} words)`;
            status = 'success';
        }

        this.scores.contentLength = score;
        this.results.contentLength = {
            score,
            message,
            status,
            wordCount: words
        };
    }

    /**
     * Analyze readability
     * @param {string} content - Content to analyze
     */
    analyzeReadability(content) {
        if (!content) {
            this.results.readability = {
                score: 0,
                message: 'No content provided',
                status: 'error'
            };
            return;
        }

        // Simple readability score based on sentence length
        const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const totalSentences = sentences.length;
        
        if (totalSentences === 0) {
            this.results.readability = {
                score: 0,
                message: 'No sentences found',
                status: 'error'
            };
            return;
        }

        const wordCount = sentences.reduce((total, sentence) => {
            return total + sentence.split(/\s+/).filter(w => w.trim().length > 0).length;
        }, 0);

        const avgWordsPerSentence = wordCount / totalSentences;
        let score = 0;
        let message = '';
        let status = 'error';

        if (avgWordsPerSentence > 25) {
            score = 3;
            message = `Sentences are too long (avg ${avgWordsPerSentence.toFixed(1)} words). Aim for 15-20 words per sentence`;
            status = 'error';
        } else if (avgWordsPerSentence > 20) {
            score = 6;
            message = `Sentences are a bit long (avg ${avgWordsPerSentence.toFixed(1)} words). Consider shortening some sentences`;
            status = 'warning';
        } else if (avgWordsPerSentence < 10) {
            score = 7;
            message = `Sentences are a bit short (avg ${avgWordsPerSentence.toFixed(1)} words). Add some variety`;
            status = 'warning';
        } else {
            score = 10;
            message = `Good readability (avg ${avgWordsPerSentence.toFixed(1)} words per sentence)`;
            status = 'success';
        }

        this.scores.readability = score;
        this.results.readability = {
            score,
            message,
            status,
            avgWordsPerSentence: avgWordsPerSentence.toFixed(1)
        };
    }

    /**
     * Calculate total SEO score
     * @returns {number} - Total score out of 100
     */
    calculateTotalScore() {
        const weights = {
            titleLength: 15,
            metaDescriptionLength: 15,
            keywordDensity: 25,
            headingStructure: 15,
            contentLength: 15,
            readability: 15
        };

        let weightedScore = 0;
        let totalWeight = 0;

        Object.keys(weights).forEach(key => {
            weightedScore += (this.scores[key] / 10) * weights[key];
            totalWeight += weights[key];
        });

        return Math.round((weightedScore / totalWeight) * 100);
    }

    /**
     * Generate SERP preview
     * @param {string} title - Title of the content
     * @param {string} metaDescription - Meta description
     * @param {string} url - URL of the page
     * @returns {Object} - SERP preview HTML
     */
    generateSERPPreview(title, metaDescription, url) {
        // Truncate title and meta description to Google's display limits
        const displayTitle = title.length > 60 ? title.substring(0, 57) + '...' : title;
        const displayMeta = metaDescription.length > 160 ? metaDescription.substring(0, 157) + '...' : metaDescription;
        const displayUrl = url || 'https://example.com/page';

        return {
            title: displayTitle,
            metaDescription: displayMeta,
            url: displayUrl
        };
    }

    /**
     * Highlight keywords in content
     * @param {string} content - Content to highlight
     * @param {Array} keywords - Keywords to highlight
     * @returns {string} - Content with highlighted keywords
     */
    highlightKeywords(content, keywords) {
        if (!content || !keywords || keywords.length === 0) {
            return content;
        }

        let highlightedContent = content;
        
        keywords.forEach(keyword => {
            const regex = new RegExp(keyword, 'gi');
            highlightedContent = highlightedContent.replace(regex, match => {
                return `<mark class="keyword-highlight">${match}</mark>`;
            });
        });

        return highlightedContent;
    }
}

// Export the SEO Analyzer
window.SEOAnalyzer = new SEOAnalyzer();