/**
 * SERVER.JS - Main Entry Point
 * 
 * This is the heart of our application. It:
 * 1. Loads environment variables
 * 2. Connects to MongoDB
 * 3. Initializes Express server
 * 4. Sets up middleware
 * 5. Defines routes
 * 6. Serves frontend files
 * 7. Starts listening for requests
 * 
 * Think of this as the conductor of an orchestra - it brings all the pieces together
 */

// Load environment variables from .env file FIRST
// This must be at the very top so other modules can access process.env
require('dotenv').config();

const express = require('express');
const path = require('path');
const connectDB = require('./config/db');

/**
 * STEP 1: Connect to MongoDB
 * 
 * We do this before starting the server because we need the database
 * to be ready before accepting requests
 */
connectDB();

/**
 * STEP 2: Initialize Express Application
 * 
 * express() creates an instance of an Express application
 * Think of 'app' as your web server object
 */
const app = express();

/**
 * STEP 3: Middleware Setup
 * 
 * Middleware are functions that process requests BEFORE they reach your routes
 * They run in the order you define them (top to bottom)
 */

/**
 * Body Parser Middleware
 * 
 * express.json() parses incoming requests with JSON payloads
 * Without this, req.body would be undefined!
 * 
 * Example: When frontend sends { "title": "My Note" }
 * This middleware converts it to a JavaScript object we can use
 */
app.use(express.json());

/**
 * URL-Encoded Parser Middleware
 * 
 * Parses data from HTML forms
 * extended: true allows for rich objects and arrays
 */
app.use(express.urlencoded({ extended: true }));

/**
 * STEP 4: Serve Static Frontend Files
 * 
 * express.static() serves static files (HTML, CSS, JS, images)
 * We tell Express that our frontend files are in the 'frontend' folder
 * 
 * This means:
 * - GET / → serves frontend/index.html
 * - GET /dashboard.html → serves frontend/dashboard.html
 * - GET /styles.css → serves frontend/styles.css
 * - GET /app.js → serves frontend/app.js
 * 
 * This is Option 3 from our earlier discussion - one server serving both!
 */
app.use(express.static(path.join(__dirname, 'frontend')));

/**
 * STEP 5: API Routes
 * 
 * Mount our route modules at specific base paths
 * 
 * All requests to /api/auth/* will be handled by authRoutes
 * All requests to /api/notes/* will be handled by noteRoutes
 */
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/notes', require('./routes/noteRoutes'));

/**
 * STEP 6: Root Route (Optional)
 * 
 * Explicitly serve index.html for the root path
 * This ensures / always returns the login page
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

/**
 * STEP 7: 404 Handler (Optional but helpful)
 * 
 * Catch any routes that don't match our API or static files
 * This runs AFTER all other routes
 * 
 * Why? If someone visits /api/invalid or a non-existent endpoint,
 * we send a clear error message instead of an HTML page
 */
app.use((req, res, next) => {
  // Only handle API routes with 404 JSON response
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      success: false,
      message: 'API endpoint not found'
    });
  }
  // For non-API routes, let the static file handler take care of it
  next();
});

/**
 * STEP 8: Global Error Handler (Optional but professional)
 * 
 * Catches any errors that weren't handled in route controllers
 * Express automatically calls this when errors occur
 */
app.use((err, req, res, next) => {
  console.error('Global error handler:', err.stack);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Something went wrong!',
    // Only show stack trace in development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

/**
 * STEP 9: Start the Server
 * 
 * Get port from environment variable or default to 5000
 * process.env.PORT allows deployment platforms (like Heroku) to set the port
 */
const PORT = process.env.PORT || 5000;

/**
 * app.listen() starts the server and begins listening for requests
 * 
 * Callback function runs when server successfully starts
 */
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   🚀 Server Running!                   ║
║                                        ║
║   Environment: ${process.env.NODE_ENV || 'development'}                 ║
║   Port: ${PORT}                            ║
║                                        ║
║   URLs:                                ║
║   • Frontend:  http://localhost:${PORT}    ║
║   • API Docs:  http://localhost:${PORT}/api║
║                                        ║
║   Press Ctrl+C to stop                 ║
╚════════════════════════════════════════╝
  `);
});

/**
 * GRACEFUL SHUTDOWN
 * 
 * Handle server shutdown properly when user presses Ctrl+C
 * This closes database connections cleanly
 */
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});

/**
 * HOW EVERYTHING CONNECTS
 * 
 * Request Flow Example: Creating a Note
 * 
 * 1. User fills form in dashboard.html and clicks "Add Note"
 * 2. Frontend JavaScript (app.js) sends POST request:
 *    POST http://localhost:5000/api/notes
 *    Headers: { Authorization: 'Bearer <token>' }
 *    Body: { title: "My Note", content: "Note content" }
 * 
 * 3. Request hits server.js
 * 4. express.json() middleware parses the JSON body
 * 5. Route matching: /api/notes → noteRoutes
 * 6. In noteRoutes: POST / → protect middleware → createNote controller
 * 7. protect middleware:
 *    - Extracts token from Authorization header
 *    - Verifies token is valid
 *    - Finds user and attaches to req.user
 * 8. createNote controller:
 *    - Validates title and content
 *    - Creates note in database
 *    - Returns success response with note data
 * 9. Response travels back to frontend
 * 10. app.js receives response and updates UI
 * 
 * Beautiful, isn't it? 🎭
 */
