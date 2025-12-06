/**
 * USER MODEL
 * 
 * This file defines the structure (schema) of a User in our database.
 * Think of it as a blueprint that tells MongoDB what fields each user should have,
 * what type of data they contain, and what rules they must follow.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * USER SCHEMA DEFINITION
 * 
 * A schema is like a template that defines:
 * - What fields a document should have (name, email, password)
 * - What type of data each field contains (String, Number, Date, etc.)
 * - Validation rules (required, unique, min length, etc.)
 * - Default values
 */
const userSchema = new mongoose.Schema(
  {
    // NAME FIELD
    name: {
      type: String,                    // Must be text
      required: [true, 'Please add a name'],  // Cannot be empty
      trim: true,                      // Removes whitespace from both ends
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters']
    },

    // EMAIL FIELD
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,                    // No two users can have the same email
      trim: true,
      lowercase: true,                 // Converts email to lowercase before saving
      match: [                         // Validates email format using regex
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email'
      ]
    },

    // PASSWORD FIELD
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false                    // Don't return password in queries by default
                                       // (for security - we don't want to accidentally send passwords to frontend)
    }
  },
  {
    // TIMESTAMPS
    // Automatically adds 'createdAt' and 'updatedAt' fields to every user document
    timestamps: true
  }
);

/**
 * PRE-SAVE MIDDLEWARE (Hook)
 * 
 * This function runs BEFORE a user document is saved to the database.
 * 
 * Purpose: Hash (encrypt) the password before storing it
 * 
 * Why? Storing plain-text passwords is a security risk. If someone gains
 * access to our database, they could see all user passwords. Hashing converts
 * the password into an unreadable string that can't be reversed.
 * 
 * Example: "myPassword123" becomes "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"
 */
userSchema.pre('save', async function(next) {
  // Check if password was modified (or is new)
  // If password wasn't changed, skip hashing (prevents re-hashing already hashed passwords)
  if (!this.isModified('password')) {
    return next();
  }

  // Generate a "salt" - random data that makes the hash unique
  // The number 10 is the "cost factor" - higher = more secure but slower
  const salt = await bcrypt.genSalt(10);
  
  // Hash the password using the salt
  // 'this' refers to the user document being saved
  this.password = await bcrypt.hash(this.password, salt);
  
  // Continue with the save operation
  next();
});

/**
 * INSTANCE METHOD: matchPassword
 * 
 * This is a custom method we can call on any user document.
 * 
 * Purpose: Compare a plain-text password with the hashed password in database
 * 
 * Usage: const isMatch = await user.matchPassword('userEnteredPassword');
 * 
 * How it works:
 * - Takes the password the user entered during login
 * - Compares it with the hashed password stored in database
 * - Returns true if they match, false if they don't
 * 
 * bcrypt.compare() is smart - it uses the same salt that was used during hashing
 * to verify the password without ever decrypting the stored hash
 */
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * CREATE THE MODEL
 * 
 * This converts our schema into a model we can actually use.
 * 
 * 'User' is the name of the collection in MongoDB (will be stored as 'users')
 * userSchema is the blueprint we defined above
 * 
 * Now we can do things like:
 * - User.create({ name: 'John', email: 'john@email.com', password: '123456' })
 * - User.findById(id)
 * - User.findOne({ email: 'john@email.com' })
 */
const User = mongoose.model('User', userSchema);

// Export the model so we can use it in other files (like controllers)
module.exports = User;
