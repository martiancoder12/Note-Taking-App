# 🚀 Quick Start Guide - NoteMaster

## Get Up and Running in 5 Minutes!

### Step 1: Verify Prerequisites ✅

Make sure you have these installed:
```bash
node --version    # Should show v14 or higher
mongod --version  # Should show MongoDB version
```

If not installed:
- **Node.js**: https://nodejs.org/
- **MongoDB**: https://www.mongodb.com/try/download/community

### Step 2: Start MongoDB 🗄️

**macOS (Homebrew):**
```bash
brew services start mongodb-community
```

**Windows:**
MongoDB should auto-start, or run:
```
"C:\Program Files\MongoDB\Server\<version>\bin\mongod.exe"
```

**Linux:**
```bash
sudo systemctl start mongod
```

### Step 3: Install Dependencies 📦

```bash
cd backend
npm install
```

This will install all required packages (~2-3 minutes).

### Step 4: Start the Server 🚀

```bash
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║   🚀 Server Running!                   ║
║   ...                                  ║
╚════════════════════════════════════════╝
```

### Step 5: Open Your Browser 🌐

Navigate to:
```
http://localhost:5000
```

### Step 6: Create an Account 👤

1. Click "Create one" on the login page
2. Fill in:
   - Name: Your name
   - Email: your.email@example.com
   - Password: at least 6 characters
3. Click "Create Account"

You're now logged in! 🎉

### Step 7: Create Your First Note 📝

1. Fill in the title and content
2. Click "Add Note"
3. See your note appear below!

---

## 🐛 Troubleshooting

**Problem: "MongoDB connection failed"**
→ Make sure MongoDB is running (Step 2)

**Problem: "Port 5000 already in use"**
→ Change PORT in `.env` to 5001 or another number

**Problem: "Cannot find module"**
→ Run `npm install` again

**Problem: Notes not loading**
→ Check browser console (F12) for errors

---

## 🧪 Testing with Postman

1. **Register:**
   - POST `http://localhost:5000/api/auth/register`
   - Body: `{"name":"Test","email":"test@test.com","password":"test123"}`

2. **Copy the token** from response

3. **Create Note:**
   - POST `http://localhost:5000/api/notes`
   - Headers: `Authorization: Bearer <your-token>`
   - Body: `{"title":"Test","content":"My note"}`

---

## 📚 Next Steps

1. ✅ Complete REFLECTION.md with your learning experience
2. ✅ Test all features (create, edit, delete notes)
3. ✅ Review the code comments to understand each part
4. ✅ Try adding a new feature!
5. ✅ Push to GitHub and submit your project

---

## 🎯 Project Features to Test

- [ ] User registration
- [ ] User login
- [ ] Create note
- [ ] Edit note
- [ ] Delete note
- [ ] Logout
- [ ] Mobile responsiveness

---

## 💡 Understanding the Code

Start by reading files in this order:
1. `server.js` - See how everything connects
2. `models/User.js` - Understand data structure
3. `models/Note.js` - Note data structure
4. `controllers/authController.js` - Authentication logic
5. `controllers/noteController.js` - CRUD operations
6. `frontend/app.js` - Frontend logic

---

**Happy Coding! 🚀**

If you run into issues, check:
- Browser console (F12)
- Terminal/console output
- README.md for detailed documentation
