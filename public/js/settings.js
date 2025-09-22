/**
 * Settings Page JavaScript
 * Handles AI provider configuration and user settings
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize UI
    initializeProviderSettings();
    initializeGenerationSettings();
    initializeAccountSettings();
    initializeThemeToggle();
    initializeEventListeners();
    
    // Initialize Feather Icons
    feather.replace();
});

/**
 * Initialize provider settings UI
 */
function initializeProviderSettings() {
    const providerSelect = document.getElementById('provider-select');
    const modelSelect = document.getElementById('model-select');
    const apiKeyInput = document.getElementById('api-key-input');
    
    // Populate provider dropdown
    const providers = AIConfig.getAvailableProviders();
    providerSelect.innerHTML = '';
    
    providers.forEach(provider => {
        const option = document.createElement('option');
        option.value = provider.id;
        option.textContent = provider.name;
        providerSelect.appendChild(option);
    });
    
    // Set current provider
    const currentProvider = AIConfig.getCurrentProviderConfig().provider;
    providerSelect.value = currentProvider;
    
    // Update API key field
    apiKeyInput.value = AIConfig.getCurrentProviderConfig().apiKey || '';
    
    // Populate model dropdown
    updateModelDropdown();
    
    // Add event listener for provider change
    providerSelect.addEventListener('change', function() {
        AIConfig.setProvider(this.value);
        updateModelDropdown();
        apiKeyInput.value = AIConfig.getCurrentProviderConfig().apiKey || '';
    });
}

/**
 * Update model dropdown based on selected provider
 */
function updateModelDropdown() {
    const modelSelect = document.getElementById('model-select');
    const models = AIConfig.getAvailableModels();
    const currentModel = AIConfig.getCurrentProviderConfig().model;
    
    modelSelect.innerHTML = '';
    
    models.forEach(model => {
        const option = document.createElement('option');
        option.value = model.id;
        option.textContent = model.name;
        modelSelect.appendChild(option);
    });
    
    modelSelect.value = currentModel;
}

/**
 * Initialize generation settings UI
 */
function initializeGenerationSettings() {
    const defaultTone = document.getElementById('default-tone');
    const defaultWordCount = document.getElementById('default-word-count');
    const temperatureSlider = document.getElementById('temperature-slider');
    const temperatureValue = document.getElementById('temperature-value');
    
    // Load saved settings
    defaultTone.value = localStorage.getItem('default_tone') || 'professional';
    defaultWordCount.value = localStorage.getItem('default_word_count') || '1000';
    
    const savedTemp = localStorage.getItem('temperature');
    if (savedTemp) {
        const tempValue = parseFloat(savedTemp);
        temperatureSlider.value = tempValue * 100;
        temperatureValue.textContent = tempValue.toFixed(1);
    }
    
    // Update temperature display when slider changes
    temperatureSlider.addEventListener('input', function() {
        const value = (this.value / 100).toFixed(1);
        temperatureValue.textContent = value;
    });
}

/**
 * Initialize account settings UI
 */
function initializeAccountSettings() {
    const profileInitial = document.getElementById('profile-initial');
    const profileName = document.getElementById('profile-name');
    const profileEmail = document.getElementById('profile-email');
    const displayName = document.getElementById('display-name');
    const userInitial = document.getElementById('user-initial');
    const userName = document.getElementById('user-name');
    
    // Load user data
    const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
    const name = userData.name || 'User';
    const email = userData.email || 'user@example.com';
    const initial = name.charAt(0).toUpperCase();
    
    // Update UI
    profileInitial.textContent = initial;
    profileName.textContent = name;
    profileEmail.textContent = email;
    displayName.value = name;
    
    userInitial.textContent = initial;
    userName.textContent = name;
}

/**
 * Initialize theme toggle buttons
 */
function initializeThemeToggle() {
    const themeLight = document.getElementById('theme-light');
    const themeDark = document.getElementById('theme-dark');
    
    // Highlight current theme
    const currentTheme = localStorage.getItem('theme') || 'dark';
    if (currentTheme === 'dark') {
        themeDark.classList.add('bg-purple-600', 'text-white');
        themeDark.classList.remove('bg-gray-100', 'dark:bg-gray-700');
    } else {
        themeLight.classList.add('bg-purple-600', 'text-white');
        themeLight.classList.remove('bg-gray-100', 'dark:bg-gray-700');
    }
    
    // Add event listeners
    themeLight.addEventListener('click', function() {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
        
        themeLight.classList.add('bg-purple-600', 'text-white');
        themeLight.classList.remove('bg-gray-100', 'dark:bg-gray-700');
        
        themeDark.classList.remove('bg-purple-600', 'text-white');
        themeDark.classList.add('bg-gray-100', 'dark:bg-gray-700');
    });
    
    themeDark.addEventListener('click', function() {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
        
        themeDark.classList.add('bg-purple-600', 'text-white');
        themeDark.classList.remove('bg-gray-100', 'dark:bg-gray-700');
        
        themeLight.classList.remove('bg-purple-600', 'text-white');
        themeLight.classList.add('bg-gray-100', 'dark:bg-gray-700');
    });
}

/**
 * Initialize all event listeners
 */
