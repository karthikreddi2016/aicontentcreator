/**
 * SEO Analysis Module
 * Provides tools for keyword analysis, SEO scoring, and content optimization
 */

// SEO scoring parameters
const SEO_PARAMETERS = {
    titleLength: {
        min: 30,
        max: 60,
        weight: 15
    },
    metaDescriptionLength: {
        min: 120,
        max: 160,
        weight: 15
    },
    keywordDensity: {
        min: 1,
        max: 2.5,
        weight: 20
    },
    readability: {
        weight: 20
    },
    headingStructure: {
        weight: 15
    },
    contentLength: {
        min: 300,
        weight: 15
    }
};

/**
 * Calculate SEO score based on various factors
 * @param {Object} content - Content object with title, metaDescription, draft, etc.
 * @param {Array} keywords - Array of target keywords
 * @returns {Object} SEO score details
 */
function calculateSEOScore(content, keywords) {
    if (!content || !keywords || keywords.length === 0) {
        return { score: 0, factors: {} };
    }

    const factors = {};
    let totalScore = 0;
    let totalWeight = 0;

    // Title length score
    if (content.title) {
        const titleLength = content.title.length;
        const titleParams = SEO_PARAMETERS.titleLength;
        let titleScore = 0;
        
        if (titleLength >= titleParams.min && titleLength <= titleParams.max) {
            titleScore = 100;
        } else if (titleLength < titleParams.min) {
            titleScore = (titleLength / titleParams.min) * 100;
        } else {
            titleScore = Math.max(0, 100 - ((titleLength - titleParams.max) / 20) * 100);
        }
        
        factors.titleLength = {
            score: titleScore,
            weight: titleParams.weight,
            message: getTitleLengthMessage(titleLength)
        };
        
        totalScore += titleScore * titleParams.weight;
        totalWeight += titleParams.weight;
    }

    // Meta description length score
    if (content.metaDescription) {
        const metaLength = content.metaDescription.length;
        const metaParams = SEO_PARAMETERS.metaDescriptionLength;
        let metaScore = 0;
        
        if (metaLength >= metaParams.min && metaLength <= metaParams.max) {
            metaScore = 100;
        } else if (metaLength < metaParams.min) {
            metaScore = (metaLength / metaParams.min) * 100;
        } else {
            metaScore = Math.max(0, 100 - ((metaLength - metaParams.max) / 40) * 100);
        }
        
        factors.metaDescriptionLength = {
            score: metaScore,
            weight: metaParams.weight,
            message: getMetaDescriptionMessage(metaLength)
        };
        
        totalScore += metaScore * metaParams.weight;
        totalWeight += metaParams.weight;
    }

    // Keyword density analysis
    if (content.draft) {
        const keywordAnalysis = analyzeKeywordDensity(content.draft, keywords);
        const densityParams = SEO_PARAMETERS.keywordDensity;
        let densityScore = 0;
        
        // Score based on primary keyword density
        if (keywordAnalysis.primaryKeyword) {
            const density = keywordAnalysis.primaryKeyword.density;
            
            if (density >= densityParams.min && density <= densityParams.max) {
                densityScore = 100;
            } else if (density < densityParams.min) {
                densityScore = (density / densityParams.min) * 100;
            } else {
                densityScore = Math.max(0, 100 - ((density - densityParams.max) / 1) * 50);
            }
        }
        
        factors.keywordDensity = {
            score: densityScore,
            weight: densityParams.weight,
            message: getKeywordDensityMessage(keywordAnalysis),
            details: keywordAnalysis
        };
        
        totalScore += densityScore * densityParams.weight;
        totalWeight += densityParams.weight;
    }

    // Content length score
    if (content.draft) {
        const wordCount = countWords(content.draft);
        const contentParams = SEO_PARAMETERS.contentLength;
        let contentScore = 0;
        
        if (wordCount >= contentParams.min) {
            contentScore = 100;
        } else {
            contentScore = (wordCount / contentParams.min) * 100;
        }
        
        factors.contentLength = {
            score: contentScore,
            weight: contentParams.weight,
            message: getContentLengthMessage(wordCount),
            wordCount: wordCount
        };
        
        totalScore += contentScore * contentParams.weight;
        totalWeight += contentParams.weight;
    }

    // Calculate readability score
    if (content.draft) {
        const readabilityScore = calculateReadabilityScore(content.draft);
        const readabilityParams = SEO_PARAMETERS.readability;
        
        factors.readability = {
            score: readabilityScore,
            weight: readabilityParams.weight,
            message: getReadabilityMessage(readabilityScore)
        };
        
        totalScore += readabilityScore * readabilityParams.weight;
        totalWeight += readabilityParams.weight;
    }

    // Heading structure analysis
    if (content.draft) {
        const headingAnalysis = analyzeHeadingStructure(content.draft);
        const headingParams = SEO_PARAMETERS.headingStructure;
        
        factors.headingStructure = {
            score: headingAnalysis.score,
            weight: headingParams.weight,
            message: headingAnalysis.message,
            details: headingAnalysis
        };
        
        totalScore += headingAnalysis.score * headingParams.weight;
        totalWeight += headingParams.weight;
    }

    // Calculate final score
    const finalScore = totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;

    return {
        score: finalScore,
        factors: factors
    };
}

