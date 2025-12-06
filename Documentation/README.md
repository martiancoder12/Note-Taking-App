# 📝 NoteMaster - Full-Stack Note-Taking Application

A modern, full-stack note-taking application built with Node.js, Express, MongoDB, and vanilla JavaScript. Features user authentication, CRUD operations, and a clean, responsive interface.

## 🎯 Project Overview

This project demonstrates a complete full-stack web application with:
- **Backend**: RESTful API built with Node.js and Express
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Frontend**: Vanilla HTML, CSS, and JavaScript
- **Architecture**: MVC pattern with organized folder structure

## ✨ Features

- **User Authentication**
  - Secure registration and login
  - Password hashing with bcrypt
  - JWT-based session management
  - Protected routes

- **Note Management**
  - Create, read, update, and delete notes
  - User-specific notes (users can only see/edit their own notes)
  - Real-time UI updates
  - Responsive note cards

- **User Experience**
  - Clean, modern interface
  - Toast notifications for actions
  - Confirmation modals for destructive actions
  - Loading states and error handling
  - Mobile-responsive design

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **Joi** - Data validation
- **dotenv** - Environment variables

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling (with CSS variables)
- **JavaScript (ES6+)** - Frontend logic
- **Fetch API** - HTTP requests

## 📁 Project Structure

```
note-taking-app/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database connection
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   └── noteController.js     # Note CRUD logic
│   ├── middleware/
│   │   └── auth.js               # JWT verification middleware
│   ├── models/
│   │   ├── User.js               # User schema
│   │   └── Note.js               # Note schema
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   └── noteRoutes.js         # Note endpoints
│   ├── frontend/
│   │   ├── index.html            # Login/Register page
│   │   ├── dashboard.html        # Notes dashboard
│   │   ├── styles.css            # All styling
│   │   └── app.js                # Frontend JavaScript
│   ├── .env                      # Environment variables
│   ├── server.js                 # Main entry point
│   └── package.json              # Dependencies
└── README.md                     # This file
```

## 🚀 Setup Instructions

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (Community Server) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/downloads)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd note-taking-app
   ```

2. **Navigate to backend directory**
   ```bash
   cd backend
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Start MongoDB**
   
   On macOS (if installed with Homebrew):
   ```bash
   brew services start mongodb-community
   ```
   
   On Windows:
   ```bash
   # MongoDB should start automatically if installed as a service
   # Or run: "C:\Program Files\MongoDB\Server\<version>\bin\mongod.exe"
   ```
   
   On Linux:
   ```bash
   sudo systemctl start mongod
   ```

5. **Configure environment variables**
   
   The `.env` file is already created with default values. You can modify it if needed:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/note-taking-app
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```

6. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

7. **Access the application**
   
   Open your browser and navigate to:
   ```
   http://localhost:5000
   ```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Login User
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Get Current User
```http
GET /api/auth/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Note Endpoints

All note endpoints require authentication (JWT token in Authorization header).

#### Get All Notes
```http
GET /api/notes
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "count": 2,
  "notes": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "My First Note",
      "content": "This is the content of my note.",
      "user": "507f191e810c19729de860ea",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### Get Single Note
```http
GET /api/notes/:id
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "note": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "My First Note",
    "content": "This is the content of my note.",
    "user": "507f191e810c19729de860ea",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Create Note
```http
POST /api/notes
```

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "My New Note",
  "content": "This is my note content."
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "note": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "My New Note",
    "content": "This is my note content.",
    "user": "507f191e810c19729de860ea",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Update Note
```http
PUT /api/notes/:id
```

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Updated Title",
  "content": "Updated content."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "note": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Updated Title",
    "content": "Updated content.",
    "user": "507f191e810c19729de860ea",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T12:45:00.000Z"
  }
}
```

#### Delete Note
```http
DELETE /api/notes/:id
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Note deleted successfully",
  "noteId": "507f1f77bcf86cd799439011"
}
```

### Error Responses

All endpoints return consistent error responses:

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Validation error message"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Not authorized, no token provided"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Not authorized to access this note"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Note not found"
}
```

**500 Server Error:**
```json
{
  "success": false,
  "message": "Server error message"
}
```

## 🧪 Testing the Application

### Using Postman

