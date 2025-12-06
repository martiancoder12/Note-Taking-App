/**
 * AUTHENTICATION CONTROLLER
 * 
 * This file contains the business logic for user authentication:
 * - registerUser: Create new user accounts
 * - loginUser: Authenticate existing users
 * - getMe: Get current user's profile
 * 
 * Controllers handle the "what to do" for each route
 * Routes handle the "when to do it" (which URL triggers which controller)
 */

const User = require('../models/User');
const jwt = require('jsonwebtoken');
const Joi = require('joi');

/**
 * HELPER FUNCTION: Generate JWT Token
 * 
 * Purpose: Create a signed token that proves a user is authenticated
 * 
 * What is a JWT (JSON Web Token)?
 * - A secure way to verify user identity without storing sessions on server
 * - Contains: Header (algorithm) + Payload (data) + Signature (verification)
 * - Example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEyMyJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
 * 
 * How it works:
 * 1. We store user's ID in the token payload
 * 2. Sign it with a secret key (only we know)
 * 3. Set expiration time (e.g., 7 days)
 * 4. Send token to frontend, which stores it (localStorage)
 * 5. Frontend sends token with every request to prove identity
 * 6. We verify token signature to ensure it wasn't tampered with
 * 
 * @param {string} id - User's MongoDB _id
 * @returns {string} - Signed JWT token
 */
const generateToken = (id) => {
  return jwt.sign(
    { id },                           // Payload: data to store in token (user ID)
    process.env.JWT_SECRET,           // Secret key: used to sign/verify token
    { expiresIn: process.env.JWT_EXPIRE }  // Expiration: '7d' = 7 days
  );
};

/**
 * VALIDATION SCHEMAS using Joi
 * 
 * Joi is a data validation library that checks if incoming data is correct
 * BEFORE we try to save it to the database or use it.
 * 
 * Why validate?
 * - Prevent bad data from entering our database
 * - Give clear error messages to users
 * - Ensure data consistency
 * - Security: prevent injection attacks
 */

// Registration validation: what we require when creating a new account
const registerSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name cannot exceed 50 characters',
      'any.required': 'Name is required'
    }),
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email',
      'any.required': 'Email is required'
    }),
  password: Joi.string()
    .min(6)
    .required()
    .messages({
      'string.min': 'Password must be at least 6 characters',
      'any.required': 'Password is required'
    })
});

// Login validation: simpler, just email and password
const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email',
      'any.required': 'Email is required'
    }),
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required'
    })
});

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public (anyone can create an account)
 * 
 * Process:
 * 1. Validate incoming data (name, email, password)
 * 2. Check if user already exists
 * 3. Create new user (password gets hashed automatically by User model)
 * 4. Generate JWT token
 * 5. Send back user data + token
 */
const registerUser = async (req, res) => {
  try {
    // Extract data from request body (sent from frontend)
    const { name, email, password } = req.body;

    /**
     * STEP 1: Validate input data
     * 
     * Joi checks if the data meets our requirements
     * If validation fails, it throws an error with details
     */
    const { error } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message  // Human-readable error message
      });
    }

    /**
     * STEP 2: Check if user already exists
     * 
     * We don't want duplicate accounts with the same email
     * findOne() searches for ONE document matching the query
     */
    const userExists = await User.findOne({ email });
    
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    /**
     * STEP 3: Create new user
     * 
     * User.create() does:
     * 1. Creates a new user document
     * 2. Triggers pre-save middleware (hashes password)
     * 3. Saves to database
     * 4. Returns the saved user object
     */
    const user = await User.create({
      name,
      email,
      password  // Will be hashed by pre-save middleware in User model
    });

    /**
     * STEP 4: Generate JWT token
     * 
     * Token proves this user is authenticated
     * Frontend will store this and send it with future requests
     */
    const token = generateToken(user._id);

    /**
     * STEP 5: Send response
     * 
     * 201 = Created (successful resource creation)
     * We send back:
     * - success flag
     * - token (for authentication)
     * - user data (without password)
     */
    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and get token
 * @access  Public
 * 
 * Process:
 * 1. Validate email and password
 * 2. Find user by email
 * 3. Check if password matches (using bcrypt)
 * 4. Generate and send JWT token
 */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    /**
     * STEP 1: Validate input
     */
    const { error } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    /**
     * STEP 2: Find user and include password field
     * 
     * Remember: password has 'select: false' in User model
     * We need to explicitly request it with .select('+password')
     */
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    /**
     * STEP 3: Verify password
     * 
     * matchPassword() is a custom method we defined in User model
     * It uses bcrypt.compare() to check if entered password matches hashed password
     * 
     * Why not show specific error (wrong email vs wrong password)?
     * Security: We don't want to tell attackers which part is wrong
     */
    const isPasswordCorrect = await user.matchPassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    /**
     * STEP 4: Generate token and send response
     * 
     * User is authenticated! Generate token and send it back
     */
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged-in user's data
 * @access  Private (requires authentication)
 * 
 * This route is protected by the 'protect' middleware
 * req.user is populated by the middleware after verifying token
 */
const getMe = async (req, res) => {
  try {
    /**
     * req.user is set by protect middleware
     * It contains the full user object (without password)
     */
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user data'
    });
  }
};

/**
 * EXPORTS
 * 
 * Export all controller functions to use in routes
 */
module.exports = {
  registerUser,
  loginUser,
  getMe
};
