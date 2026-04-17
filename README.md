# Mirage AI 🎭

> **"We don't stop hackers. We make them believe they've already won."**

An AI-powered cybersecurity deception platform using MERN stack + n8n automation.
Detects OWASP Top 10 attacks and dynamically deploys fake environments to trap attackers.

---

## 🚀 Quick Start (Local Development)

### 1. Start MongoDB & n8n with Docker
```bash
docker-compose up mongo n8n -d
```

### 2. Start Backend
```bash
cd backend
cp .env.example .env
# Edit .env — add your OpenAI key (optional)
npm install
npm run dev
# → http://localhost:5000
```

### 3. Seed Admin Account
```bash
curl -X POST http://localhost:5000/api/auth/seed-admin
```

### 4. Start Frontend
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### 5. Login
- URL: http://localhost:5173
- Username: `admin`
- Password: `mirage2024`

---

## 🐳 Full Docker Compose

```bash
# Set your OpenAI key (optional)
$env:OPENAI_API_KEY="sk-..."  # PowerShell

docker-compose up --build -d
```

Services:
| Service | Port | URL |
|---|---|---|
| Frontend | 5173 | http://localhost:5173 |
| Backend | 5000 | http://localhost:5000 |
| MongoDB | 27017 | mongodb://localhost:27017 |
| n8n | 5678 | http://localhost:5678 |

---

## 📊 Import n8n Workflow

1. Open http://localhost:5678
2. Go to **Workflows** → **Import from file**
3. Select `n8n-workflow.json`
4. Activate the workflow
5. Webhook URL: `http://localhost:5678/webhook/mirage-attack`

---

## 🎭 Live Demo Flow

1. Open http://localhost:5173 → Login
2. Go to **Attack Simulator**
3. Select an attack type (SQL Injection, XSS, etc.)
4. Click **Launch Attack** — watch the dual-screen demo
5. See breach alert fire on left (admin view)
6. Watch terminal execute on right (attacker view)
7. Click **THE TWIST** — reveal the mirage
8. Download the fake CSV — show the audience it looks real
9. Return to **Dashboard** — see the attacker's journey mapped

---

## 🏗️ Project Structure

```
MirageAIVaibhav/
├── backend/
│   ├── middleware/
│   │   ├── threatDetector.js      ← Core OWASP detection
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── AttackLog.js
│   │   ├── User.js
│   │   └── MirageSession.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── attacks.js
│   │   ├── mirage.js
│   │   └── dashboard.js
│   ├── engine/
│   │   ├── mirageEngine.js        ← AI + Faker.js data gen
│   │   ├── owaspSimulations.js    ← All 10 OWASP handlers
│   │   └── n8nWebhook.js
│   └── server.js
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── LandingPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── AdminDashboard.jsx
│       │   ├── ThreatIntelligence.jsx
│       │   ├── AttackSimulator.jsx
│       │   └── DataViewer.jsx
│       ├── components/
│       │   ├── BreachAlert.jsx
│       │   ├── LiveLogStream.jsx
│       │   ├── TerminalEmulator.jsx
│       │   ├── WorldMap.jsx
│       │   ├── AttackerTimeline.jsx
│       │   ├── OWASPMatrix.jsx
│       │   ├── MirageDataCard.jsx
│       │   └── Navbar.jsx
│       └── context/
│           ├── AuthContext.jsx
│           └── MirageContext.jsx
├── demo/
│   ├── attack-scripts.md          ← cURL attack examples
│   └── ai-prompt-templates.md    ← OpenAI prompts
├── n8n-workflow.json              ← Import into n8n
└── docker-compose.yml
```

---

## 🔐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | JWT login |
| POST | `/api/auth/seed-admin` | Create admin |
| POST | `/api/mirage/detect` | Trigger mirage mode |
| GET | `/api/mirage/export/:type` | Download fake CSV |
| POST | `/api/mirage/generate` | Generate fake JSON |
| POST | `/api/mirage/simulate-all` | All 10 attacks at once |
| GET | `/api/attacks/feed/live` | Live attack log |
| GET | `/api/dashboard/summary` | Dashboard stats |
| GET | `/api/dashboard/world-map` | Geo data |

---

## 🌟 Tech Stack

- **Frontend:** React 19 + Vite + Framer Motion + Recharts
- **Backend:** Node.js + Express + MongoDB (Mongoose)
- **AI:** OpenAI GPT-3.5 + Faker.js fallback
- **Automation:** n8n workflows
- **Infrastructure:** Docker Compose
- **Auth:** JWT (jsonwebtoken + bcryptjs)



HackathonMirageAiPrototypeDataFlow.html explains the flow of data and creation of data using GenAi.

---

## 🌐 Production Deployment

### 1. MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Add a database user and whitelist `0.0.0.0/0` (or Render's IPs)
3. Copy the connection string — it looks like:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/mirage-ai?retryWrites=true&w=majority`

### 2. Backend → Render
1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → New → Web Service → connect your repo
3. Set root directory to `backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add these environment variables in Render dashboard:
   | Key | Value |
   |-----|-------|
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | your Atlas connection string |
   | `JWT_SECRET` | a strong random string (32+ chars) |
   | `FRONTEND_URL` | your Vercel app URL (added after step 3) |
   | `OPENAI_API_KEY` | your OpenAI key (optional) |
   | `N8N_WEBHOOK_URL` | your n8n webhook URL (optional) |

7. Deploy — note your Render service URL (e.g. `https://mirage-ai-backend.onrender.com`)

### 3. Frontend → Vercel
1. Go to [vercel.com](https://vercel.com) → New Project → import your repo
2. Set root directory to `frontend`
3. Framework preset: **Vite**
4. Add environment variable:
   | Key | Value |
   |-----|-------|
   | `VITE_API_URL` | `https://mirage-ai-backend.onrender.com/api` |
5. Deploy — note your Vercel URL

6. Go back to Render and update `FRONTEND_URL` to your Vercel URL, then redeploy.

### Default Admin Credentials
On first boot the server auto-creates:
- Username: `admin`
- Password: `mirage2024`

**Change this password immediately after first login.**
