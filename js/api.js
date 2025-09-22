/**
 * API Client for ContentGenAI
 * Handles all API requests to the backend
 */

const API_BASE_URL = 'http://localhost:3000/api';

const ContentAPI = {
  // Generate keywords from a topic
  generateKeywords: async (topic, language = 'en', maxKeywords = 30) => {
    try {
      const response = await fetch(`${API_BASE_URL}/generate/keywords`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topic, language, maxKeywords }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to generate keywords');
      }

      return await response.json();
    } catch (error) {
      console.error('Error generating keywords:', error);
      throw error;
    }
  },

  // Generate outline from keywords
  generateOutline: async (contentId, titleSeed, keywords, tone, audience, wordTarget = 1000) => {
    try {
      const response = await fetch(`${API_BASE_URL}/generate/outline`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ contentId, titleSeed, keywords, tone, audience, wordTarget }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to generate outline');
      }

      return await response.json();
    } catch (error) {
      console.error('Error generating outline:', error);
      throw error;
    }
  },

  // Generate draft from outline
  generateDraft: async (contentId, outline, voiceProfile, tone, keywords, seoTargets) => {
    try {
      const response = await fetch(`${API_BASE_URL}/generate/draft`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ contentId, outline, voiceProfile, tone, keywords, seoTargets }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to generate draft');
      }

      return await response.json();
    } catch (error) {
      console.error('Error generating draft:', error);
      throw error;
    }
  },

  // Generate SEO metadata from draft
  generateSEO: async (contentId, draft_markdown) => {
    try {
      const response = await fetch(`${API_BASE_URL}/generate/seo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ contentId, draft_markdown }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to generate SEO metadata');
      }

      return await response.json();
    } catch (error) {
      console.error('Error generating SEO metadata:', error);
      throw error;
    }
  },

  // Get content history
  getContentHistory: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/content/history`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch content history');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching content history:', error);
      throw error;
    }
  },

  // Get content by ID
  getContentById: async (contentId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/content/${contentId}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch content');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching content:', error);
      throw error;
    }
  }
};

// Export the API client
window.ContentAPI = ContentAPI;