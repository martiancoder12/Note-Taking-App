/**
 * FRONTEND JAVASCRIPT - app.js
 * 
 * This file contains ALL the frontend logic for our note-taking app:
 * 
 * 1. Authentication (login, register, logout)
 * 2. Note CRUD operations (create, read, update, delete)
 * 3. UI interactions (form toggles, modals, toasts)
 * 4. API communication
 * 5. Token management
 * 
 * Structure:
 * - Utility Functions
 * - API Functions
 * - UI Functions
 * - Event Listeners
 * - Dashboard Initialization
 */

// ============================================
// CONFIGURATION
// ============================================

/**
 * API Base URL
 * 
 * All API calls will be prefixed with this
 * Since we're using Option 3 (backend serves frontend),
 * the API is on the same origin
 */
const API_URL = '/api';

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get authentication token from localStorage
 * 
 * localStorage is a browser API that stores data persistently
 * Data persists even after closing the browser
 * 
 * @returns {string|null} - JWT token or null if not found
 */
function getToken() {
  return localStorage.getItem('token');
}

/**
 * Save authentication token to localStorage
 * 
 * @param {string} token - JWT token to store
 */
function saveToken(token) {
  localStorage.setItem('token', token);
}

/**
 * Remove token from localStorage (logout)
 */
function removeToken() {
  localStorage.removeItem('token');
}

/**
 * Format date to readable string
 * 
 * @param {string} dateString - ISO date string from database
 * @returns {string} - Formatted date
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return date.toLocaleDateString('en-US', options);
}

/**
 * Show toast notification
 * 
 * Toast = brief message that appears and disappears automatically
 * 
 * @param {string} message - Message to display
 * @param {number} duration - How long to show (milliseconds)
 */
function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  
  if (toast && toastMessage) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    // Hide after duration
    setTimeout(() => {
      toast.classList.remove('show');
    }, duration);
  }
}

/**
 * Show error message in a specific element
 * 
 * @param {string} elementId - ID of error message element
 * @param {string} message - Error message to display
 */
function showError(elementId, message) {
  const errorElement = document.getElementById(elementId);
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.classList.add('show');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      errorElement.classList.remove('show');
    }, 5000);
  }
}

// ============================================
// API FUNCTIONS
// ============================================

/**
 * Make authenticated API request
 * 
 * This is a wrapper around fetch() that automatically:
 * 1. Adds the Authorization header with JWT token
 * 2. Sets Content-Type to JSON
 * 3. Handles errors consistently
 * 
 * @param {string} endpoint - API endpoint (e.g., '/notes')
 * @param {object} options - Fetch options (method, body, etc.)
 * @returns {Promise<object>} - Response data
 */
async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  
  // Default headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  // Add Authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    // Make the fetch request
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });
    
    // Parse JSON response
    const data = await response.json();
    
    // Check if request was successful
    if (!response.ok) {
      // If token is invalid (401), redirect to login
      if (response.status === 401) {
        removeToken();
        window.location.href = '/';
        throw new Error('Session expired. Please log in again.');
      }
      
      // Throw error with message from server
      throw new Error(data.message || 'Something went wrong');
    }
    
    return data;
    
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

/**
 * Register new user
 * 
 * @param {object} userData - User data (name, email, password)
 * @returns {Promise<object>} - Response with token and user
 */
async function register(userData) {
  return await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData)
  });
}

/**
 * Login user
 * 
 * @param {object} credentials - Login credentials (email, password)
 * @returns {Promise<object>} - Response with token and user
 */
async function login(credentials) {
  return await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  });
}

/**
 * Get current user data
 * 
 * @returns {Promise<object>} - Current user data
 */
async function getCurrentUser() {
  return await apiRequest('/auth/me');
}

// ============================================
// NOTE CRUD FUNCTIONS
// ============================================

/**
 * Get all notes for current user
 * 
 * @returns {Promise<object>} - Response with notes array
 */
async function getNotes() {
  return await apiRequest('/notes');
}

/**
 * Create new note
 * 
 * @param {object} noteData - Note data (title, content)
 * @returns {Promise<object>} - Created note
 */
async function createNote(noteData) {
  return await apiRequest('/notes', {
    method: 'POST',
    body: JSON.stringify(noteData)
  });
}

/**
 * Update existing note
 * 
 * @param {string} noteId - ID of note to update
 * @param {object} noteData - Updated note data
 * @returns {Promise<object>} - Updated note
 */
async function updateNote(noteId, noteData) {
  return await apiRequest(`/notes/${noteId}`, {
    method: 'PUT',
    body: JSON.stringify(noteData)
  });
}

/**
 * Delete note
 * 
 * @param {string} noteId - ID of note to delete
 * @returns {Promise<object>} - Confirmation response
 */
async function deleteNote(noteId) {
  return await apiRequest(`/notes/${noteId}`, {
    method: 'DELETE'
  });
}

// ============================================
// UI FUNCTIONS - Login/Register Page
// ============================================

/**
 * Toggle between login and register forms
 */