1. **Download Postman**: [https://www.postman.com/downloads/](https://www.postman.com/downloads/)

2. **Test Registration:**
   - Method: POST
   - URL: `http://localhost:5000/api/auth/register`
   - Body (JSON):
     ```json
     {
       "name": "Test User",
       "email": "test@example.com",
       "password": "test123"
     }
     ```
   - Copy the `token` from response

3. **Test Login:**
   - Method: POST
   - URL: `http://localhost:5000/api/auth/login`
   - Body (JSON):
     ```json
     {
       "email": "test@example.com",
       "password": "test123"
     }
     ```

4. **Test Creating Note:**
   - Method: POST
   - URL: `http://localhost:5000/api/notes`
   - Headers:
     - Key: `Authorization`
     - Value: `Bearer <your-token>`
   - Body (JSON):
     ```json
     {
       "title": "Test Note",
       "content": "This is a test note."
     }
     ```

### Using the Frontend

1. Open `http://localhost:5000` in your browser
2. Click "Create one" to register a new account
3. Fill in the registration form and submit
4. You'll be automatically redirected to the dashboard
5. Create a new note using the form
6. Test edit and delete functionality

## 🎓 Key Learning Points

### Backend Concepts
- **MVC Architecture**: Separation of concerns with Models, Controllers, and Routes
- **RESTful API Design**: Proper use of HTTP methods and status codes
- **Authentication Flow**: User registration, login, and JWT token management
- **Middleware**: Request processing pipeline (body parsing, authentication)
- **Database Relationships**: User-Note relationship with references
- **Data Validation**: Server-side validation with Joi
- **Error Handling**: Consistent error responses and proper status codes

### Frontend Concepts
- **SPA Patterns**: Single Page Application behavior with JavaScript
- **API Integration**: Fetch API for HTTP requests
- **Token Management**: Storing and sending JWT tokens
- **DOM Manipulation**: Dynamic UI updates
- **Event Handling**: Form submissions, button clicks, etc.
- **State Management**: Managing application state in vanilla JS
- **Security**: XSS prevention, input sanitization

### Security Features
- **Password Hashing**: Using bcrypt to secure passwords
- **JWT Authentication**: Stateless authentication mechanism
- **Protected Routes**: Authorization middleware
- **CORS**: Handled by Express (same-origin policy)
- **Input Validation**: Both client-side and server-side
- **XSS Prevention**: HTML escaping in frontend

## 🐛 Common Issues & Solutions

### Issue: MongoDB Connection Failed
**Solution:**
- Ensure MongoDB is running: `brew services list` (macOS) or check services (Windows)
- Verify MongoDB URI in `.env` file
- Try default: `mongodb://localhost:27017/note-taking-app`

### Issue: Port 5000 Already in Use
**Solution:**
- Change PORT in `.env` file to different number (e.g., 5001)
- Or stop the process using port 5000

### Issue: Token Expired or Invalid
**Solution:**
- Logout and login again
- Clear browser localStorage: Developer Tools → Application → Local Storage → Clear

### Issue: CORS Errors
**Solution:**
- Since we're using Option 3 (backend serves frontend), CORS shouldn't be an issue
- If testing with separate frontend, add CORS middleware in server.js

### Issue: Notes Not Loading
**Solution:**
- Check browser console for errors
- Verify token exists: `localStorage.getItem('token')`
- Ensure MongoDB is running and connected

## 📦 Dependencies Explained

### Production Dependencies
- **express**: Web framework for Node.js
- **mongoose**: MongoDB object modeling
- **bcryptjs**: Password hashing library
- **jsonwebtoken**: JWT creation and verification
- **joi**: Data validation
- **dotenv**: Environment variable management
- **cors**: Cross-Origin Resource Sharing (if needed)

### Development Dependencies
- **nodemon**: Auto-restart server on file changes

## 🚢 Deployment Considerations

For production deployment:

1. **Environment Variables:**
   - Use strong, randomly generated JWT_SECRET
   - Set NODE_ENV to 'production'
   - Use MongoDB Atlas for cloud database

2. **Security:**
   - Enable HTTPS
   - Set secure cookie flags
   - Add rate limiting
   - Implement CORS properly

3. **Performance:**
   - Add database indexes
   - Implement caching
   - Minify frontend assets

## 👨‍💻 Author

**Ashfaaq**
- Circuit Stream Software Development Bootcamp Student
- McGill University

## 📄 License

This project is created for educational purposes as part of the Circuit Stream bootcamp curriculum.

## 🙏 Acknowledgments

- Circuit Stream for the bootcamp curriculum
- MongoDB documentation
- Express.js documentation
- MDN Web Docs for frontend concepts