/**
 * Analyze keyword density in content
 * @param {string} content - The content to analyze
 * @param {Array} keywords - Array of target keywords
 * @returns {Object} Keyword analysis results
 */
function analyzeKeywordDensity(content, keywords) {
    if (!content || !keywords || keywords.length === 0) {
        return { totalWords: 0, keywords: {} };
    }

    const cleanContent = content.toLowerCase();
    const words = cleanContent.match(/\b\w+\b/g) || [];
    const totalWords = words.length;
    const result = {
        totalWords: totalWords,
        keywords: {},
        primaryKeyword: null
    };

    // Count occurrences for each keyword
    keywords.forEach((keyword, index) => {
        const keywordLower = keyword.toLowerCase();
        const regex = new RegExp(`\\b${keywordLower}\\b`, 'gi');
        const matches = cleanContent.match(regex) || [];
        const count = matches.length;
        const density = totalWords > 0 ? (count / totalWords) * 100 : 0;
        
        result.keywords[keywordLower] = {
            keyword: keyword,
            count: count,
            density: density.toFixed(2),
            isPrimary: index === 0
        };
        
        // Set primary keyword
        if (index === 0) {
            result.primaryKeyword = result.keywords[keywordLower];
        }
    });

    return result;
}

/**
 * Calculate readability score (simplified Flesch-Kincaid)
 * @param {string} content - The content to analyze
 * @returns {number} Readability score (0-100)
 */
function calculateReadabilityScore(content) {
    if (!content) return 0;
    
    // Count sentences, words, and syllables
    const sentences = content.split(/[.!?]+/).filter(Boolean);
    const words = content.match(/\b\w+\b/g) || [];
    const totalWords = words.length;
    const totalSentences = sentences.length;
    
    if (totalWords === 0 || totalSentences === 0) return 0;
    
    // Calculate average sentence length
    const avgSentenceLength = totalWords / totalSentences;
    
    // Estimate syllables (simplified)
    let totalSyllables = 0;
    words.forEach(word => {
        const wordLower = word.toLowerCase();
        const syllables = countSyllables(wordLower);
        totalSyllables += syllables;
    });
    
    const avgSyllablesPerWord = totalSyllables / totalWords;
    
    // Simplified Flesch-Kincaid formula
    const readabilityScore = 206.835 - (1.015 * avgSentenceLength) - (84.6 * avgSyllablesPerWord);
    
    // Normalize to 0-100 scale
    return Math.min(100, Math.max(0, Math.round(readabilityScore)));
}

/**
 * Count syllables in a word (simplified estimation)
 * @param {string} word - The word to count syllables for
 * @returns {number} Estimated syllable count
 */
function countSyllables(word) {
    if (!word) return 0;
    
    word = word.toLowerCase();
    
    // Remove ending 'e'
    if (word.endsWith('e')) {
        word = word.slice(0, -1);
    }
    
    // Count vowel groups
    const vowelGroups = word.match(/[aeiouy]+/g) || [];
    return vowelGroups.length;
}

/**
 * Analyze heading structure in content
 * @param {string} content - The content to analyze
 * @returns {Object} Heading structure analysis
 */
