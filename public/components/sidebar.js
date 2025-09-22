// Sidebar Component
class Sidebar {
    constructor(activeItem = 'dashboard') {
        this.activeItem = activeItem;
        this.isMobile = window.innerWidth < 768;
        this.isOpen = !this.isMobile;
    }

    // Initialize the sidebar
    init() {
        this.render();
        this.setupEventListeners();
        this.checkAuthStatus();
    }

    // Render the sidebar HTML
    render() {
        const sidebarHTML = `
            <div class="sidebar ${this.isOpen ? '' : 'sidebar-collapsed'}">
                <div class="sidebar-header">
                    <a href="dashboard.html" class="sidebar-logo gradient-text">ContentGenAI</a>
                    <button class="theme-toggle">
                        <i class="fas fa-moon moon-icon"></i>
                        <i class="fas fa-sun sun-icon hidden"></i>
                    </button>
                </div>
                <nav class="sidebar-nav">
                    <a href="dashboard.html" class="nav-item ${this.activeItem === 'dashboard' ? 'active' : ''}">
                        <i class="fas fa-th-large"></i>
                        <span>Dashboard</span>
                    </a>
                    <a href="generate.html" class="nav-item ${this.activeItem === 'generate' ? 'active' : ''}">
                        <i class="fas fa-magic"></i>
                        <span>Generate</span>
                    </a>
                    <a href="history.html" class="nav-item ${this.activeItem === 'history' ? 'active' : ''}">
                        <i class="fas fa-history"></i>
                        <span>History</span>
                    </a>
                    <a href="settings.html" class="nav-item ${this.activeItem === 'settings' ? 'active' : ''}">
                        <i class="fas fa-cog"></i>
                        <span>Settings</span>
                    </a>
                </nav>
                <div class="user-profile">
                    <div class="user-info">
                        <div class="user-avatar">
                            <span id="user-initials">...</span>
                        </div>
                        <div class="user-details">
                            <div class="user-name" id="user-name">Loading...</div>
                            <div class="user-email" id="user-email"></div>
                        </div>
                    </div>
                    <div class="logout-button" id="logout-btn">
                        <i class="fas fa-sign-out-alt"></i>
                        <span>Logout</span>
                    </div>
                </div>
            </div>
            <button class="sidebar-toggle">
                <i class="fas fa-bars"></i>
            </button>
            <div class="content-wrapper">
                <div id="content-container">
                    <!-- Page content will be injected here -->
                </div>
            </div>
        `;

        // Create a container for the sidebar
        const sidebarContainer = document.createElement('div');
        sidebarContainer.id = 'sidebar-container';
        sidebarContainer.classList.add('flex', 'h-screen', 'overflow-hidden');
        sidebarContainer.innerHTML = sidebarHTML;

        // Insert the sidebar at the beginning of the body
        document.body.insertBefore(sidebarContainer, document.body.firstChild);

        // Move existing content into the content container
        const contentContainer = document.getElementById('content-container');
        while (document.body.children.length > 1) {
            const child = document.body.children[1];
            if (child !== sidebarContainer) {
                contentContainer.appendChild(child);
            }
        }
    }

    // Set up event listeners
    setupEventListeners() {
        // Toggle sidebar on mobile
        const sidebarToggle = document.querySelector('.sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }

        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                if (window.Auth && typeof window.Auth.logout === 'function') {
                    window.Auth.logout();
                }
            });
        }
    }

    // Toggle sidebar visibility
    toggleSidebar() {
        this.isOpen = !this.isOpen;
        document.querySelector('.sidebar').classList.toggle('sidebar-collapsed');
        document.querySelector('.content-wrapper').classList.toggle('sidebar-collapsed');
    }

    // Check authentication status and update user info
    async checkAuthStatus() {
        if (window.Auth && typeof window.Auth.getCurrentUser === 'function') {
            try {
                const user = await window.Auth.getCurrentUser();
                if (user) {
                    this.updateUserInfo(user);
                } else {
                    // Redirect to login if not authenticated
                    window.location.href = 'login.html';
                }
            } catch (error) {
                console.error('Error checking auth status:', error);
                // Redirect to login on error
                window.location.href = 'login.html';
            }
        }
    }

    // Update user information in the sidebar
    updateUserInfo(user) {
        const userInitials = document.getElementById('user-initials');
        const userName = document.getElementById('user-name');
        const userEmail = document.getElementById('user-email');

        if (user.username) {
            // Get initials from username
            const initials = user.username
                .split(' ')
                .map(name => name[0])
                .join('')
                .toUpperCase()
                .substring(0, 2);
            
            if (userInitials) userInitials.textContent = initials;
            if (userName) userName.textContent = user.username;
        }
        
        if (user.email && userEmail) {
            userEmail.textContent = user.email;
        }
    }
}

// Export the Sidebar class
window.Sidebar = Sidebar;