function initializeEventListeners() {
    // Toggle API key visibility
    const toggleApiKey = document.getElementById('toggle-api-key');
    const apiKeyInput = document.getElementById('api-key-input');
    
    toggleApiKey.addEventListener('click', function() {
        const type = apiKeyInput.getAttribute('type') === 'password' ? 'text' : 'password';
        apiKeyInput.setAttribute('type', type);
        
        const icon = type === 'password' ? 'eye' : 'eye-off';
        toggleApiKey.innerHTML = '';
        const featherIcon = document.createElement('i');
        featherIcon.setAttribute('data-feather', icon);
        featherIcon.classList.add('h-4', 'w-4');
        toggleApiKey.appendChild(featherIcon);
        feather.replace();
    });
    
    // Save provider settings
    const saveProviderSettings = document.getElementById('save-provider-settings');
    saveProviderSettings.addEventListener('click', function() {
        const provider = document.getElementById('provider-select').value;
        const model = document.getElementById('model-select').value;
        const apiKey = document.getElementById('api-key-input').value;
        
        AIConfig.setProvider(provider);
        AIConfig.setModel(model);
        AIConfig.setApiKey(provider, apiKey);
        
        showToast('Provider settings saved successfully');
    });
    
    // Save generation settings
    const saveGenerationSettings = document.getElementById('save-generation-settings');
    saveGenerationSettings.addEventListener('click', function() {
        const tone = document.getElementById('default-tone').value;
        const wordCount = document.getElementById('default-word-count').value;
        const temperature = (document.getElementById('temperature-slider').value / 100).toFixed(1);
        
        localStorage.setItem('default_tone', tone);
        localStorage.setItem('default_word_count', wordCount);
        localStorage.setItem('temperature', temperature);
        
        showToast('Generation settings saved successfully');
    });
    
    // Save account settings
    const saveAccountSettings = document.getElementById('save-account-settings');
    saveAccountSettings.addEventListener('click', function() {
        const name = document.getElementById('display-name').value;
        
        // Get existing user data
        const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
        userData.name = name;
        
        // Save updated user data
        localStorage.setItem('user_data', JSON.stringify(userData));
        
        // Update UI
        const initial = name.charAt(0).toUpperCase();
        document.getElementById('profile-initial').textContent = initial;
        document.getElementById('profile-name').textContent = name;
        document.getElementById('user-initial').textContent = initial;
        document.getElementById('user-name').textContent = name;
        
        showToast('Account settings saved successfully');
    });
    
    // Test connection
    const testConnection = document.getElementById('test-connection');
    testConnection.addEventListener('click', function() {
        showConnectionTestModal();
        testApiConnection();
    });
    
    // Close connection test modal
    const closeModal = document.getElementById('connection-test-close');
    closeModal.addEventListener('click', function() {
        document.getElementById('connection-test-modal').classList.add('hidden');
    });
}

/**
 * Show connection test modal
 */
function showConnectionTestModal() {
    const modal = document.getElementById('connection-test-modal');
    const loading = document.getElementById('connection-test-loading');
    const result = document.getElementById('connection-test-result');
    const success = document.getElementById('connection-test-success');
    const error = document.getElementById('connection-test-error');
    
    modal.classList.remove('hidden');
    loading.classList.remove('hidden');
    result.classList.add('hidden');
    success.classList.add('hidden');
    error.classList.add('hidden');
}

/**
 * Test API connection
 */
async function testApiConnection() {
    try {
        const result = await AIProvider.testConnection();
        
        const loading = document.getElementById('connection-test-loading');
        const resultDiv = document.getElementById('connection-test-result');
        
        loading.classList.add('hidden');
        resultDiv.classList.remove('hidden');
        
        if (result.success) {
            const success = document.getElementById('connection-test-success');
            const details = document.getElementById('connection-success-details');
            
            success.classList.remove('hidden');
            details.textContent = `Connected to ${result.provider} using ${result.model}`;
        } else {
            const error = document.getElementById('connection-test-error');
            const details = document.getElementById('connection-error-details');
            
            error.classList.remove('hidden');
            details.textContent = result.message;
        }
    } catch (error) {
        const loading = document.getElementById('connection-test-loading');
        const resultDiv = document.getElementById('connection-test-result');
        const errorDiv = document.getElementById('connection-test-error');
        const details = document.getElementById('connection-error-details');
        
        loading.classList.add('hidden');
        resultDiv.classList.remove('hidden');
        errorDiv.classList.remove('hidden');
        details.textContent = `Error: ${error.message}`;
    }
}

/**
 * Show toast notification
 * @param {string} message - Message to display
 */
function showToast(message) {
    // Check if toast container exists
    let toastContainer = document.getElementById('toast-container');
    
    if (!toastContainer) {
        // Create toast container
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'fixed bottom-4 right-4 z-50';
        document.body.appendChild(toastContainer);
    }
    
    // Create toast
    const toast = document.createElement('div');
    toast.className = 'bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg mb-2 flex items-center';
    toast.innerHTML = `
        <i data-feather="check-circle" class="h-5 w-5 mr-2 text-green-400"></i>
        <span>${message}</span>
    `;
    
    // Add toast to container
    toastContainer.appendChild(toast);
    
    // Initialize feather icon
    feather.replace();
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.classList.add('opacity-0', 'transition-opacity', 'duration-300');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}