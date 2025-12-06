/**
 * NOTE CONTROLLER
 * 
 * This file contains all the business logic for CRUD operations on notes:
 * - CREATE: Add new notes
 * - READ: Get all notes or a single note
 * - UPDATE: Edit existing notes
 * - DELETE: Remove notes
 * 
 * All routes here are PROTECTED - meaning users must be authenticated
 * The 'protect' middleware ensures req.user exists before these functions run
 */

const Note = require('../models/Note');
const Joi = require('joi');

/**
 * VALIDATION SCHEMAS
 * 
 * Define what data is acceptable for creating/updating notes
 */

// Schema for creating new notes (title and content required)
const createNoteSchema = Joi.object({
  title: Joi.string()
    .max(100)
    .required()
    .messages({
      'string.max': 'Title cannot exceed 100 characters',
      'any.required': 'Title is required'
    }),
  content: Joi.string()
    .max(5000)
    .required()
    .messages({
      'string.max': 'Content cannot exceed 5000 characters',
      'any.required': 'Content is required'
    })
});

// Schema for updating notes (both fields optional - user might only change title or content)
const updateNoteSchema = Joi.object({
  title: Joi.string()
    .max(100)
    .messages({
      'string.max': 'Title cannot exceed 100 characters'
    }),
  content: Joi.string()
    .max(5000)
    .messages({
      'string.max': 'Content cannot exceed 5000 characters'
    })
});

/**
 * @route   GET /api/notes
 * @desc    Get all notes for the logged-in user
 * @access  Private (requires authentication)
 * 
 * Returns all notes that belong to the current user, sorted by most recent first
 */
const getNotes = async (req, res) => {
  try {
    /**
     * Find all notes where 'user' field matches the logged-in user's ID
     * 
     * req.user._id comes from the protect middleware
     * .sort({ createdAt: -1 }) sorts by creation date, newest first (-1 = descending)
     * 
     * Why filter by user?
     * - Security: Users should only see their own notes
     * - Privacy: Other users' notes should be inaccessible
     */
    const notes = await Note.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    /**
     * Send response with notes array
     * Even if no notes exist, we send an empty array []
     */
    res.status(200).json({
      success: true,
      count: notes.length,
      notes
    });

  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching notes'
    });
  }
};

/**
 * @route   GET /api/notes/:id
 * @desc    Get a single note by ID
 * @access  Private
 * 
 * Returns one specific note if:
 * 1. The note exists
 * 2. The note belongs to the logged-in user
 */
const getNote = async (req, res) => {
  try {
    /**
     * req.params.id comes from the URL parameter
     * Example: GET /api/notes/507f1f77bcf86cd799439011
     *          req.params.id = "507f1f77bcf86cd799439011"
     */
    const note = await Note.findById(req.params.id);

    // Check if note exists
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    /**
     * AUTHORIZATION CHECK
     * 
     * Make sure the note belongs to the current user
     * note.user is an ObjectId, req.user._id is also an ObjectId
     * We convert both to strings to compare them
     * 
     * Why? Security! Without this check, users could access other users' notes
     * by guessing or finding note IDs
     */
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this note'
      });
    }

    // If everything checks out, send the note
    res.status(200).json({
      success: true,
      note
    });

  } catch (error) {
    console.error('Get note error:', error);
    
    // Handle invalid MongoDB ID format
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error fetching note'
    });
  }
};

/**
 * @route   POST /api/notes
 * @desc    Create a new note
 * @access  Private
 * 
 * Process:
 * 1. Validate title and content
 * 2. Create note with logged-in user as owner
 * 3. Return the created note
 */
const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    /**
     * STEP 1: Validate input data
     */
    const { error } = createNoteSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    /**
     * STEP 2: Create note
     * 
     * We add the user field from req.user._id
     * This establishes ownership - this note belongs to this user
     */
    const note = await Note.create({
      title,
      content,
      user: req.user._id  // Associate note with current user
    });

    /**
     * STEP 3: Send response with created note
     * 
     * 201 = Created (successful resource creation)
     */
    res.status(201).json({
      success: true,
      note
    });

  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating note'
    });
  }
};

/**
 * @route   PUT /api/notes/:id
 * @desc    Update a note
 * @access  Private
 * 
 * Process:
 * 1. Validate incoming data
 * 2. Find note and verify ownership
 * 3. Update note with new data
 * 4. Return updated note
 */
const updateNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    /**
     * STEP 1: Validate input
     * At least one field (title or content) should be provided
     */
    const { error } = updateNoteSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    // Check that at least one field is being updated
    if (!title && !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title or content to update'
      });
    }

    /**
     * STEP 2: Find the note
     */
    let note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    /**
     * STEP 3: Verify ownership
     * Users can only update their own notes
     */
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this note'
      });
    }

    /**
     * STEP 4: Update the note
     * 
     * findByIdAndUpdate() options:
     * - new: true → Return the UPDATED document (not the old one)
     * - runValidators: true → Run schema validation on update
     * 
     * We only update fields that were provided in req.body
     */
    note = await Note.findByIdAndUpdate(
      req.params.id,
      { title, content },  // Fields to update
      { new: true, runValidators: true }  // Options
    );

    res.status(200).json({
      success: true,
      note
    });

  } catch (error) {
    console.error('Update note error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error updating note'
    });
  }
};

/**
 * @route   DELETE /api/notes/:id
 * @desc    Delete a note
 * @access  Private
 * 
 * Process:
 * 1. Find note and verify it exists
 * 2. Verify user owns the note
 * 3. Delete the note
 * 4. Confirm deletion
 */
const deleteNote = async (req, res) => {
  try {
    /**
     * STEP 1: Find the note
     */
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    /**
     * STEP 2: Verify ownership
     * Security check: Only the owner can delete their notes
     */
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this note'
      });
    }

    /**
     * STEP 3: Delete the note
     * 
     * deleteOne() removes the document from the database
     * Alternative: note.remove() (older method)
     */
    await note.deleteOne();

    /**
     * STEP 4: Confirm deletion
     * 
     * 200 = Success
     * We send back the ID of the deleted note for frontend reference
     */
    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
      noteId: req.params.id
    });

  } catch (error) {
    console.error('Delete note error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error deleting note'
    });
  }
};

/**
 * EXPORTS
 * 
 * Export all CRUD functions to use in routes
 */
module.exports = {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote
};
