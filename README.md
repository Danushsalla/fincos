# MoneyMood – Your Financial Personality Analyzer

> **"Your Money. Your Mood. Your Personality."**  
> Built for the **FinCosmos Fastathon**.

MoneyMood is an AI-powered behavioral finance web application that analyzes your spending habits in Indian Rupees (₹), classifies your unique financial personality, calculates a 0–100 Financial Mood Score, simulates savings scenarios in real time, and lets you chat with **MoodMate**, your AI Financial Therapist.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS v4, Recharts, Lucide Icons
- **Backend:** Python Flask, Flask-CORS, Pandas, NumPy, SQLite
- **AI Therapist (MoodMate):** Google Gemini API (`google-genai`) with an automatic, data-grounded rule-based fallback engine

## Project Structure

```
fincosmos/
├── .env.example
├── README.md
├── backend/
│   ├── app.py            # Flask API endpoints & CSV upload
│   ├── analyzer.py       # Pandas analytics, 6-axis personality, Mood Score & recommendations
│   ├── db.py             # SQLite persistence
│   ├── moodmate.py       # MoodMate AI Financial Therapist (Gemini + fallback)
│   ├── sample_data.py    # Realistic ₹ sample dataset & CSV template
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api.js
        ├── index.css
        ├── utils/format.js
        └── components/
            ├── LandingPage.jsx
            ├── Navbar.jsx
            ├── DashboardView.jsx
            ├── ExpensesView.jsx
            ├── PersonalityView.jsx
            ├── MoodGauge.jsx
            ├── MoodMateChat.jsx
            └── WhatIfSimulator.jsx
```

## Setup & Running Locally

### 1. Backend (Flask API on port 5055)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

*(Optional)* Copy `.env.example` to `.env` and add your `GEMINI_API_KEY` to enable Gemini-powered MoodMate responses. Without a key, MoodMate automatically uses its built-in rule-based behavioral engine.

### 2. Frontend (React + Vite on port 5174)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5174` in your browser, click **Load Demo Data**, and explore all features!
