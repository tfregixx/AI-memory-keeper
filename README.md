<p align="center">
  <img src="frontend/public/logo.svg" alt="Memory Keeper logo" width="100" />
</p>

# 🧠 Memory Keeper – AI‑Assisted Digital Diary

![AI Powered](https://img.shields.io/badge/AI-Powered-blue)
![Full Stack](https://img.shields.io/badge/Full--Stack-App-green)
![Voice Input](https://img.shields.io/badge/Voice-Enabled-orange)
![Mood Detection](https://img.shields.io/badge/Mood-Aware-purple)
![Status](https://img.shields.io/badge/Status-Active-success)

> A modern digital diary enhanced with AI to capture, understand, and revisit personal memories.

## 🔗 Live Demo

**[ai-memory-keeper-two.vercel.app](https://ai-memory-keeper-two.vercel.app)**

> **Note:** The backend runs on a free Render instance. After a period of inactivity the first request can take about 18 seconds while the server wakes up, and saved entries may be reset when the server restarts.

---

## Overview

Memory Keeper is a full-stack web application for writing, storing, and revisiting daily journal entries in a warm, vintage-inspired interface.

It combines **voice input** with **AI-based mood detection**, so journaling feels more intuitive and emotionally aware, and helps users see how they felt over time.

---

## Features

- **Daily Journaling:** Create and browse personal memory entries.
- **AI Mood Detection:** Each entry is classified as happy, sad, angry, or neutral using Google's Gemini model, with an automatic keyword-based fallback if the AI is unavailable.
- **Voice-to-Text:** Write memories using voice input via browser speech recognition (best in Chrome).
- **Photo Attachments:** Add images to memories.
- **Memory Lock (Time Capsule):** Lock memories until a selected future date.
- **Calendar Recap:** View and revisit memories by date.
- **Search & Tags:** Organize and find memories easily.
- **Accessible UI:** Labelled form controls, image alt text, semantic landmarks, and WCAG AA colour contrast.

### In progress

These exist in the codebase but are not yet enabled on the hosted backend:

- AI rewrite, weekly digest, and recommendations
- Editing, deleting, and favouriting entries

---

## Measured Results

| Area | Result | How it was measured |
|------|--------|---------------------|
| Accessibility | **40 → 100** (Lighthouse) | Mobile profile, Slow 4G throttling |
| SEO | **82 → 100** (Lighthouse) | Same conditions |
| Best Practices | **96 → 100** (Lighthouse) | Same conditions |
| Performance | **99** (Lighthouse) | LCP 1.6 s, 0 ms blocking time |
| API response time | **91 ms median** | 60 requests over 3 runs, warm server, from India to a Singapore-hosted instance |
| Mood detection accuracy | **40% → 100%** | Keyword baseline scored 8/20 on a 20-sentence set; the Gemini classifier scored 20/20 on that set and 20/20 on a second 20-sentence set, with no errors |
| Mood detection latency | **about 0.8 s median** | Added time per save, measured in local tests |

> The mood tests used 40 hand-written sentences, so treat them as a quick benchmark, not proof of accuracy on all real-world entries.

---

## Technologies Used

### Frontend
- **React.js** – User interface
- **HTML5 & CSS3** – Layout and vintage-themed styling
- **JavaScript (ES6+)**
- **Vite** – Development and build tool

### Backend
- **Node.js**
- **Express.js** – REST API
- **SQLite** – Lightweight database
- **Multer** – Media upload handling
- **Google Gemini API** – Mood classification

### Deployment & Tools
- **Vercel** – Frontend hosting
- **Render** – Backend hosting
- **Git & GitHub** – Version control
- **Web Speech API** – Voice-to-text

---

## Project Structure

```
AI-memory-keeper/
├── backend/      # Express + SQLite API, mood classifier (mood.js)
├── frontend/     # React + Vite app
└── README.md
```

---

## Prerequisites

- Node.js (v20 or later recommended)
- npm or yarn
- A modern web browser (Chrome recommended for voice features)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) (optional; without it, mood detection uses the keyword fallback)

---

## Installation (Run Locally)

1. Clone the repository:
   ```bash
   git clone https://github.com/tfregixx/AI-memory-keeper.git
   cd AI-memory-keeper
   ```

2. Create `backend/.env`:
   ```
   PORT=4000
   GEMINI_API_KEY=your-key-here
   GEMINI_MODEL=gemini-2.5-flash
   ```
   Never commit this file; it is listed in `.gitignore`.

3. Start the backend:
   ```bash
   cd backend
   npm install
   npm start
   ```

4. In a new terminal, start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. Open http://localhost:5173

---

## Environment Variables

| Where | Variable | Purpose |
|-------|----------|---------|
| Backend | `GEMINI_API_KEY` | Enables AI mood classification (falls back to keywords if missing or failing) |
| Backend | `GEMINI_MODEL` | Model name, defaults to `gemini-2.5-flash` |
| Backend | `FRONTEND_URL` | Frontend address allowed by CORS (defaults to any origin) |
| Backend | `PORT` | Set automatically by the host; defaults to 4000 locally |
| Frontend | `VITE_API_URL` | URL of the deployed backend, without a trailing slash |

---

## Deployment

| Part | Platform | Settings |
|------|----------|----------|
| Frontend | Vercel | Root directory `frontend`, preset Vite, build `npm run build`, output `dist` |
| Backend | Render | Root directory `backend`, build `npm install`, start `npm start` |

- Live frontend: https://ai-memory-keeper-two.vercel.app
- Backend health check: https://ai-memory-keeper.onrender.com/health

Both platforms redeploy automatically when changes are pushed to `main`.

---

## How It Works

1. The user writes a journal entry using text or voice input.
2. The backend sends the entry text to the Gemini API to classify its mood. If the call fails or times out (5 seconds), a simple keyword check is used instead.
3. The entry, tags, and mood are stored in a SQLite database.
4. Memories can be searched, tagged, locked, or revisited later.
5. The UI presents memories in an aesthetic, diary-inspired layout.

---

## Privacy

Entry text is sent to Google's Gemini API for mood classification. Avoid entering sensitive personal information on the public demo. Database files and environment files are excluded from the repository.

---

## Example Use Cases

1. Writing daily personal journals
2. Preserving meaningful life events
3. Tracking emotional patterns over time
4. Creating private memory time capsules

---

## Future Enhancements

- User authentication and cloud sync
- Persistent cloud database, so entries survive server restarts
- Encrypted memory storage
- Export memories as PDF or printable diary
- AI summarization and insights
- Better mood analysis (negation, mixed emotions)
- Mobile application support

---

## Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a new branch
3. Make your changes
4. Submit a pull request

---

## License

This project is developed for educational purposes.
You may reuse or modify the code with proper attribution.

---

## Acknowledgments

- Open-source libraries and frameworks used in this project
- The web development and open-source community
- Academic guidance and inspiration
