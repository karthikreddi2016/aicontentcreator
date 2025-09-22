// Sidebar functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Feather icons
    if (typeof feather !== 'undefined') {
        feather.replace();
    }

    // Get sidebar elements
    const sidebar = document.getElementById('sidebar');
    const sidebarCollapseBtn = document.getElementById('sidebar-collapse-btn');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    
    // Theme toggle elements
    const themeToggle = document.getElementById('theme-toggle');
    const mobileThemeToggle = document.getElementById('mobile-theme-toggle');
    const themeIconDark = document.querySelectorAll('.theme-icon-dark');
    const themeIconLight = document.querySelectorAll('.theme-icon-light');
    
    // Update theme icons based on current theme
    function updateThemeIcons() {
        const isDark = document.documentElement.classList.contains('dark');
        themeIconDark.forEach(icon => icon.classList.toggle('hidden', isDark));
        themeIconLight.forEach(icon => icon.classList.toggle('hidden', !isDark));
    }
    
    // Initialize theme icons
    updateThemeIcons();
    
    // Add theme toggle functionality
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            toggleTheme();
            updateThemeIcons();
        });
    }
    
    if (mobileThemeToggle) {
        mobileThemeToggle.addEventListener('click', function() {
            toggleTheme();
            updateThemeIcons();
        });
    }
    
    // Sidebar collapse functionality
    if (sidebarCollapseBtn) {
        sidebarCollapseBtn.addEventListener('click', function() {
            const isCollapsed = sidebar.getAttribute('data-collapsed') === 'true';
            sidebar.setAttribute('data-collapsed', !isCollapsed);
            
            if (!isCollapsed) {
                sidebar.classList.add('w-20');
                sidebar.classList.remove('w-64');
                document.querySelectorAll('#sidebar span:not(.user-initials)').forEach(el => {
                    el.classList.add('hidden');
                });
                this.innerHTML = '<i data-feather="chevron-right" class="w-5 h-5"></i>';
            } else {
                sidebar.classList.remove('w-20');
                sidebar.classList.add('w-64');
                document.querySelectorAll('#sidebar span:not(.user-initials)').forEach(el => {
                    el.classList.remove('hidden');
                });
                this.innerHTML = '<i data-feather="chevron-left" class="w-5 h-5"></i>';
            }
            
            // Re-initialize feather icons
            if (typeof feather !== 'undefined') {
                feather.replace();
            }
        });
    }
    
    // Mobile menu functionality
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            sidebar.classList.toggle('-translate-x-full');
            sidebarOverlay.classList.toggle('hidden');
        });
    }
    
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', function() {
            sidebar.classList.add('-translate-x-full');
            sidebarOverlay.classList.add('hidden');
        });
    }
    
    // Highlight current page in navigation
    const currentPage = window.location.pathname.split('/').pop();
    document.querySelectorAll('.nav-link').forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage) {
            link.classList.add('bg-sidebar-active', 'text-primary-500');
        }
    });
    
    // Update user info if logged in
    updateUserInfo();
    
    // Logout functionality
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            logout().then(() => {
                window.location.href = 'login.html';
            });
        });
    }
});

// Update user information in the sidebar
function updateUserInfo() {
    const isLoggedIn = isLoggedIn();
    const currentUser = getCurrentUser();
    
    // Show/hide elements based on login status
    document.querySelectorAll('.logged-in-only').forEach(el => {
        el.classList.toggle('hidden', !isLoggedIn);
    });
    
    document.querySelectorAll('.logged-out-only').forEach(el => {
        el.classList.toggle('hidden', isLoggedIn);
    });
    
    // Update user info if logged in
    if (isLoggedIn && currentUser) {
        // Update user name
        document.querySelectorAll('.user-name').forEach(el => {
            el.textContent = currentUser.username || 'User';
        });
        
        // Update user email
        document.querySelectorAll('.user-email').forEach(el => {
            el.textContent = currentUser.email || '';
        });
        
        // Update user initials
        const initials = (currentUser.username || 'U').charAt(0).toUpperCase();
        document.querySelectorAll('.user-initials').forEach(el => {
            el.textContent = initials;
        });
    }
}