/**
 * NOTE MODEL
 * 
 * This file defines the structure (schema) of a Note in our database.
 * Each note belongs to a specific user and contains a title and content.
 */

const mongoose = require('mongoose');

/**
 * NOTE SCHEMA DEFINITION
 * 
 * Defines what information each note contains:
 * - title: Short heading for the note
 * - content: The main text/body of the note
 * - user: Reference to which user owns this note (for authentication)
 */
const noteSchema = new mongoose.Schema(
  {
    // TITLE FIELD
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,                      // Remove extra whitespace
      maxlength: [100, 'Title cannot exceed 100 characters']
    },

    // CONTENT FIELD
    content: {
      type: String,
      required: [true, 'Please add content'],
      trim: true,
      maxlength: [5000, 'Content cannot exceed 5000 characters']
    },

    // USER FIELD (Reference/Relationship)
    /**
     * This creates a RELATIONSHIP between Note and User models
     * 
     * Think of it like a foreign key in SQL databases:
     * - Each note "belongs to" one user
     * - The 'ref' tells Mongoose which model this references
     * - We store the user's ObjectId (MongoDB's unique identifier)
     * 
     * This allows us to:
     * 1. Ensure users can only see/edit their own notes
     * 2. Query all notes by a specific user: Note.find({ user: userId })
     * 3. Populate user data: Note.find().populate('user') will include full user details
     */
    user: {
      type: mongoose.Schema.Types.ObjectId,  // Special MongoDB ID type
      required: true,                        // Every note MUST have an owner
      ref: 'User'                            // References the User model
    }
  },
  {
    // TIMESTAMPS
    // Automatically adds 'createdAt' and 'updatedAt' fields
    // Useful for sorting notes by date, showing "last modified" time, etc.
    timestamps: true
  }
);

/**
 * INDEXES
 * 
 * Indexes improve query performance by creating a "lookup table"
 * 
 * Why index the 'user' field?
 * - We frequently query notes by user: Note.find({ user: userId })
 * - Without an index, MongoDB scans every single note (slow)
 * - With an index, MongoDB quickly jumps to relevant notes (fast)
 * 
 * Think of it like an index in a book - instead of reading every page
 * to find "Chapter 5", you look at the index and jump directly to page 42
 */
noteSchema.index({ user: 1 });  // 1 = ascending order

/**
 * ADDITIONAL INDEX: Compound index for user + creation date
 * 
 * This helps when we want to get a user's notes sorted by date:
 * Note.find({ user: userId }).sort({ createdAt: -1 })
 * 
 * Compound indexes optimize queries that filter AND sort
 */
noteSchema.index({ user: 1, createdAt: -1 });

/**
 * CREATE THE MODEL
 * 
 * Convert schema to a working model that we can use to:
 * - Create notes: Note.create({ title, content, user })
 * - Find notes: Note.find({ user: userId })
 * - Update notes: Note.findByIdAndUpdate(noteId, { title, content })
 * - Delete notes: Note.findByIdAndDelete(noteId)
 */
const Note = mongoose.model('Note', noteSchema);

// Export the model for use in controllers
module.exports = Note;
