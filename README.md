# CodePlatform - Full-Stack Coding Platform

A comprehensive coding platform similar to LeetCode, HackerRank, or CodeChef built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

## 🚀 Features

### Core Features
- **Authentication System**: JWT-based authentication with role-based access (Admin, Student, Faculty)
- **OAuth Integration**: Google and GitHub login support
- **Coding Problems**: Vast collection of problems with multiple difficulty levels
- **Online Code Editor**: Monaco Editor with syntax highlighting and multiple language support
- **Real-time Code Execution**: Integration with Judge0 API for code compilation and execution
- **Contest System**: Create and participate in timed coding contests
- **Certificate Generation**: Auto-generate PDF certificates with digital signatures
- **Progress Tracking**: Comprehensive analytics and progress monitoring
- **Dark/Light Theme**: Toggle between themes with persistent preferences

### Supported Programming Languages
- C, C++, Java, Python, JavaScript, TypeScript, Go, Rust, Swift, Kotlin

### User Roles
- **Student**: Practice problems, participate in contests, earn certificates
- **Faculty**: Create problems, manage contests, view student progress
- **Admin**: Full system access, user management, system statistics

## 🛠️ Tech Stack

### Frontend
- **React.js** - UI framework
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Monaco Editor** - Code editor
- **React Hot Toast** - Notifications
- **Lucide React** - Icons
- **Framer Motion** - Animations

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Passport.js** - OAuth strategies
- **Multer** - File uploads
- **PDFKit** - PDF generation
- **Judge0 API** - Code execution
- **Express Validator** - Input validation

### Development Tools
- **Concurrently** - Run frontend and backend simultaneously
- **Nodemon** - Auto-restart server
- **ESLint** - Code linting

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)
- **Git**

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd coding-platform
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (frontend + backend)
npm run install-all
```

### 3. Environment Setup

#### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/coding-platform
# Or use MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/coding-platform

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# OAuth Configuration (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Judge0 API Configuration
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your-judge0-api-key

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Client URL
CLIENT_URL=http://localhost:3000
```

#### Frontend Environment Variables

Create a `.env` file in the `frontend` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
REACT_APP_GITHUB_CLIENT_ID=your-github-client-id
```

### 4. Start the Application

#### Development Mode (Recommended)

```bash
# Start both frontend and backend concurrently
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

#### Alternative: Start Separately

```bash
# Start backend only
npm run server

# Start frontend only (in a new terminal)
npm run client
```

### 5. Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

## 📁 Project Structure

```
coding-platform/
├── backend/                 # Backend server
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── uploads/           # File uploads
│   ├── .env              # Environment variables
│   ├── package.json      # Backend dependencies
│   └── server.js         # Server entry point
├── frontend/              # React application
│   ├── public/           # Static files
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── contexts/     # React contexts
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   ├── slices/       # Redux slices
│   │   ├── App.js        # Main app component
│   │   └── index.js      # Entry point
│   ├── .env             # Frontend environment variables
│   └── package.json     # Frontend dependencies
├── package.json          # Root package.json
└── README.md            # This file
```

## 🔧 Configuration

### MongoDB Setup

#### Local MongoDB
1. Install MongoDB on your system
2. Start MongoDB service
3. Create a database named `coding-platform`

#### MongoDB Atlas (Cloud)
1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in backend `.env`

### Judge0 API Setup
1. Sign up at [Judge0 CE](https://rapidapi.com/judge0-official/api/judge0-ce/)
2. Get your API key
3. Update `JUDGE0_API_KEY` in backend `.env`

### OAuth Setup (Optional)

#### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs
6. Update Google credentials in `.env`

#### GitHub OAuth
1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Create a new OAuth App
3. Add callback URL
4. Update GitHub credentials in `.env`

## 🧪 Testing the Application

### 1. Create an Admin User

After starting the application, you can create an admin user by:

1. Register a new account
2. Manually update the user role in MongoDB:
   ```javascript
   db.users.updateOne(
     { email: "your-email@example.com" },
     { $set: { role: "admin" } }
   )
   ```

### 2. Sample Data

The application includes sample problems and contests. You can add more through the admin panel.

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Problems Endpoints
- `GET /api/problems` - Get all problems
- `GET /api/problems/:id` - Get specific problem
- `POST /api/problems` - Create problem (Admin/Faculty)
- `PUT /api/problems/:id` - Update problem (Admin/Faculty)
- `DELETE /api/problems/:id` - Delete problem (Admin)

### Submissions Endpoints
- `POST /api/submissions` - Submit code
- `POST /api/submissions/run` - Run code without saving
- `GET /api/submissions` - Get user submissions

### Contests Endpoints
- `GET /api/contests` - Get all contests
- `POST /api/contests` - Create contest (Admin/Faculty)
- `POST /api/contests/:id/register` - Register for contest

### Certificates Endpoints
- `GET /api/certificates` - Get user certificates
- `POST /api/certificates/generate` - Generate certificate (Admin)

## 🚀 Deployment

### Backend Deployment (Heroku)

1. Create a Heroku account
2. Install Heroku CLI
3. Create a new Heroku app
4. Set environment variables in Heroku dashboard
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
2. Deploy the `build` folder to your preferred platform

### Environment Variables for Production

Update the environment variables for production:
- Set `NODE_ENV=production`
- Use production MongoDB URI
- Set production client URL
- Configure production OAuth credentials

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues:

1. Check the console for error messages
2. Verify all environment variables are set correctly
3. Ensure MongoDB is running
4. Check if all dependencies are installed
5. Create an issue in the repository

## 🔮 Future Enhancements

- [ ] Real-time collaboration
- [ ] Code review system
- [ ] Advanced analytics dashboard
- [ ] Mobile application
- [ ] Integration with more OAuth providers
- [ ] Advanced problem types (system design, behavioral)
- [ ] Video tutorials and learning paths
- [ ] Community features (forums, discussions)

## 📊 Performance Optimization

- Implement Redis for caching
- Add CDN for static assets
- Optimize database queries
- Implement lazy loading
- Add service workers for offline support

---

**Happy Coding! 🎉**
