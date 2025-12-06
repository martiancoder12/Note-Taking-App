/**
 * DATABASE CONFIGURATION MODULE
 * 
 * This file handles the connection to MongoDB using Mongoose.
 * Mongoose is an ODM (Object Data Modeling) library that provides:
 * - Schema definition for our data
 * - Built-in validation
 * - Query building helpers
 * - Business logic hooks (middleware)
 */

const mongoose = require('mongoose');

/**
 * connectDB Function
 * 
 * Purpose: Establishes a connection to MongoDB database
 * 
 * How it works:
 * 1. Reads the MONGO_URI from environment variables (.env file)
 * 2. Attempts to connect using mongoose.connect()
 * 3. Logs success or error messages
 * 4. Exits the process if connection fails
 * 
 * This is an async function because database connections take time
 * and we don't want to block the rest of our code while waiting
 */
const connectDB = async () => {
  try {
    // Attempt to connect to MongoDB
    // The await keyword pauses execution until the connection is established
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // If successful, log the host we're connected to
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
  } catch (error) {
    // If connection fails, log the error message
    console.error(`Error: ${error.message}`);
    
    // Exit the process with failure code (1)
    // This prevents the app from running without a database connection
    process.exit(1);
  }
};

// Export the function so we can use it in server.js
module.exports = connectDB;