function setupFormToggles() {
  const showRegisterBtn = document.getElementById('showRegister');
  const showLoginBtn = document.getElementById('showLogin');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  
  if (showRegisterBtn) {
    showRegisterBtn.addEventListener('click', (e) => {
      e.preventDefault();
      loginForm.classList.remove('active');
      registerForm.classList.add('active');
    });
  }
  
  if (showLoginBtn) {
    showLoginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      registerForm.classList.remove('active');
      loginForm.classList.add('active');
    });
  }
}

/**
 * Handle login form submission
 */
function setupLoginForm() {
  const loginForm = document.getElementById('login');
  
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Get form data
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      
      // Get submit button to show loading state
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      
      try {
        // Show loading state
        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing in...';
        
        // Call login API
        const response = await login({ email, password });
        
        // Save token to localStorage
        saveToken(response.token);
        
        // Redirect to dashboard
        window.location.href = '/dashboard.html';
        
      } catch (error) {
        // Show error message
        showError('loginError', error.message);
        
        // Reset button
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }
}

/**
 * Handle registration form submission
 */
function setupRegisterForm() {
  const registerForm = document.getElementById('register');
  
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Get form data
      const name = document.getElementById('registerName').value;
      const email = document.getElementById('registerEmail').value;
      const password = document.getElementById('registerPassword').value;
      
      // Get submit button
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      
      try {
        // Show loading state
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating account...';
        
        // Call register API
        const response = await register({ name, email, password });
        
        // Save token
        saveToken(response.token);
        
        // Redirect to dashboard
        window.location.href = '/dashboard.html';
        
      } catch (error) {
        // Show error message
        showError('registerError', error.message);
        
        // Reset button
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }
}

// ============================================
// UI FUNCTIONS - Dashboard
// ============================================

/**
 * Load and display user's name
 */
async function loadUserInfo() {
  try {
    const response = await getCurrentUser();
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
      userNameElement.textContent = response.user.name;
    }
  } catch (error) {
    console.error('Error loading user info:', error);
  }
}

/**
 * Load and display all notes
 */
async function loadNotes() {
  const loadingState = document.getElementById('loadingState');
  const emptyState = document.getElementById('emptyState');
  const notesGrid = document.getElementById('notesGrid');
  const notesCount = document.getElementById('notesCount');
  
  try {
    // Show loading state
    loadingState.style.display = 'block';
    emptyState.style.display = 'none';
    notesGrid.style.display = 'none';
    
    // Fetch notes from API
    const response = await getNotes();
    const notes = response.notes;
    
    // Hide loading state
    loadingState.style.display = 'none';
    
    // Update notes count
    notesCount.textContent = `${notes.length} note${notes.length !== 1 ? 's' : ''}`;
    
    // Check if user has notes
    if (notes.length === 0) {
      // Show empty state
      emptyState.style.display = 'block';
    } else {
      // Show notes grid
      notesGrid.style.display = 'grid';
      
      // Clear existing notes
      notesGrid.innerHTML = '';
      
      // Create note cards
      notes.forEach(note => {
        const noteCard = createNoteCard(note);
        notesGrid.appendChild(noteCard);
      });
    }
    
  } catch (error) {
    console.error('Error loading notes:', error);
    loadingState.style.display = 'none';
    showToast('Error loading notes. Please refresh the page.');
  }
}

/**
 * Create HTML element for a note card
 * 
 * @param {object} note - Note data
 * @returns {HTMLElement} - Note card element
 */
function createNoteCard(note) {
  // Create card container
  const card = document.createElement('div');
  card.className = 'note-card';
  card.dataset.noteId = note._id;
  
  // Create card HTML
  card.innerHTML = `
    <div class="note-card-header">
      <h3 class="note-title">${escapeHtml(note.title)}</h3>
      <div class="note-actions">
        <button class="note-action-btn edit-btn" title="Edit note" data-note-id="${note._id}">
          ✏️
        </button>
        <button class="note-action-btn delete-btn" title="Delete note" data-note-id="${note._id}">
          🗑️
        </button>
      </div>
    </div>
    <p class="note-content">${escapeHtml(note.content)}</p>
    <small class="note-date">${formatDate(note.createdAt)}</small>
  `;
  
  // Add event listeners for edit and delete buttons
  const editBtn = card.querySelector('.edit-btn');
  const deleteBtn = card.querySelector('.delete-btn');
  
  editBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent card click event
    handleEditNote(note);
  });
  
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    handleDeleteNote(note._id);
  });
  
  return card;
}

/**
 * Escape HTML to prevent XSS attacks
 * 
 * XSS = Cross-Site Scripting
 * If user enters <script>alert('hack')</script> as a title,
 * we don't want it to execute! We escape it to display as text.
 * 
 * @param {string} text - Text to escape
 * @returns {string} - Escaped text
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Handle note form submission (create or update)
 */
