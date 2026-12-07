# 🧠 Memory Keeper – AI‑Assisted Digital Diary

![AI Powered](https://img.shields.io/badge/AI-Powered-blue)
![Full Stack](https://img.shields.io/badge/Full--Stack-App-green)
![Voice Input](https://img.shields.io/badge/Voice-Enabled-orange)
![Mood Detection](https://img.shields.io/badge/Mood-Aware-purple)
![Status](https://img.shields.io/badge/Status-Active-success)

> A modern digital diary enhanced with AI to capture, understand, and revisit personal memories.

## 🔗 Live Demo

**Try it here: [ai-memory-keeper-two.vercel.app](https://ai-memory-keeper-two.vercel.app)**

> **Note:** The backend runs on a free Render instance, so the first load may take up to a minute while the server wakes up. Saved memories may reset when the server restarts.

---

## Overview

Memory Keeper is a thoughtfully designed full-stack web application that enables users to write, store, and revisit daily journal entries in a warm, vintage-inspired interface.

By integrating intelligent features such as **voice input** and **AI-driven mood detection**, the platform transforms journaling into a more intuitive and emotionally aware experience, helping users not only record memories but also gain meaningful insights over time.

---

## Features

- **Daily Journaling:** Create, edit, and delete personal memory entries.
- **Voice-to-Text:** Write memories using voice input via browser speech recognition.
- **AI Mood Detection:** Automatically detects the mood of a memory based on its content.
- **Photo Attachments:** Add images to memories for richer storytelling.
- **Memory Lock (Time Capsule):** Lock memories until a selected future date.
- **Calendar Recap:** View and revisit memories by date.
- **Search & Tags:** Organize and find memories easily.

---

## Technologies Used

### Frontend
- **React.js** – User interface development
- **HTML5 & CSS3** – Layout and vintage-themed styling
- **JavaScript (ES6+)**
- **Vite** – Development and build tool

### Backend
- **Node.js**
- **Express.js** – REST API
- **SQLite** – Lightweight database
- **Multer** – Media upload handling

### Deployment & Tools
- **Vercel** – Frontend hosting
- **Render** – Backend hosting
- **Git & GitHub** – Version control
- **Web Speech API** – Voice-to-text functionality

---

## Project Structure

```
AI-memory-keeper/
├── backend/     # Express + SQLite API
├── frontend/    # React + Vite app
└── README.md
```

---

## Prerequisites

- Node.js (v18 or later recommended)
- npm or yarn
- A modern web browser (Chrome recommended for voice features)

---

## Installation (Run Locally)

1. Clone the repository:
   ```bash
   git clone https://github.com/tfregixx/AI-memory-keeper.git
   cd AI-memory-keeper
   ```

2. Start the backend server:
   ```bash
   cd backend
   npm install
   npm start
   ```
   The API runs at http://localhost:4000

3. In a new terminal, start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open your browser and visit http://localhost:5173

---

## Environment Variables

| Where | Variable | Purpose |
|-------|----------|---------|
| Frontend (Vercel) | `VITE_API_URL` | URL of the deployed backend (no trailing slash) |
| Backend (Render) | `FRONTEND_URL` | URL of the deployed frontend, used to restrict CORS |
| Backend | `PORT` | Set automatically by the host; defaults to 4000 locally |

---

## Deployment

| Part | Platform | Settings |
|------|----------|----------|
| Frontend | Vercel | Root directory `frontend`, preset Vite, build `npm run build`, output `dist` |
| Backend | Render | Root directory `backend`, build `npm install`, start `npm start`, health check `/health` |

- Live frontend: https://ai-memory-keeper-two.vercel.app
- Backend health check: https://ai-memory-keeper.onrender.com/health

Both platforms redeploy automatically when changes are pushed to the `main` branch.

---

## How It Works

1. The user writes a journal entry using text or voice input.
2. The backend stores the memory in a SQLite database.
3. Mood detection analyzes the text and tags the memory with a mood.
4. Memories can be searched, tagged, locked, or revisited later.
5. The UI presents memories in an aesthetic, diary-inspired layout.

---

## Example Use Cases

1. Writing daily personal journals
2. Preserving meaningful life events
3. Tracking emotional patterns over time
4. Creating private memory time capsules

---

## Future Enhancements

- User authentication and cloud sync
- Persistent cloud database (so memories survive server restarts)
- Encrypted memory storage
- Export memories as PDF or printable diary
- Advanced AI summarization and insights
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
