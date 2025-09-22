/**
 * AI Provider Configuration
 * 
 * This module defines configurations for different AI providers
 * and provides methods to switch between them.
 */

const AIConfig = (function() {
  // Default provider
  let _currentProvider = 'openai';
  
  // Load saved provider from localStorage if available
  if (localStorage.getItem('ai_provider')) {
    _currentProvider = localStorage.getItem('ai_provider');
  }

  // Provider configurations
  const _providers = {
    // OpenAI (GPT) Configuration
    openai: {
      provider: 'openai',
      name: 'OpenAI GPT',
      apiEndpoint: 'https://api.openai.com/v1/chat/completions',
      apiKey: localStorage.getItem('openai_api_key') || '',
      model: 'gpt-4',
      modelParam: 'model',
      temperature: 0.7,
      maxTokens: 2000,
      headers: (apiKey) => ({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      }),
      formatPrompt: (prompt) => ({
        messages: [
          { role: 'user', content: prompt }
        ]
      }),
      responseField: 'choices[0].message.content',
      models: [
        { id: 'gpt-4', name: 'GPT-4' },
        { id: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
        { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' }
      ]
    },
    
    // Anthropic (Claude) Configuration
    anthropic: {
      provider: 'anthropic',
      name: 'Anthropic Claude',
      apiEndpoint: 'https://api.anthropic.com/v1/messages',
      apiKey: localStorage.getItem('anthropic_api_key') || '',
      model: 'claude-3-opus-20240229',
      modelParam: 'model',
      temperature: 0.7,
      maxTokens: 2000,
      headers: (apiKey) => ({
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      }),
      formatPrompt: (prompt) => ({
        model: 'claude-3-opus-20240229',
        messages: [
          { role: 'user', content: prompt }
        ],
        max_tokens: 2000
      }),
      responseField: 'content[0].text',
      models: [
        { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus' },
        { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet' },
        { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku' }
      ]
    },
    
    // Google (Gemini) Configuration
    gemini: {
      provider: 'gemini',
      name: 'Google Gemini',
      apiEndpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
      apiKey: localStorage.getItem('gemini_api_key') || '',
      model: 'gemini-pro',
      urlParams: (apiKey) => `?key=${apiKey}`,
      temperature: 0.7,
      headers: () => ({
        'Content-Type': 'application/json'
      }),
      formatPrompt: (prompt) => ({
        contents: [
          { role: 'user', parts: [{ text: prompt }] }
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048
        }
      }),
      responseField: 'candidates[0].content.parts[0].text',
      models: [
        { id: 'gemini-pro', name: 'Gemini Pro' },
        { id: 'gemini-ultra', name: 'Gemini Ultra' }
      ]
    },
    
    // DeepSeek Configuration
    deepseek: {
      provider: 'deepseek',
      name: 'DeepSeek',
      apiEndpoint: 'https://api.deepseek.com/v1/chat/completions',
      apiKey: localStorage.getItem('deepseek_api_key') || '',
      model: 'deepseek-chat',
      modelParam: 'model',
      temperature: 0.7,
      maxTokens: 2000,
      headers: (apiKey) => ({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      }),
      formatPrompt: (prompt) => ({
        messages: [
          { role: 'user', content: prompt }
        ]
      }),
      responseField: 'choices[0].message.content',
      models: [
        { id: 'deepseek-chat', name: 'DeepSeek Chat' },
        { id: 'deepseek-coder', name: 'DeepSeek Coder' }
      ]
    },
    
    // Local (Ollama) Configuration
    local: {
      provider: 'local',
      name: 'Local (Ollama)',
      apiEndpoint: 'http://localhost:11434/api/generate',
      apiKey: '',  // No API key needed for local
      model: 'llama3',
      modelParam: 'model',
      temperature: 0.7,
      headers: () => ({
        'Content-Type': 'application/json'
      }),
      formatPrompt: (prompt) => ({
        model: 'llama3',
        prompt: prompt,
        stream: false
      }),
      responseField: 'response',
      models: [
        { id: 'llama3', name: 'Llama 3' },
        { id: 'mistral', name: 'Mistral' },
        { id: 'mixtral', name: 'Mixtral' },
        { id: 'phi3', name: 'Phi-3' }
      ]
    }
  };

  // Get current provider configuration
  function getCurrentProviderConfig() {
    return _providers[_currentProvider];
  }

  // Set current provider
  function setProvider(provider) {
    if (_providers[provider]) {
      _currentProvider = provider;
      localStorage.setItem('ai_provider', provider);
      return true;
    }
    return false;
  }

  // Get all available providers
  function getAvailableProviders() {
    return Object.keys(_providers).map(key => ({
      id: key,
      name: _providers[key].name
    }));
  }

  // Set API key for a provider
  function setApiKey(provider, apiKey) {
    if (_providers[provider]) {
      _providers[provider].apiKey = apiKey;
      localStorage.setItem(`${provider}_api_key`, apiKey);
      return true;
    }
    return false;
  }

  // Get available models for current provider
  function getAvailableModels() {
    return _providers[_currentProvider].models || [];
  }

  // Set model for current provider
  function setModel(model) {
    if (_providers[_currentProvider]) {
      _providers[_currentProvider].model = model;
      localStorage.setItem(`${_currentProvider}_model`, model);
      return true;
    }
    return false;
  }

  // Public API
  return {
    getCurrentProviderConfig,
    setProvider,
    getAvailableProviders,
    setApiKey,
    getAvailableModels,
    setModel
  };
})();

// Export to global scope
window.AIConfig = AIConfig;