function setupNoteForm() {
  const noteForm = document.getElementById('noteForm');
  
  if (noteForm) {
    noteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Get form values
      const title = document.getElementById('noteTitle').value.trim();
      const content = document.getElementById('noteContent').value.trim();
      const editNoteId = document.getElementById('editNoteId').value;
      
      // Validate
      if (!title || !content) {
        showToast('Please fill in both title and content');
        return;
      }
      
      // Get submit button
      const submitBtn = noteForm.querySelector('button[type="submit"]');
      const formBtnText = document.getElementById('formBtnText');
      const originalText = formBtnText.textContent;
      
      try {
        // Show loading state
        submitBtn.disabled = true;
        formBtnText.textContent = editNoteId ? 'Updating...' : 'Adding...';
        
        if (editNoteId) {
          // Update existing note
          await updateNote(editNoteId, { title, content });
          showToast('Note updated successfully!');
        } else {
          // Create new note
          await createNote({ title, content });
          showToast('Note created successfully!');
        }
        
        // Reset form
        noteForm.reset();
        document.getElementById('editNoteId').value = '';
        formBtnText.textContent = 'Add Note';
        document.getElementById('cancelEditBtn').style.display = 'none';
        
        // Reload notes
        await loadNotes();
        
      } catch (error) {
        console.error('Error saving note:', error);
        showToast('Error saving note: ' + error.message);
      } finally {
        // Reset button
        submitBtn.disabled = false;
        formBtnText.textContent = originalText;
      }
    });
  }
}

/**
 * Handle editing a note
 * 
 * @param {object} note - Note to edit
 */
function handleEditNote(note) {
  // Populate form with note data
  document.getElementById('noteTitle').value = note.title;
  document.getElementById('noteContent').value = note.content;
  document.getElementById('editNoteId').value = note._id;
  
  // Update button text
  document.getElementById('formBtnText').textContent = 'Update Note';
  
  // Show cancel button
  document.getElementById('cancelEditBtn').style.display = 'block';
  
  // Scroll to form
  document.querySelector('.note-form-section').scrollIntoView({ 
    behavior: 'smooth' 
  });
}

/**
 * Setup cancel edit button
 */
function setupCancelEdit() {
  const cancelBtn = document.getElementById('cancelEditBtn');
  
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      // Reset form
      document.getElementById('noteForm').reset();
      document.getElementById('editNoteId').value = '';
      document.getElementById('formBtnText').textContent = 'Add Note';
      cancelBtn.style.display = 'none';
    });
  }
}

/**
 * Handle deleting a note
 * 
 * @param {string} noteId - ID of note to delete
 */
function handleDeleteNote(noteId) {
  const modal = document.getElementById('deleteModal');
  const confirmBtn = document.getElementById('confirmDeleteBtn');
  const cancelBtn = document.getElementById('cancelDeleteBtn');
  
  // Show modal
  modal.classList.add('show');
  
  // Store noteId on confirm button
  confirmBtn.dataset.noteId = noteId;
  
  // Setup cancel button
  cancelBtn.onclick = () => {
    modal.classList.remove('show');
  };
  
  // Close modal when clicking outside
  modal.onclick = (e) => {
    if (e.target === modal) {
      modal.classList.remove('show');
    }
  };
}

/**
 * Setup delete confirmation
 */
function setupDeleteConfirmation() {
  const confirmBtn = document.getElementById('confirmDeleteBtn');
  
  if (confirmBtn) {
    confirmBtn.addEventListener('click', async () => {
      const noteId = confirmBtn.dataset.noteId;
      const modal = document.getElementById('deleteModal');
      
      try {
        // Disable button
        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Deleting...';
        
        // Delete note
        await deleteNote(noteId);
        
        // Hide modal
        modal.classList.remove('show');
        
        // Show success message
        showToast('Note deleted successfully!');
        
        // Reload notes
        await loadNotes();
        
      } catch (error) {
        console.error('Error deleting note:', error);
        showToast('Error deleting note: ' + error.message);
      } finally {
        // Reset button
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Delete';
      }
    });
  }
}

/**
 * Setup logout button
 */
function setupLogout() {
  const logoutBtn = document.getElementById('logoutBtn');
  
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      // Remove token
      removeToken();
      
      // Redirect to login page
      window.location.href = '/';
    });
  }
}

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize dashboard
 * 
 * This function is called when dashboard.html loads
 * It sets up all event listeners and loads initial data
 */
async function initDashboard() {
  // Setup all event listeners
  setupNoteForm();
  setupCancelEdit();
  setupDeleteConfirmation();
  setupLogout();
  
  // Load initial data
  await loadUserInfo();
  await loadNotes();
}

/**
 * Initialize login/register page
 * 
 * This runs when index.html loads
 */
function initAuthPage() {
  setupFormToggles();
  setupLoginForm();
  setupRegisterForm();
}

// ============================================
// AUTO-INITIALIZE
// ============================================

/**
 * Automatically initialize the correct page when DOM loads
 * 
 * DOMContentLoaded fires when HTML is fully parsed
 * This ensures all elements exist before we try to access them
 */
document.addEventListener('DOMContentLoaded', () => {
  // Check which page we're on
  if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
    // Login/Register page
    initAuthPage();
  }
  // Dashboard initialization is handled by inline script in dashboard.html
  // This is because we need to check authentication before initializing
});

/**
 * EXPORT FOR DASHBOARD
 * 
 * Make initDashboard available globally so dashboard.html can call it
 */
window.initDashboard = initDashboard;
