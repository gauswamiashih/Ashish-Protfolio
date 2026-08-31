# ⚡ ZENiX AI: Multi-Platform Smart Assistant Ecosystem

Welcome to the **ZENiX AI** workspace. This repository is organized as a clean, multi-platform ecosystem showcasing three distinct implementations of the ZENiX AI Smart Assistant:

1. 🖥️ **Desktop Assistant (Tkinter + Node.js)**: A lightweight desktop client interface with standard utilities, system command executions, and simulated voice and mood feedback.
2. 🌐 **Web Assistant (Flask + SQLite + HTML5/CSS3)**: A full-stack web application with user registration, secure JWT authentication, and advanced audio mood detection powered by Hugging Face Transformers.
3. 🤖 **JarvisOS (FastAPI + React/Vite + PyAutoGUI)**: A modern React-based automation dashboard capable of executing operating system commands (like launching browsers, opening tools, typing texts, and controlling media) via Python's desktop automation APIs.

---

## 📂 Project Architecture

```
c:\ZENiXai/
├── desktop-assistant/          # Tkinter Desktop App + Node/Express backend + voice scripts
│   ├── backend/                # Express node application (API serving & python runner)
│   ├── frontend/               # Dashboard HTML/CSS/JS UI served by Node.js
│   ├── voice/                  # Python voice assistant logic (listener, mood simulator)
│   ├── scripts/                # Python assistant automation scripts (speak, file manager)
│   ├── zenix.py                # Main Tkinter desktop assistant GUI entrypoint
│   ├── zenix.spec              # PyInstaller build config
│   └── requirements.txt        # Desktop assistant python requirements
│
├── web-assistant/              # Flask Backend + Vanilla HTML/CSS/JS Frontend
│   ├── backend/                # Flask application (Users DB, Speech-to-text API)
│   │   ├── app.py              # Main Flask server (SQLAlchemy, JWT auth, endpoints)
│   │   ├── mood_detect.py      # Audio speech-to-text & Transformers Sentiment Pipeline
│   │   └── requirements.txt    # Python requirements (Flask, PyJWT, transformers, etc.)
│   └── frontend/               # Glowing particle landing page, login, dashboard, admin
│
├── jarvis-os/                  # FastAPI Backend + React/Vite/Tailwind Frontend
│   ├── backend/                # FastAPI application
│   │   ├── main.py             # Server code (Webbrowser automation, PyAutoGUI execution)
│   │   └── requirements.txt    # Python requirements
│   └── frontend/               # React Vite UI (Vite React app, tailwind config, build specs)
│
└── README.md                   # Main Project Documentation (This File)
```

---

## 🚀 Setup & Execution Guide

### Prerequisites
Make sure you have the following installed on your system:
- **Python 3.8+**
- **Node.js 16+ & npm**
- **Microphone access** (required for voice commands and mood detection)

---

### 1. 🖥️ Desktop Assistant Setup

The Desktop Assistant uses a Tkinter frontend, which communicates with a Node.js Express server to execute system actions.

#### Step A: Run the Backend Server
```bash
cd desktop-assistant/backend
npm install
node server.js
```
The server will start running at `http://localhost:3000`.

#### Step B: Start the Python GUI client
1. Install Python requirements:
   ```bash
   cd desktop-assistant
   pip install -r requirements.txt
   ```
2. Run the main assistant window:
   ```bash
   python zenix.py
   ```
3. Alternately, run the separate voice assistant interface:
   ```bash
   python voice/main_gui.py
   ```

---

### 2. 🌐 Web Assistant Setup

The Web Assistant features a Flask backend that leverages transformers (DistilBERT) for sentiment analysis from user audio inputs.

#### Step A: Install dependencies
```bash
cd web-assistant/backend
pip install -r requirements.txt
```

#### Step B: Start the Flask App
```bash
python app.py
```
The server will launch at `http://localhost:5000` and automatically serve the static web files in `web-assistant/frontend`.

---

### 3. 🤖 JarvisOS Setup

JarvisOS offers an automation platform that triggers physical actions on your computer (like typing text or opening specific websites).

#### Step A: Start the FastAPI Backend
1. Install Python requirements:
   ```bash
   cd jarvis-os/backend
   pip install -r requirements.txt
   ```
2. Launch the server:
   ```bash
   python main.py
   ```
The backend API will run at `http://localhost:8000`.

#### Step B: Launch the React Frontend
1. Install node packages:
   ```bash
   cd jarvis-os/frontend
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
Open the output URL (usually `http://localhost:5173`) in your browser to interact with the OS controller.

---

## 📄 License & Attribution
Designed & developed for the **ZENiX AI** portfolio showcase.
Created by Gauswami.
