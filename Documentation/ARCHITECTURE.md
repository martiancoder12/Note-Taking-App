# 🏗️ Application Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER (CLIENT)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐                          ┌──────────────────┐  │
│  │ index.html  │                          │ dashboard.html   │  │
│  │ (Login)     │──────────────────────────│ (Notes)          │  │
│  └─────────────┘                          └──────────────────┘  │
│         │                                           │            │
│         └───────────────┬───────────────────────────┘            │
│                         │                                        │
│                    ┌────▼─────┐                                 │
│                    │  app.js  │◄──────── styles.css             │
│                    │          │                                  │
│                    └────┬─────┘                                 │
│                         │                                        │
│                         │ Fetch API                              │
│                         │ (HTTP Requests)                        │
└─────────────────────────┼────────────────────────────────────────┘
                          │
                          │ JWT Token in
                          │ Authorization Header
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EXPRESS SERVER                              │
│                    (Node.js Runtime)                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                     server.js                              │  │
│  │  • Initializes Express                                     │  │
│  │  • Connects to MongoDB                                     │  │
│  │  • Serves static files (frontend)                          │  │
│  │  • Mounts routes                                           │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                              │                                   │
│         ┌────────────────────┼────────────────────┐              │
│         │                    │                    │              │
│         ▼                    ▼                    ▼              │
│  ┌─────────────┐      ┌────────────┐      ┌──────────────┐     │
│  │   ROUTES    │      │ MIDDLEWARE │      │   STATIC     │     │
│  │             │      │            │      │   FILES      │     │
│  │ authRoutes  │      │   auth.js  │      │              │     │
│  │ noteRoutes  │      │ (protect)  │      │ index.html   │     │
│  └─────┬───────┘      └──────┬─────┘      │ dashboard.   │     │
│        │                     │             │ app.js       │     │
│        │                     │             │ styles.css   │     │
│        ▼                     │             └──────────────┘     │
│  ┌─────────────┐             │                                  │
│  │ CONTROLLERS │◄────────────┘                                  │
│  │             │                                                 │
│  │ authCtrl    │                                                 │
│  │ noteCtrl    │                                                 │
│  └─────┬───────┘                                                 │
│        │                                                         │
│        ▼                                                         │
│  ┌─────────────┐                                                 │
│  │   MODELS    │                                                 │
│  │             │                                                 │
│  │   User.js   │                                                 │
│  │   Note.js   │                                                 │
│  └─────┬───────┘                                                 │
│        │                                                         │
└────────┼─────────────────────────────────────────────────────────┘
         │
         │ Mongoose ODM
         │
         ▼
┌─────────────────────────────────────────────────────────────────┐
│                        MONGODB DATABASE                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐              ┌──────────────────┐         │
│  │  users           │              │  notes           │         │
│  │  Collection      │              │  Collection      │         │
│  ├──────────────────┤              ├──────────────────┤         │
│  │ _id              │              │ _id              │         │
│  │ name             │              │ title            │         │
│  │ email            │◄─────────────│ user (ref)       │         │
│  │ password (hash)  │              │ content          │         │
│  │ createdAt        │              │ createdAt        │         │
│  │ updatedAt        │              │ updatedAt        │         │
│  └──────────────────┘              └──────────────────┘         │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

## Request Flow Examples

### 1️⃣ User Registration Flow

```
User fills form → Frontend (app.js)
                      ↓
               POST /api/auth/register
               Body: { name, email, password }
                      ↓
               server.js receives request
                      ↓
               Route: authRoutes
                      ↓
               Controller: registerUser()
                      ↓
               Validates data with Joi
                      ↓
               Model: User.create()
               (password automatically hashed)
                      ↓
               MongoDB saves user
                      ↓
               Generate JWT token
                      ↓
               Response: { token, user }
                      ↓
               Frontend stores token in localStorage
                      ↓
               Redirect to dashboard
```

### 2️⃣ Create Note Flow

