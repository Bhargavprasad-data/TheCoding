# 🚀 CodePlatform Setup Guide

## Quick Start (Windows)

### Option 1: Using the Batch Script (Easiest)
1. Double-click `start-app.bat`
2. Wait for dependencies to install
3. The application will start automatically

### Option 2: Manual Setup

## Prerequisites

Before running the application, make sure you have:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MongoDB** - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/)

## Step-by-Step Setup

### 1. Install Dependencies

Open a terminal/command prompt in the project root directory and run:

```bash
# Install root dependencies
npm install

# Install all dependencies (frontend + backend)
npm run install-all
```

### 2. Set Up MongoDB

#### Option A: Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service:
   - **Windows**: MongoDB should start automatically as a service
   - **macOS**: `brew services start mongodb-community`
   - **Linux**: `sudo systemctl start mongod`

#### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update the `MONGODB_URI` in the backend `.env` file

### 3. Environment Configuration

#### Backend Environment (.env file in `backend/` folder)

Create a file named `.env` in the `backend/` directory with the following content:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/coding-platform

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here-change-this-to-something-secure
JWT_EXPIRE=7d

# Judge0 API Configuration (Optional - for code execution)
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your-judge0-api-key

# Client URL
CLIENT_URL=http://localhost:3000
```

#### Frontend Environment (.env file in `frontend/` folder)

Create a file named `.env` in the `frontend/` directory with the following content:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Start the Application

#### Option A: Start Both Together (Recommended)
```bash
npm run dev
```

#### Option B: Start Separately
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

## Troubleshooting

### Common Issues

#### 1. Port Already in Use
If you get "port already in use" errors:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

#### 2. MongoDB Connection Issues
- Make sure MongoDB is running
- Check if the connection string is correct
- For local MongoDB, ensure the service is started

#### 3. Node Modules Issues
If you encounter module-related errors:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 4. Permission Issues (Linux/macOS)
```bash
# Make the shell script executable
chmod +x start-app.sh
```

### Dependencies Installation Issues

If you encounter issues with specific packages:

```bash
# Clear all caches
npm cache clean --force
rm -rf node_modules package-lock.json

# Reinstall dependencies
npm install
cd backend && npm install
cd ../frontend && npm install
```

## Development Commands

### Available Scripts

```bash
# Install all dependencies
npm run install-all

# Start both frontend and backend
npm run dev

# Start only backend
npm run server

# Start only frontend
npm run client

# Build frontend for production
npm run build

# Start production server
npm start
```

### Backend Commands
```bash
cd backend

# Start development server
npm run dev

# Start production server
npm start

# Run tests
npm test
```

### Frontend Commands
```bash
cd frontend

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## Testing the Application

### 1. Create a Test Account
1. Go to http://localhost:3000
2. Click "Sign Up"
3. Create a new account

### 2. Create an Admin User
After creating an account, you can make it an admin by:

1. Open MongoDB Compass or mongo shell
2. Connect to your database
3. Run this command:
```javascript
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "admin" } }
)
```

### 3. Test Features
- Browse problems
- Try the code editor
- Submit solutions
- Check the dashboard

## Production Deployment

### Backend Deployment (Heroku)
1. Create a Heroku account
2. Install Heroku CLI
3. Create a new app
4. Set environment variables
5. Deploy:
```bash
cd backend
heroku create your-app-name
git push heroku main
```

### Frontend Deployment (Vercel/Netlify)
1. Build the frontend:
```bash
cd frontend
npm run build
```
2. Deploy the `build` folder

## Support

If you encounter any issues:

1. Check the console for error messages
2. Verify all environment variables are set
3. Ensure MongoDB is running
4. Check if all dependencies are installed
5. Create an issue in the repository

## Next Steps

After successful setup:

1. **Explore the Dashboard**: Check your progress and stats
2. **Practice Problems**: Try solving some coding problems
3. **Join Contests**: Participate in coding contests
4. **Earn Certificates**: Complete modules to earn certificates
5. **Admin Features**: If you're an admin, manage problems and users

---

**Happy Coding! 🎉**
