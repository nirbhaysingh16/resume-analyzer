# ResuméLens — AI-Powered Resume Analyzer

A full-stack application that analyzes resumes using AI (OpenAI GPT or xAI Grok), stores results in MongoDB, and presents structured feedback through a clean React UI.

---

## 🗂️ Project Structure

```
resume-analyzer/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/
│   │   └── resumeController.js   # CRUD + AI orchestration
│   ├── middleware/
│   │   └── errorMiddleware.js    # Global error + 404 handlers
│   ├── models/
│   │   └── Resume.js             # Mongoose schema
│   ├── routes/
│   │   └── resumeRoutes.js       # Express routes
│   ├── services/
│   │   └── aiService.js          # OpenAI / Grok service layer
│   ├── app.js                    # Express app setup
│   ├── server.js                 # Entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ResumeForm.jsx     # Input textarea + submit
    │   │   ├── ResumeResult.jsx   # Tabbed result display
    │   │   └── ResumeHistory.jsx  # Dropdown history panel
    │   ├── pages/
    │   │   └── Home.jsx           # Main page
    │   ├── services/
    │   │   └── api.js             # Axios API client
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── .env.example
    └── package.json
```

---

## ⚙️ Prerequisites

- Node.js v18+
- MongoDB running locally **or** a MongoDB Atlas URI
- An OpenAI API key **or** an xAI (Grok) API key

---

## 🚀 Quick Start

### 1. Clone and install

```bash
# Backend
cd resume-analyzer/backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### 2. Configure environment variables

#### Backend — create `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/resume-analyzer
AI_API_KEY=sk-...your-key-here...
AI_PROVIDER=openai          # or: grok
FRONTEND_URL=http://localhost:5173
```

| Variable       | Description                                     |
|----------------|-------------------------------------------------|
| `PORT`         | Port for the Express server (default: 5000)     |
| `MONGODB_URI`  | MongoDB connection string                       |
| `AI_API_KEY`   | Your OpenAI or xAI Grok API key                 |
| `AI_PROVIDER`  | `openai` (default) or `grok`                    |
| `FRONTEND_URL` | Allowed CORS origin                             |

#### Frontend — create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000
```

---

### 3. Start MongoDB

```bash
# Local
mongod --dbpath /data/db

# Or use your Atlas URI in MONGODB_URI
```

---

### 4. Run the app

```bash
# Terminal 1 — Backend
cd backend
npm run dev      # uses nodemon for hot reload
# or
npm start        # production mode

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Frontend → http://localhost:5173  
Backend  → http://localhost:5000

---

## 🔌 API Reference

### `POST /api/resume`
Submit a resume for analysis.

**Request:**
```json
{ "content": "John Doe...\n\nEXPERIENCE\n..." }
```

**Response `201`:**
```json
{
  "success": true,
  "message": "Resume analyzed successfully",
  "data": {
    "_id": "6758a1b2c3d4e5f6a7b8c9d0",
    "content": "John Doe...",
    "score": 78,
    "skills": ["React", "Node.js", "PostgreSQL", "Docker"],
    "strengths": [
      "Strong quantified achievements (40% latency reduction)",
      "Clear progression shown across roles"
    ],
    "weaknesses": [
      "Summary section is generic",
      "Missing certifications section"
    ],
    "suggestions": [
      "Rewrite your summary with a specific value proposition",
      "Add metrics to all bullet points (e.g., team size, revenue impact)"
    ],
    "job_roles": ["Senior Full Stack Engineer", "Tech Lead", "Backend Engineer"],
    "analysisStatus": "completed",
    "createdAt": "2024-12-10T10:30:00.000Z",
    "updatedAt": "2024-12-10T10:30:05.000Z"
  }
}
```

---

### `GET /api/resume`
List all resumes (paginated).

**Query params:** `?page=1&limit=10`

**Response `200`:**
```json
{
  "success": true,
  "data": [{ "_id": "...", "score": 78, "createdAt": "..." }],
  "pagination": { "page": 1, "limit": 10, "total": 42, "pages": 5 }
}
```

---

### `GET /api/resume/:id`
Fetch full resume + analysis.

**Response `200`:** Full resume object (same shape as POST response data).

---

### `PATCH /api/resume/:id`
Update resume content and re-run AI analysis.

**Request:** `{ "content": "Updated resume text..." }`

**Response `200`:** Updated resume object.

---

### `DELETE /api/resume/:id`
Permanently delete a resume.

**Response `200`:**
```json
{ "success": true, "message": "Resume deleted successfully" }
```

---

### `GET /health`
Health check endpoint.

```json
{ "status": "ok", "timestamp": "...", "uptime": 123.45 }
```

---

## 🗃️ Database Schema

```js
{
  content: String,           // Raw resume text
  score: Number,             // 0–100
  skills: [String],          // Extracted skills
  strengths: [String],       // Identified strengths
  weaknesses: [String],      // Areas for improvement
  suggestions: [String],     // Actionable suggestions
  job_roles: [String],       // Suitable job titles
  analysisStatus: String,    // pending | completed | failed
  analysisError: String,     // Error message if failed
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🤖 AI Providers

| Provider | Model           | `AI_PROVIDER` value |
|----------|-----------------|---------------------|
| OpenAI   | gpt-4o-mini     | `openai`            |
| xAI Grok | grok-3-mini     | `grok`              |

To use Grok, get your API key from [console.x.ai](https://console.x.ai) and set:
```
AI_PROVIDER=grok
AI_API_KEY=xai-...your-key...
```

---

## 🏗️ Production Build

```bash
# Build frontend
cd frontend
npm run build          # outputs to frontend/dist/

# Serve static files from Express (optional)
# Add this to backend/app.js:
# const path = require('path');
# app.use(express.static(path.join(__dirname, '../frontend/dist')));
```

---

## 🔐 Bonus: Adding JWT Auth

The codebase is structured for easy auth extension:
1. Add `User` model in `backend/models/User.js`
2. Add auth routes in `backend/routes/authRoutes.js`
3. Create `backend/middleware/authMiddleware.js` using `jsonwebtoken`
4. Mount: `app.use('/api/auth', authRoutes)`
5. Protect resume routes: `router.use(protect)` in `resumeRoutes.js`

---

## 📦 Tech Stack Summary

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS, Axios |
| Backend   | Node.js, Express.js               |
| Database  | MongoDB + Mongoose                |
| AI        | OpenAI GPT-4o-mini / xAI Grok     |
| Fonts     | Playfair Display, DM Sans, JetBrains Mono |
