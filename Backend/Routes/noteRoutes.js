/**
 * NOTE ROUTES
 * 
 * This file defines the URL endpoints for note operations (CRUD):
 * - GET /api/notes → Get all user's notes
 * - GET /api/notes/:id → Get single note
 * - POST /api/notes → Create new note
 * - PUT /api/notes/:id → Update note
 * - DELETE /api/notes/:id → Delete note
 * 
 * ALL routes here are PROTECTED - users must be authenticated
 */

const express = require('express');
const router = express.Router();

// Import note controller functions
const {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote
} = require('../controllers/noteController');

// Import authentication middleware
const { protect } = require('../middleware/auth');

/**
 * ROUTE DEFINITIONS
 * 
 * Notice: ALL routes use 'protect' middleware
 * This ensures only authenticated users can access notes
 */

/**
 * @route   GET /api/notes
 * @desc    Get all notes for logged-in user
 * @access  Private
 * 
 * Flow: Request → protect → getNotes → Response
 */
router.get('/', protect, getNotes);

/**
 * @route   GET /api/notes/:id
 * @desc    Get single note by ID
 * @access  Private
 * 
 * :id is a URL parameter (dynamic part of URL)
 * Example: GET /api/notes/507f1f77bcf86cd799439011
 *          req.params.id = "507f1f77bcf86cd799439011"
 * 
 * Flow: Request → protect → getNote → Response
 */
router.get('/:id', protect, getNote);

/**
 * @route   POST /api/notes
 * @desc    Create new note
 * @access  Private
 * 
 * Expected request body:
 * {
 *   "title": "My Note Title",
 *   "content": "Note content here..."
 * }
 * 
 * Flow: Request → protect → createNote → Response
 */
router.post('/', protect, createNote);

/**
 * @route   PUT /api/notes/:id
 * @desc    Update note
 * @access  Private
 * 
 * PUT is typically used for full updates (replacing entire resource)
 * Here we allow partial updates (can update just title or just content)
 * 
 * Expected request body (all fields optional):
 * {
 *   "title": "Updated Title",
 *   "content": "Updated content..."
 * }
 * 
 * Flow: Request → protect → updateNote → Response
 */
router.put('/:id', protect, updateNote);

/**
 * @route   DELETE /api/notes/:id
 * @desc    Delete note
 * @access  Private
 * 
 * Flow: Request → protect → deleteNote → Response
 */
router.delete('/:id', protect, deleteNote);

/**
 * ALTERNATIVE ROUTING SYNTAX
 * 
 * You can also chain routes that share the same path:
 * 
 * router.route('/')
 *   .get(protect, getNotes)
 *   .post(protect, createNote);
 * 
 * router.route('/:id')
 *   .get(protect, getNote)
 *   .put(protect, updateNote)
 *   .delete(protect, deleteNote);
 * 
 * Both syntaxes do the same thing - use whichever you find more readable!
 */

/**
 * EXPORT ROUTER
 * 
 * This router will be mounted in server.js at '/api/notes'
 * So the full URLs become:
 * - GET http://localhost:5000/api/notes
 * - GET http://localhost:5000/api/notes/507f1f77bcf86cd799439011
 * - POST http://localhost:5000/api/notes
 * - PUT http://localhost:5000/api/notes/507f1f77bcf86cd799439011
 * - DELETE http://localhost:5000/api/notes/507f1f77bcf86cd799439011
 */
module.exports = router;
