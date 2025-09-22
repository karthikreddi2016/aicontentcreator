// Theme management
document.addEventListener('DOMContentLoaded', function() {
    // Check for saved theme preference or use system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Set initial theme
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        document.documentElement.setAttribute('data-theme', 'dark');
        updateThemeToggle(true);
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        updateThemeToggle(false);
    }
    
    // Initialize theme toggle buttons
    initThemeToggle();
    
    // Initialize sidebar toggle for mobile
    initSidebarToggle();
});

// Initialize theme toggle buttons
function initThemeToggle() {
    const themeToggles = document.querySelectorAll('.theme-toggle');
    
    themeToggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            toggleTheme();
        });
    });
}

// Toggle between light and dark themes
function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    if (isDark) {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
    }
    
    updateThemeToggle(!isDark);
}

// Initialize sidebar toggle for mobile
function initSidebarToggle() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    
    if (mobileMenuBtn && mobileMenu && closeMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.remove('hidden');
        });
        
        closeMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.add('hidden');
        });
    }
}

// Update theme toggle button appearance
function updateThemeToggle(isDark) {
    const themeToggles = document.querySelectorAll('.theme-toggle');
    
    themeToggles.forEach(toggle => {
        const moonIcon = toggle.querySelector('.moon-icon');
        const sunIcon = toggle.querySelector('.sun-icon');
        
        if (isDark) {
            moonIcon.classList.add('hidden');
            sunIcon.classList.remove('hidden');
        } else {
            moonIcon.classList.remove('hidden');
            sunIcon.classList.add('hidden');
        }
    });
}

// Export theme functions
window.Theme = {
    toggle: toggleTheme,
    isDark: () => document.documentElement.classList.contains('dark')
};