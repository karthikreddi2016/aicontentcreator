/**
 * AI Provider Integration Module
 * 
 * Handles communication with different AI providers through a unified interface.
 * Supports OpenAI, Anthropic, Google, DeepSeek, and local models.
 */

// Import configuration if not already available
if (!window.AIConfig) {
  console.error('AIConfig not found. Make sure config.js is loaded before ai-provider.js');
}

// AI Provider Service
const AIProvider = (function() {
  // Private variables
  let _isGenerating = false;
  let _abortController = null;

  // Generate content using the configured AI provider
  async function generateContent(prompt, options = {}) {
    if (_isGenerating) {
      throw new Error('Content generation already in progress');
    }

    try {
      _isGenerating = true;
      _abortController = new AbortController();
      const signal = _abortController.signal;

      // Get current provider configuration
      const providerConfig = AIConfig.getCurrentProviderConfig();
      
      if (!providerConfig.apiKey) {
        throw new Error('API key not configured. Please set your API key in Settings.');
      }

      // Prepare request URL
      let apiUrl = providerConfig.apiEndpoint;
      if (providerConfig.urlParams) {
        apiUrl += providerConfig.urlParams(providerConfig.apiKey);
      }

      // Prepare request body
      const formattedPrompt = providerConfig.formatPrompt(prompt);
      const requestBody = {
        ...formattedPrompt
      };

      // Add model parameter if required by the provider
      if (providerConfig.modelParam) {
        requestBody[providerConfig.modelParam] = providerConfig.model;
      }

      // Add temperature and max tokens if supported
      if (options.temperature !== undefined) {
        requestBody.temperature = options.temperature;
      } else {
        requestBody.temperature = providerConfig.temperature;
      }

      if (options.maxTokens !== undefined) {
        requestBody.max_tokens = options.maxTokens;
      } else if (providerConfig.maxTokens) {
        requestBody.max_tokens = providerConfig.maxTokens;
      }

      // Make API request
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: providerConfig.headers(providerConfig.apiKey),
        body: JSON.stringify(requestBody),
        signal
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API error (${response.status}): ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      
      // Extract content from response based on provider's response structure
      return extractResponseContent(data, providerConfig.responseField);
    } finally {
      _isGenerating = false;
      _abortController = null;
    }
  }

  // Extract content from nested response object using dot notation path
  function extractResponseContent(data, path) {
    const parts = path.split('.');
    let result = data;

    for (const part of parts) {
      if (part.includes('[') && part.includes(']')) {
        // Handle array notation (e.g., "choices[0]")
        const arrayName = part.substring(0, part.indexOf('['));
        const index = parseInt(part.substring(part.indexOf('[') + 1, part.indexOf(']')));
        
        if (!result[arrayName] || !Array.isArray(result[arrayName]) || !result[arrayName][index]) {
          return null;
        }
        
        result = result[arrayName][index];
      } else {
        // Handle regular object property
        if (result === null || result === undefined || !result[part]) {
          return null;
        }
        
        result = result[part];
      }
    }

    return result;
  }

  // Cancel ongoing generation
  function cancelGeneration() {
    if (_isGenerating && _abortController) {
      _abortController.abort();
      _isGenerating = false;
      return true;
    }
    return false;
  }

  // Check if generation is in progress
  function isGenerating() {
    return _isGenerating;
  }

  // Test API connection with current configuration
  async function testConnection() {
    const providerConfig = AIConfig.getCurrentProviderConfig();
    
    if (!providerConfig.apiKey) {
      return { success: false, message: 'API key not configured' };
    }

    try {
      // Simple test prompt
      const result = await generateContent('Write a single sentence test response.');
      return { 
        success: true, 
        message: 'Connection successful', 
        provider: providerConfig.provider,
        model: providerConfig.model
      };
    } catch (error) {
      return { 
        success: false, 
        message: `Connection failed: ${error.message}`,
        error: error.toString()
      };
    }
  }

  // Mock generation for testing without API calls
  function mockGenerate(prompt) {
    return new Promise((resolve) => {
      const delay = Math.random() * 1000 + 500;
      
      setTimeout(() => {
        const mockResponses = {
          blog: "# The Ultimate Guide to Content Creation\n\nContent creation is an essential part of modern digital marketing. In this guide, we'll explore the best practices for creating engaging content that resonates with your audience.\n\n## Understanding Your Audience\n\nBefore creating content, it's crucial to understand who you're creating it for. Research your target demographic and create buyer personas to guide your content strategy.\n\n## Crafting Compelling Headlines\n\nHeadlines are your first impression. Make them count by being clear, specific, and intriguing. A good headline promises value and delivers it in the content.\n\n## Structuring Your Content\n\nWell-structured content is easier to read and understand. Use headings, subheadings, bullet points, and short paragraphs to make your content scannable.",
          seo: "# SEO Optimization Strategies for 2024\n\nSearch engine optimization continues to evolve. Here are the latest strategies to improve your website's visibility.\n\n## Focus on User Experience\n\nGoogle's algorithms now prioritize websites that offer excellent user experiences. Ensure your site loads quickly, is mobile-friendly, and easy to navigate.\n\n## Create High-Quality Content\n\nContent remains king in SEO. Create comprehensive, accurate, and valuable content that answers users' questions and addresses their needs.\n\n## Optimize for Voice Search\n\nWith the rise of smart speakers and voice assistants, optimizing for voice search is becoming increasingly important. Focus on natural language and question-based keywords.",
          product: "# Introducing Our New Product Line\n\nWe're excited to announce our latest product line, designed with our customers' needs in mind.\n\n## Key Features\n\n- Intuitive user interface for seamless interaction\n- Advanced analytics to track performance metrics\n- Customizable settings to match your specific requirements\n- Robust security features to protect your data\n\n## Benefits\n\nOur new product line offers numerous benefits, including increased productivity, reduced operational costs, and improved customer satisfaction.\n\n## Pricing and Availability\n\nThe product will be available starting next month, with flexible pricing options to accommodate businesses of all sizes."
        };
        
        // Determine which mock response to use based on prompt keywords
        let responseType = 'blog';
        if (prompt.toLowerCase().includes('seo') || prompt.toLowerCase().includes('search engine')) {
          responseType = 'seo';
        } else if (prompt.toLowerCase().includes('product') || prompt.toLowerCase().includes('launch')) {
          responseType = 'product';
        }
        
        resolve(mockResponses[responseType]);
      }, delay);
    });
  }

  // Public API
  return {
    generateContent,
    cancelGeneration,
    isGenerating,
    testConnection,
    mockGenerate
  };
})();

// Export to global scope
window.AIProvider = AIProvider;