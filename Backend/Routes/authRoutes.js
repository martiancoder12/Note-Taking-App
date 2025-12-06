/**
 * AUTHENTICATION ROUTES
 * 
 * This file defines the URL endpoints for authentication:
 * - POST /api/auth/register → Create new account
 * - POST /api/auth/login → Login to existing account
 * - GET /api/auth/me → Get current user info
 * 
 * Routes are like a map that tells Express:
 * "When someone visits THIS URL with THIS HTTP method, run THAT function"
 */

const express = require('express');
const router = express.Router();

// Import controller functions (the actual logic)
const {
  registerUser,
  loginUser,
  getMe
} = require('../controllers/authController');

// Import authentication middleware
const { protect } = require('../middleware/auth');

/**
 * ROUTE DEFINITIONS
 * 
 * Format: router.METHOD('path', [middleware], controller)
 * 
 * - METHOD: HTTP verb (get, post, put, delete, etc.)
 * - path: URL endpoint (relative to the base path set in server.js)
 * - middleware (optional): Functions that run before the controller
 * - controller: The function that handles the request
 */

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 * 
 * Flow: Request → registerUser controller → Response
 */
router.post('/register', registerUser);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 * 
 * Flow: Request → loginUser controller → Response
 */
router.post('/login', loginUser);

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged-in user
 * @access  Private
 * 
 * Flow: Request → protect middleware → getMe controller → Response
 *                      ↓
 *              (verifies token & attaches user to req)
 * 
 * The 'protect' middleware runs BEFORE getMe
 * It verifies the JWT token and adds req.user
 */
router.get('/me', protect, getMe);

/**
 * EXPORT ROUTER
 * 
 * This router will be mounted in server.js at '/api/auth'
 * So the full URLs become:
 * - POST http://localhost:5000/api/auth/register
 * - POST http://localhost:5000/api/auth/login
 * - GET http://localhost:5000/api/auth/me
 */
module.exports = router;