function analyzeHeadingStructure(content) {
    if (!content) {
        return { score: 0, message: "No content to analyze" };
    }
    
    // Extract headings using regex for markdown
    const h1Matches = content.match(/^# .+$/gm) || [];
    const h2Matches = content.match(/^## .+$/gm) || [];
    const h3Matches = content.match(/^### .+$/gm) || [];
    
    const headings = {
        h1: h1Matches.length,
        h2: h2Matches.length,
        h3: h3Matches.length
    };
    
    let score = 100;
    let issues = [];
    
    // Check for H1
    if (headings.h1 === 0) {
        score -= 20;
        issues.push("Missing H1 heading");
    } else if (headings.h1 > 1) {
        score -= 10;
        issues.push("Multiple H1 headings (should have only one)");
    }
    
    // Check for H2
    if (headings.h2 === 0) {
        score -= 15;
        issues.push("Missing H2 headings");
    }
    
    // Check for proper structure
    if (headings.h1 >= 1 && headings.h2 === 0 && headings.h3 > 0) {
        score -= 15;
        issues.push("H3 headings without H2 (improper hierarchy)");
    }
    
    // Generate message
    let message = "";
    if (score >= 90) {
        message = "Excellent heading structure";
    } else if (score >= 70) {
        message = "Good heading structure with minor issues";
    } else if (score >= 50) {
        message = "Heading structure needs improvement";
    } else {
        message = "Poor heading structure";
    }
    
    if (issues.length > 0) {
        message += ": " + issues.join(", ");
    }
    
    return {
        score: score,
        message: message,
        headings: headings,
        issues: issues
    };
}

/**
 * Count words in text
 * @param {string} text - The text to count words in
 * @returns {number} Word count
 */
function countWords(text) {
    if (!text) return 0;
    const words = text.match(/\b\w+\b/g) || [];
    return words.length;
}

/**
 * Get message for title length
 * @param {number} length - Title length
 * @returns {string} Message
 */
function getTitleLengthMessage(length) {
    const params = SEO_PARAMETERS.titleLength;
    
    if (length >= params.min && length <= params.max) {
        return `Good title length (${length} characters)`;
    } else if (length < params.min) {
        return `Title is too short (${length}/${params.min} characters)`;
    } else {
        return `Title is too long (${length}/${params.max} characters)`;
    }
}

/**
 * Get message for meta description length
 * @param {number} length - Meta description length
 * @returns {string} Message
 */
function getMetaDescriptionMessage(length) {
    const params = SEO_PARAMETERS.metaDescriptionLength;
    
    if (length >= params.min && length <= params.max) {
        return `Good meta description length (${length} characters)`;
    } else if (length < params.min) {
        return `Meta description is too short (${length}/${params.min} characters)`;
    } else {
        return `Meta description is too long (${length}/${params.max} characters)`;
    }
}

/**
 * Get message for keyword density
 * @param {Object} analysis - Keyword analysis results
 * @returns {string} Message
 */
function getKeywordDensityMessage(analysis) {
    if (!analysis || !analysis.primaryKeyword) {
        return "No keyword analysis available";
    }
    
    const density = parseFloat(analysis.primaryKeyword.density);
    const params = SEO_PARAMETERS.keywordDensity;
    
    if (density >= params.min && density <= params.max) {
        return `Good keyword density (${density}%)`;
    } else if (density < params.min) {
        return `Keyword density is too low (${density}%)`;
    } else {
        return `Keyword density is too high (${density}%)`;
    }
}

/**
 * Get message for content length
 * @param {number} wordCount - Word count
 * @returns {string} Message
 */
function getContentLengthMessage(wordCount) {
    const params = SEO_PARAMETERS.contentLength;
    
    if (wordCount >= params.min) {
        return `Good content length (${wordCount} words)`;
    } else {
        return `Content is too short (${wordCount}/${params.min} words)`;
    }
}

/**
 * Get message for readability score
 * @param {number} score - Readability score
 * @returns {string} Message
 */
function getReadabilityMessage(score) {
    if (score >= 90) {
        return `Very easy to read (${score}/100)`;
    } else if (score >= 80) {
        return `Easy to read (${score}/100)`;
    } else if (score >= 70) {
        return `Fairly easy to read (${score}/100)`;
    } else if (score >= 60) {
        return `Standard readability (${score}/100)`;
    } else if (score >= 50) {
        return `Fairly difficult to read (${score}/100)`;
    } else if (score >= 30) {
        return `Difficult to read (${score}/100)`;
    } else {
        return `Very difficult to read (${score}/100)`;
    }
}

/**
 * Generate SERP preview
 * @param {string} title - Meta title
 * @param {string} description - Meta description
 * @param {string} url - URL for preview
 * @returns {Object} SERP preview HTML and truncated values
 */
function generateSERPPreview(title, description, url = window.location.origin) {
    // Truncate title and description to Google's display limits
    const truncatedTitle = title.length > 60 ? title.substring(0, 57) + '...' : title;
    const truncatedDescription = description.length > 160 ? description.substring(0, 157) + '...' : description;
    
    // Format URL for display
    const displayUrl = url.replace(/^https?:\/\//i, '');
    
    // Generate HTML for SERP preview
    const serpHtml = `
        <div class="serp-preview">
            <div class="serp-title">${truncatedTitle}</div>
            <div class="serp-url">${displayUrl}</div>
            <div class="serp-description">${truncatedDescription}</div>
        </div>
    `;
    
    return {
        html: serpHtml,
        truncatedTitle: truncatedTitle,
        truncatedDescription: truncatedDescription,
        displayUrl: displayUrl
    };
}

/**
 * Highlight keywords in text
 * @param {string} text - The text to highlight keywords in
 * @param {Array} keywords - Array of keywords to highlight
 * @returns {string} HTML with highlighted keywords
 */
function highlightKeywords(text, keywords) {
    if (!text || !keywords || keywords.length === 0) {
        return text;
    }
    
    let highlightedText = text;
    
    // Create regex pattern for all keywords
    const keywordPatterns = keywords.map(keyword => 
        `\\b${keyword.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`
    );
    const pattern = new RegExp(`(${keywordPatterns.join('|')})`, 'gi');
    
    // Replace keywords with highlighted version
    highlightedText = highlightedText.replace(pattern, '<mark class="keyword-highlight">$1</mark>');
    
    return highlightedText;
}

// Export functions
window.SEOTools = {
    calculateSEOScore,
    analyzeKeywordDensity,
    calculateReadabilityScore,
    analyzeHeadingStructure,
    generateSERPPreview,
    highlightKeywords
};