# 🚀 ProjectBuddy — Full-Stack Academic Platform

> **"We Build Your Projects, You Build Your Future"**
> 
> A futuristic 3D-interactive platform for students to get assignments, projects, PPTs, coding work, and documentation done professionally.

---

## 🗂 Project Structure

```
project-buddy/
├── backend/                  # Node.js + Express + MongoDB API
│   ├── models/               # Mongoose schemas (User, Request, Message)
│   ├── routes/               # auth, requests, admin, messages
│   ├── middleware/           # JWT auth middleware
│   ├── uploads/              # Uploaded files (auto-created)
│   ├── server.js             # Express entry point
│   └── .env.example          # Environment variable template
│
└── frontend/                 # React.js + Three.js + Framer Motion
    ├── public/               # Static HTML
    └── src/
        ├── components/       # Navbar, ThreeBackground, MessagePanel, ProtectedRoute
        ├── context/          # AuthContext (JWT management)
        ├── pages/            # Home, Login, Register, Dashboard, AdminDashboard
        └── styles/           # Global futuristic CSS variables and utilities
```

---

## ⚙️ Prerequisites

| Tool | Version |
|------|---------|
| Node.js | v18+ |
| npm | v9+ |
| MongoDB | v6+ (local or Atlas) |

---

## 🔧 Setup & Installation

### Step 1: Clone / Download
```bash
# If using git
git clone <your-repo-url>
cd project-buddy
```

### Step 2: Configure Backend Environment
```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/projectbuddy
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long
JWT_EXPIRE=7d
ADMIN_EMAIL=admin@projectbuddy.com
ADMIN_PASSWORD=Admin@123
NODE_ENV=development
```

> **Using MongoDB Atlas?** Replace `MONGO_URI` with your Atlas connection string.

### Step 3: Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd ../frontend
npm install
```

### Step 4: Create Admin User

The admin account must be created manually once in the MongoDB. Start your server, then use this one-time script:

```bash
# In the backend directory, run:
node -e "
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const exists = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (!exists) {
    await User.create({ name: 'Admin', email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, role: 'admin' });
    console.log('✅ Admin created:', process.env.ADMIN_EMAIL);
  } else {
    console.log('ℹ️  Admin already exists');
  }
  process.exit(0);
}).catch(console.error);
"
```

---

## 🏃 Running the App

### Option A: Run separately (recommended)

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Server running on http://localhost:3001
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
# App running on http://localhost:3000
```

### Option B: Run together (from root)
```bash
npm install          # installs concurrently
npm run dev
```

---

## 🌐 Access the App

| URL | Description |
|-----|-------------|
| http://localhost:3000 | Homepage |
| http://localhost:3000/login | Student / Admin login |
| http://localhost:3000/register | Student registration |
| http://localhost:3000/dashboard | Student dashboard |
| http://localhost:3000/admin | Admin panel |
| http://localhost:3001/api/health | Backend health check |

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@projectbuddy.com | Admin@123 |
| Student | Register on /register | (your choice) |

---

## ✨ Features Overview

### 🏠 Homepage
- Three.js animated particle stars + grid background
- Glassmorphism + neon UI with Orbitron font
- Hero section with animated stats
- Services (6 cards with neon hover effects)
- Pricing plans (3 tiers)
- Contact form
- Responsive on all devices

### 👨‍🎓 Student Dashboard
- Submit requests (type, description, deadline, file upload)
- View all orders with live status tracking
- Status: Pending → In Progress → Completed → Rejected
- Download completed files
- Real-time chat with admin per request
- Stats overview

### 🧑‍💼 Admin Dashboard
- Secure JWT-protected admin login
- Analytics overview (total, pending, completed, by type)
- View and manage all student requests
- Filter by status + sort by deadline/date
- Search by title or student name
- Update request status with notes
- Upload completed files
- Per-request chat with student

---

## 🛡️ API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register student |
| POST | /api/auth/login | Login (student or admin) |
| GET | /api/auth/me | Get current user |

### Student Requests
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/requests | Submit request (with file upload) |
| GET | /api/requests | Get my requests |
| GET | /api/requests/:id | Get single request |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/requests | All requests (with filters) |
| PATCH | /api/admin/requests/:id/status | Update status + note |
| POST | /api/admin/requests/:id/upload | Upload completed file |
| GET | /api/admin/analytics | Dashboard analytics |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/messages/:requestId | Get chat for a request |
| POST | /api/messages/:requestId | Send message |

---

## 🎨 Design System

```css
/* Colors */
--neon-cyan:   #00f5ff   /* Primary accent */
--neon-purple: #bf00ff   /* Secondary accent */
--neon-pink:   #ff0080   /* Danger / accent */
--neon-green:  #00ff88   /* Success */
--neon-orange: #ff6600   /* Warning */
--bg-void:     #020408   /* Deepest background */

/* Fonts */
Orbitron       → Display / headings
Rajdhani       → Body text
Share Tech Mono → Labels, badges, code
```

---

## 📦 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Three.js, @react-three/fiber, Framer Motion |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| File Upload | Multer |
| UI | Custom CSS — Glassmorphism + Neon |
| Notifications | react-hot-toast |

---

## 🚀 Production Build

```bash
# Build frontend
cd frontend && npm run build

# The build folder can be served via nginx or express static:
# In server.js, add:
# app.use(express.static(path.join(__dirname, '../frontend/build')));
```

---

## 🛠 Troubleshooting

**MongoDB connection failed:**
- Make sure MongoDB is running: `sudo systemctl start mongod` (Linux) or start MongoDB Compass
- Check `MONGO_URI` in `.env`

**Port already in use:**
- Backend: Change `PORT` in `.env`
- Frontend: React will ask to use another port automatically

**CORS errors:**
- Make sure backend is running on port 3001
- The frontend proxy (`"proxy": "http://localhost:3001"` in package.json) handles this in dev

**File uploads not working:**
- The `uploads/` directory is auto-created by multer
- Max file size: 20MB

---

## 📄 License

MIT © ProjectBuddy 2024
