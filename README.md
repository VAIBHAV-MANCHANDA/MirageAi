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