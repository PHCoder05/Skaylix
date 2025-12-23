# 🚀 Skaylix — Where Skills Speak for Themselves

> **Skaylix** = Skill + Analysis + Intelligence  
> Transform hiring from manual screening to AI-powered talent intelligence.

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com/)
[![Ollama](https://img.shields.io/badge/Ollama-000000?style=for-the-badge&logo=ollama&logoColor=white)](https://ollama.ai/)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [User Flows](#user-flows)
- [Contributing](#contributing)

---

## 🎯 Overview

**Skaylix** is a multi-company, AI-first hiring platform that revolutionizes recruitment by:

- **Voice-driven job creation** - Speak your requirements, AI creates the job posting
- **Public apply links** - Share anywhere, candidates apply in < 60 seconds
- **AI-powered scoring** - Automatic candidate ranking based on GitHub, resume, and skills
- **Zero manual screening** - AI categorizes candidates, recruiters just review and decide

---

## ✨ Features

### For Recruiters
| Feature | Description |
|---------|-------------|
| 🎙️ **Voice Job Creation** | Speak job requirements, AI generates posting |
| 📊 **AI Dashboard** | See top candidates, talent gaps, insights |
| 🏷️ **Auto Categories** | AI sorts candidates into smart groups |
| 🔍 **Semantic Search** | Find past candidates by meaning, not keywords |
| 📈 **Skill Heatmaps** | Visualize talent distribution in your org |

### For Candidates
| Feature | Description |
|---------|-------------|
| ⚡ **Quick Apply** | Apply in under 60 seconds |
| 🔗 **GitHub Integration** | Let your code speak for itself |
| 📱 **Mobile Friendly** | Apply from any device |
| 🔔 **Status Tracking** | Know where you stand |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           FRONTEND (Next.js)                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │Dashboard │ │ Job Mgmt │ │ Talent   │ │ Voice    │ │ Public   │  │
│  │          │ │          │ │ Search   │ │ Create   │ │ Apply    │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│                           BACKEND (FastAPI)                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │ Auth     │ │ Jobs     │ │ Candidates│ │ AI       │ │ Search   │  │
│  │ Service  │ │ Service  │ │ Service  │ │ Service  │ │ Service  │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    ▼              ▼              ▼
             ┌──────────┐  ┌──────────┐  ┌──────────┐
             │ MongoDB  │  │ Qdrant   │  │ Ollama   │
             │ Database │  │ Vectors  │  │ LLM      │
             └──────────┘  └──────────┘  └──────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | Next.js 14 | SEO, SSR, Fast dashboards |
| **Backend** | FastAPI | Async APIs, Clean architecture |
| **Database** | MongoDB | Flexible schemas, scalable |
| **Vector DB** | Qdrant | Semantic talent search |
| **LLM** | Ollama | Local AI processing |
| **Voice** | Whisper | Speech-to-text |
| **Embeddings** | Sentence Transformers | Text similarity |

---

## 🚀 Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- MongoDB
- Docker (optional)

### Quick Start

```bash
# Clone repository
git clone https://github.com/your-org/skaylix.git
cd skaylix

# Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

### Environment Variables

```env
# Backend (.env)
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=skaylix
JWT_SECRET=your-secret-key
OLLAMA_HOST=http://localhost:11434
QDRANT_HOST=http://localhost:6333

# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 📚 API Documentation

Once running, access interactive docs at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/register` | Register organization |
| `POST` | `/api/v1/auth/login` | Login, get JWT |
| `POST` | `/api/v1/jobs` | Create job posting |
| `POST` | `/api/v1/jobs/voice-create` | Create job via voice |
| `GET` | `/api/v1/jobs/{id}/applications` | Get applicants |
| `POST` | `/api/v1/public/apply/{slug}` | Public apply |
| `POST` | `/api/v1/ai/talent-search` | Semantic search |

---

## 🔄 User Flows

### Complete Hiring Journey

```
RECRUITER                          AI                           CANDIDATE
    │                               │                               │
    ├──Register & Create Org───────►│                               │
    │                               │                               │
    ├──Create Job (Voice/Manual)───►│                               │
    │                               │◄──Parse & Generate Posting────┤
    │◄──Job Live + Public Link──────┤                               │
    │                               │                               │
    ├──Share Link──────────────────────────────────────────────────►│
    │                               │                               │
    │                               │◄─────────Apply (60 sec)───────┤
    │                               │                               │
    │                               ├──Fetch GitHub─────────────────►
    │                               ├──Analyze Resume───────────────►
    │                               ├──Calculate Scores─────────────►
    │                               ├──Generate Summary─────────────►
    │                               ├──Assign Category──────────────►
    │                               │                               │
    │◄──Sorted Candidates───────────┤                               │
    │                               │                               │
    ├──Review Categories────────────►                               │
    ├──View "Why AI Shortlisted?"──►│                               │
    │                               │                               │
    ├──Shortlist / Reject───────────►                               │
    │                               │──────────Notify Status───────►│
    │                               │                               │
    ├──Mark as Hired────────────────►                               │
    │                               │──────────Offer Extended──────►│
    ▼                               ▼                               ▼
```

---

## 📁 Project Structure

```
skaylix/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # API endpoints
│   │   ├── core/            # Config, security, DB
│   │   ├── models/          # MongoDB models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── services/        # Business logic
│   │   └── main.py          # FastAPI app
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js pages
│   │   ├── components/      # React components
│   │   ├── lib/             # Utilities
│   │   └── styles/          # CSS
│   └── package.json
│
└── docker-compose.yml
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open a Pull Request

---

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

<p align="center">
  Built with ❤️ for the future of hiring
</p>
