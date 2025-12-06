/**
 * AUTHENTICATION MIDDLEWARE
 * 
 * This file contains middleware that protects routes requiring authentication.
 * 
 * What is middleware?
 * - Functions that execute BETWEEN receiving a request and sending a response
 * - They can modify the request, check conditions, or block access
 * - Think of them as security checkpoints in your application
 * 
 * Flow: Request → Middleware → Route Handler → Response
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * PROTECT MIDDLEWARE
 * 
 * Purpose: Verify that the user is logged in before allowing access to a route
 * 
 * How it works:
 * 1. Check if Authorization header exists in request
 * 2. Extract JWT token from header
 * 3. Verify token is valid and not expired
 * 4. Find user associated with token
 * 5. Attach user to request object (req.user) for use in route handlers
 * 6. If any step fails, return 401 Unauthorized error
 * 
 * Usage in routes:
 * router.get('/notes', protect, getNotes);  ← protect runs first
 *                      ↑
 *                   middleware
 */
const protect = async (req, res, next) => {
  let token;

  /**
   * STEP 1: Check if Authorization header exists and starts with 'Bearer'
   * 
   * Standard format: "Authorization: Bearer <token>"
   * Example: "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   * 
   * req.headers.authorization contains the full header value
   */
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      /**
       * STEP 2: Extract token from header
       * 
       * Split "Bearer <token>" by space and take the second part (the actual token)
       * Example: "Bearer abc123xyz" → ["Bearer", "abc123xyz"] → "abc123xyz"
       */
      token = req.headers.authorization.split(' ')[1];

      /**
       * STEP 3: Verify and decode token
       * 
       * jwt.verify() does two things:
       * 1. Checks if token signature is valid (hasn't been tampered with)
       * 2. Checks if token hasn't expired
       * 3. Decodes the payload (the data we stored in the token)
       * 
       * When we created the token (in authController), we stored the user's ID:
       * jwt.sign({ id: user._id }, secret)
       * 
       * Now we decode it to get that ID back:
       * decoded = { id: '507f1f77bcf86cd799439011' }
       */
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      /**
       * STEP 4: Find user from database using ID from token
       * 
       * .select('-password') means "get all fields EXCEPT password"
       * We don't need the password and shouldn't send it around our app
       * 
       * We attach the user object to req.user so route handlers can access it
       * Example in noteController.js: const userId = req.user._id;
       */
      req.user = await User.findById(decoded.id).select('-password');

      /**
       * STEP 5: Call next() to continue to the route handler
       * 
       * next() tells Express: "This middleware is done, move to the next function"
       * In our case, it moves to the actual route handler (like getNotes)
       */
      next();

    } catch (error) {
      /**
       * ERROR HANDLING: Token verification failed
       * 
       * Common reasons:
       * - Token expired
       * - Token was tampered with (invalid signature)
       * - Token format is wrong
       * - Secret key doesn't match
       */
      console.error('Token verification failed:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed'
      });
    }
  }

  /**
   * NO TOKEN PROVIDED
   * 
   * If there's no Authorization header at all, block access
   */
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided'
    });
  }
};

/**
 * EXPORTS
 * 
 * Export the middleware so we can use it in route files:
 * 
 * Example in noteRoutes.js:
 * const { protect } = require('../middleware/auth');
 * router.get('/api/notes', protect, getNotes);
 *                          ↑
 *                    runs before getNotes
 */
module.exports = { protect };
