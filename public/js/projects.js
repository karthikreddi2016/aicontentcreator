// Project management functions
const API_URL = '/api';

// Get all projects for the current user
async function getProjects() {
  try {
    const response = await fetch(`${API_URL}/projects`, {
      headers: {
        ...Auth.getAuthHeader()
      }
    });
    
    const data = await response.json();
    
    if (response.ok) {
      return { success: true, data: data.data };
    } else {
      return { success: false, error: data.message || 'Failed to fetch projects' };
    }
  } catch (error) {
    console.error('Get projects error:', error);
    return { success: false, error: 'Network error' };
  }
}

// Create a new project
async function createProject(projectData) {
  try {
    const response = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...Auth.getAuthHeader()
      },
      body: JSON.stringify(projectData)
    });
    
    const data = await response.json();
    
    if (response.ok) {
      return { success: true, data: data.data };
    } else {
      return { success: false, error: data.message || 'Failed to create project' };
    }
  } catch (error) {
    console.error('Create project error:', error);
    return { success: false, error: 'Network error' };
  }
}

// Get a single project by ID
async function getProject(projectId) {
  try {
    const response = await fetch(`${API_URL}/projects/${projectId}`, {
      headers: {
        ...Auth.getAuthHeader()
      }
    });
    
    const data = await response.json();
    
    if (response.ok) {
      return { success: true, data: data.data };
    } else {
      return { success: false, error: data.message || 'Failed to fetch project' };
    }
  } catch (error) {
    console.error('Get project error:', error);
    return { success: false, error: 'Network error' };
  }
}

// Update a project
async function updateProject(projectId, projectData) {
  try {
    const response = await fetch(`${API_URL}/projects/${projectId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...Auth.getAuthHeader()
      },
      body: JSON.stringify(projectData)
    });
    
    const data = await response.json();
    
    if (response.ok) {
      return { success: true, data: data.data };
    } else {
      return { success: false, error: data.message || 'Failed to update project' };
    }
  } catch (error) {
    console.error('Update project error:', error);
    return { success: false, error: 'Network error' };
  }
}

// Delete a project
async function deleteProject(projectId) {
  try {
    const response = await fetch(`${API_URL}/projects/${projectId}`, {
      method: 'DELETE',
      headers: {
        ...Auth.getAuthHeader()
      }
    });
    
    const data = await response.json();
    
    if (response.ok) {
      return { success: true };
    } else {
      return { success: false, error: data.message || 'Failed to delete project' };
    }
  } catch (error) {
    console.error('Delete project error:', error);
    return { success: false, error: 'Network error' };
  }
}

// Export functions
window.Projects = {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject
};