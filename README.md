# 🛡️ Pocket Guardian

> Your AI-powered personal finance companion — with humor, personality, and a budget that fights back.

Pocket Guardian is a premium, production-ready personal finance web app. Track expenses, manage budgets, set savings goals, and handle debts — all with a witty companion that knows your name and isn't afraid to call out impulse purchases.

![Pocket Guardian](https://via.placeholder.com/1200x600/0a0a0f/7c6cff?text=Pocket+Guardian)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 💸 **Expense Tracking** | Add, edit, delete expenses with categories, need/want flags, and impulse detection |
| 🎯 **Budget Management** | Monthly budgets + per-category limits with beautiful progress bars |
| 🚀 **Savings Goals** | Track progress toward any financial goal with emoji and deadlines |
| 🤝 **Debt Tracker** | Track who owes you and who you owe, with settlement tracking |
| 📊 **Analytics** | Spending trends, category breakdowns, needs vs wants, 6-month charts |
| 😂 **Impulse Dialogs** | Funny, personalized warnings before impulse purchases |
| 🔐 **JWT Auth** | Secure access + refresh token authentication |
| 📱 **Mobile-First** | Bottom navigation on mobile, sidebar on desktop |

---

## 🛠️ Tech Stack

### Frontend
- **React** + **TypeScript** + **Vite**
- **Tailwind CSS** — dark glassmorphism design
- **Framer Motion** — smooth animations
- **Zustand** — lightweight state management
- **React Hook Form** — fast forms
- **Recharts** — interactive charts
- **React Router DOM** — client-side routing
- **Lucide React** — icons

### Backend
- **FastAPI** — modern Python API framework
- **SQLAlchemy** — ORM with PostgreSQL
- **Alembic** — database migrations
- **JWT (python-jose)** — authentication
- **Passlib** — password hashing
- **Pydantic** — data validation

### Infrastructure
- **Frontend** → Vercel
- **Backend** → Render
- **Database** → Supabase (PostgreSQL)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.14+
- A [Supabase](https://supabase.com) account (free tier works)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/pocket-guardian.git
cd pocket-guardian
```

### 2. Set up the Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env
# Edit .env with your values (see Environment Variables section)
```

### 3. Set up the Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Edit .env with your API URL
```

### 4. Run locally

**Terminal 1 — Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open http://localhost:5173 🎉

---

## 🔧 Environment Variables

### Backend (`backend/.env`)

```env
DATABASE_URL=postgresql+psycopg://user:password@host:5432/dbname
SECRET_KEY=your-super-secret-key-minimum-32-characters
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
FRONTEND_URL=http://localhost:5173
```

> **Getting your Supabase DATABASE_URL:**
> 1. Go to [supabase.com](https://supabase.com) → New Project
> 2. Settings → Database → Connection string → **URI**
> 3. Replace `[YOUR-PASSWORD]` with your actual password
> 4. Change `postgresql://` to `postgresql+psycopg://`

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:8000/api/v1
```

---

## 🌐 Deployment

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/pocket-guardian.git
git push -u origin main
```

### Step 2: Deploy Backend to Render

1. Go to [render.com](https://render.com) → New → Web Service
2. Connect your GitHub repository
3. Select the **`backend`** folder as root directory
4. Settings:
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add Environment Variables:
   - `DATABASE_URL` — your Supabase connection string
   - `SECRET_KEY` — a random 32+ character string
   - `FRONTEND_URL` — your Vercel URL (add after deploying frontend)
6. Deploy!

### Step 3: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repository
3. Set **Root Directory** to `frontend`
4. Add Environment Variable:
   - `VITE_API_URL` — your Render backend URL + `/api/v1`
     (e.g., `https://pocket-guardian-api.onrender.com/api/v1`)
5. Deploy!

### Step 4: Update CORS

Go back to Render → Environment Variables → Update `FRONTEND_URL` to your Vercel URL.

---

## 📁 Project Structure

```
pocket-guardian/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py       # Settings from env vars
│   │   │   ├── database.py     # SQLAlchemy setup
│   │   │   └── security.py     # JWT + password hashing
│   │   ├── models/             # Database models
│   │   │   ├── user.py
│   │   │   ├── expense.py
│   │   │   ├── budget.py
│   │   │   ├── goal.py
│   │   │   └── debt.py
│   │   ├── routers/            # API endpoints
│   │   │   ├── auth.py
│   │   │   ├── expenses.py
│   │   │   ├── budgets.py
│   │   │   ├── goals.py
│   │   │   ├── debts.py
│   │   │   └── analytics.py
│   │   ├── schemas/
│   │   │   └── schemas.py      # Pydantic models
│   │   └── main.py             # FastAPI app
│   ├── alembic/                # Database migrations
│   ├── requirements.txt
│   ├── render.yaml             # Render deployment config
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.tsx      # Sidebar + bottom nav
    │   │   └── ProtectedRoute.tsx
    │   ├── data/
    │   │   └── messages.ts     # Funny impulse messages
    │   ├── lib/
    │   │   └── api.ts          # Centralized API client
    │   ├── pages/
    │   │   ├── AuthPage.tsx    # Login + Register
    │   │   ├── DashboardPage.tsx
    │   │   ├── ExpensesPage.tsx
    │   │   ├── BudgetsPage.tsx
    │   │   ├── GoalsPage.tsx
    │   │   ├── DebtsPage.tsx
    │   │   └── AnalyticsPage.tsx
    │   ├── stores/
    │   │   └── authStore.ts    # Zustand auth state
    │   ├── types/
    │   │   └── index.ts        # TypeScript types
    │   ├── App.tsx
    │   └── main.tsx
    ├── vercel.json             # Vercel SPA config
    └── .env.example
```

---

## 🔑 API Reference

All protected endpoints require: `Authorization: Bearer <access_token>`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login and get tokens |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| GET | `/api/v1/auth/me` | Get current user |
| GET/POST | `/api/v1/expenses/` | List / create expenses |
| PUT/DELETE | `/api/v1/expenses/{id}` | Update / delete expense |
| POST | `/api/v1/budgets/` | Set monthly budget |
| GET | `/api/v1/budgets/{month}/{year}` | Get budget for month |
| GET/POST | `/api/v1/goals/` | List / create goals |
| PUT/DELETE | `/api/v1/goals/{id}` | Update / delete goal |
| GET/POST | `/api/v1/debts/` | List / create debts |
| GET | `/api/v1/analytics/monthly` | Monthly stats |
| GET | `/api/v1/analytics/trends` | 6-month spending trend |

API docs available at: `http://localhost:8000/docs`

---

## 🎨 Design Philosophy

Pocket Guardian follows a dark, premium aesthetic inspired by Linear, Revolut, and Arc Browser:

- **Color palette:** Deep space background (#0a0a0f) with purple (#7c6cff) and coral (#ff6c8a) accents
- **Typography:** Inter for UI, Sora for display/headings
- **Motion:** Subtle entry animations, smooth transitions via Framer Motion
- **Mobile-first:** Touch-friendly targets, bottom nav on mobile

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License — feel free to use this for personal or commercial projects.

---

*Built with ❤️ and a healthy dose of financial anxiety.*