```
User fills note form → Frontend (app.js)
                           ↓
                    POST /api/notes
                    Headers: { Authorization: Bearer <token> }
                    Body: { title, content }
                           ↓
                    server.js receives request
                           ↓
                    Route: noteRoutes
                           ↓
                    Middleware: protect()
                    • Extracts token
                    • Verifies token
                    • Finds user
                    • Attaches to req.user
                           ↓
                    Controller: createNote()
                           ↓
                    Validates data with Joi
                           ↓
                    Model: Note.create()
                    • Adds user ID from req.user
                           ↓
                    MongoDB saves note
                           ↓
                    Response: { success, note }
                           ↓
                    Frontend updates UI
                    • Shows toast notification
                    • Reloads notes list
```

### 3️⃣ Load Notes Flow

```
Dashboard loads → Frontend (app.js)
                      ↓
               GET /api/notes
               Headers: { Authorization: Bearer <token> }
                      ↓
               server.js receives request
                      ↓
               Route: noteRoutes
                      ↓
               Middleware: protect()
                      ↓
               Controller: getNotes()
                      ↓
               Model: Note.find({ user: req.user._id })
               • Only gets notes for current user
               • Sorts by newest first
                      ↓
               MongoDB returns notes array
                      ↓
               Response: { success, count, notes }
                      ↓
               Frontend renders note cards
```

## Authentication Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION FLOW                        │
└──────────────────────────────────────────────────────────────┘

1. REGISTER/LOGIN
   ├─ User submits credentials
   ├─ Backend verifies/creates user
   ├─ Backend generates JWT token
   │  └─ Token contains: { id: user._id }
   │  └─ Signed with JWT_SECRET
   │  └─ Expires in 7 days
   └─ Token sent to frontend

2. STORE TOKEN
   ├─ Frontend receives token
   └─ Stores in localStorage
      └─ Persists across browser sessions

3. AUTHENTICATED REQUESTS
   ├─ Frontend reads token from localStorage
   ├─ Adds to request header:
   │  └─ Authorization: Bearer <token>
   ├─ Backend receives request
   ├─ protect() middleware:
   │  ├─ Extracts token
   │  ├─ Verifies signature
   │  ├─ Checks expiration
   │  ├─ Decodes user ID
   │  └─ Attaches user to req.user
   └─ Route handler processes request

4. LOGOUT
   ├─ Frontend removes token from localStorage
   └─ Redirects to login page
```

## File Relationships

```
backend/
│
├── server.js ──────────────┬─── Imports routes
│                           ├─── Imports db config
│                           └─── Serves frontend
│
├── config/
│   └── db.js ──────────────── Exports connectDB()
│
├── models/
│   ├── User.js ────────────── Exports User model
│   └── Note.js ────────────── Exports Note model
│                              References User model
│
├── middleware/
│   └── auth.js ────────────── Exports protect middleware
│                              Uses User model
│
├── controllers/
│   ├── authController.js ──── Imports User model
│   │                          Exports auth functions
│   └── noteController.js ──── Imports Note model
│                              Exports CRUD functions
│
├── routes/
│   ├── authRoutes.js ─────── Imports authController
│   │                         Imports protect middleware
│   └── noteRoutes.js ─────── Imports noteController
│                             Imports protect middleware
│
└── frontend/
    ├── index.html ────────── Links to styles.css & app.js
    ├── dashboard.html ────── Links to styles.css & app.js
    ├── styles.css ────────── Shared styles
    └── app.js ────────────── All frontend logic
                              Calls API endpoints
```

## Key Concepts Illustrated

### MVC Pattern
```
MODEL ──────► User.js, Note.js
             (Data structure & business logic)
                      ↓
VIEW ───────► index.html, dashboard.html
             (User interface)
                      ↓
CONTROLLER ─► authController.js, noteController.js
             (Handles requests, coordinates between model & view)
```

### Middleware Chain
```
Request
  ↓
express.json() ──────► Parses JSON body
  ↓
express.static() ────► Serves frontend files
  ↓
Routes ──────────────► Matches URL pattern
  ↓
protect() ───────────► Verifies authentication
  ↓
Controller ──────────► Processes request
  ↓
Response
```

### Data Flow
```
Frontend (UI)
    ↕ (Fetch API)
Backend (API)
    ↕ (Mongoose)
Database (MongoDB)
```

This architecture demonstrates:
- ✅ Separation of concerns
- ✅ Single responsibility principle
- ✅ Modular design
- ✅ Security best practices
- ✅ RESTful API design
