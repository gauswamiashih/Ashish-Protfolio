# Gauswami Ashish — Full-Stack & AI Systems Portfolio

[![Typing SVG](https://readme-typing-svg.demolab.com?font=Syne&size=24&pause=1000&color=3b82f6&width=540&lines=Gauswami+Ashish+Devpuri;Full-Stack+%26+AI+Systems+Engineer;Multimodal+AI+%26+LLM+Security;Interactive+Web+Architectures)](https://git.io/typing-svg)

A next-generation, interactive dark-tech portfolio engineered for **Gauswami Ashish Devpuri** (B.Tech Computer Engineering, Ganpat University UVPCE · 2023–2027 · CGPA `7.36 / 10`). Designed to showcase production AI/ML platforms, full-stack SaaS applications, ongoing internships, and high-craft interactive UX.

[![Live Portfolio](https://img.shields.io/badge/Live_Portfolio-ashish--protfolio--phi.vercel.app-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://ashish-protfolio-phi.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-gauswamiashih-020408?style=for-the-badge&logo=github)](https://github.com/gauswamiashih)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Gauswami_Ashish-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/gauswami-ashish-078870293)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

---

## ✨ What Makes This Portfolio Unique

- **🌌 Living Cosmic Nebula & Falling Starfield (`CosmicWallpaper.jsx`):** A fixed, multi-layered cosmic backdrop combining a drifting nebula image with scroll-driven parallax and hue shifts—so every section feels subtly distinct—paired with a 60fps HTML5 Canvas of twinkling falling stars and diagonal shooting meteors.
- **🛸 3D Holographic Avatar Core:** A floating, rotating wireframe sphere displaying the profile avatar with orbiting light nodes above the living cosmic nebula sky.
- **⌘ Command Palette (`Ctrl + K` / `⌘K`):** Spotlight-style quick launcher (`CommandPalette.jsx`) to search and jump to any section, open project portals, switch themes, or copy contact email using keyboard navigation (`↑` `↓` `Enter` `Esc`).
- **🖥️ Interactive Project Portals & Hash Routing:** Instead of static cards, clicking **Details** or **Launch Portal** opens full interactive sub-views (`FindIt AI` CLIP similarity simulator, `UDANPATH` eligibility & role accounts breakdown, `ZENiX AI` 3D voice/OS portal, `Planto.` interactive storefront, `NagrikSetu`, and `Brotherhood Clothing`) with browser **Back/Forward** hash routing (`#findit`, `#zenix`, `#planto`, `#details/...`).
- **💼 Live Internships & Progress Tracker:** Dedicated **Internships & Cohorts** section tracking active work, completed milestones, and pending modules across **Pynexia Tech Cohort** and **SWYNEX** with direct repository links.
- **🤖 Built-in Portfolio AI Chatbot (`PortfolioChatbot.jsx`):** Conversational assistant with quick-action chips (`Projects`, `UDANPATH`, `FindIt AI`, `Internships`, `Skills`, `ZENiX AI`) and Web Speech API voice output.
- **📟 Interactive `GAUSWAMI-OS` Terminal:** Embedded collapsible terminal supporting `help`, `whoami`, `skills`, `projects`, `neofetch`, `hack`, `theme [blue|emerald|pink]`, and `clear`.
- **🎨 4-Theme Dynamic Engine & Micro-UX:** Instant switching between **Cyber Blue**, **Midnight Purple**, **Emerald Green**, and **Neon Pink** themes, top scroll-progress neon bar, optional Web Audio sound FX, 1-click **Copy Email** feedback, and full `prefers-reduced-motion` + keyboard accessibility.

---

## 🚀 Featured Projects

| Project | Category | Highlights | Links |
| :--- | :--- | :--- | :--- |
| **UDANPATH (उड़ान पथ)** | AI / ML | 0–100% Exam Eligibility Engine, 50+ Exams, Student DNA & ATS Scanner, Gemini AI Guide, 1-Click Guest Demo | [Live](https://udanpath.vercel.app/) · [GitHub](https://github.com/gauswamiashih/UDANPATH) |
| **FindIt AI** | AI / ML | PyTorch CLIP ViT-B/32 Multimodal Search, Haversine Geolocation, Celery/Redis, WebSockets, QR Tags, 62/62 Pytest | [Live](https://find-it-ai-liard.vercel.app/) · [GitHub](https://github.com/gauswamiashih/FindIt-AI) |
| **NagrikSetu** | Full-Stack | Smart Civic SaaS for Complaint Tracking, Leaflet + OpenStreetMap Geolocation, Role-Based Dashboards | [Live](https://nagriksetu-main.vercel.app/) · [GitHub](https://github.com/gauswamiashih/Nagriksetu-main) |
| **ZENiX AI** | AI / ML | 3D Siri + Alexa Hybrid Orb, Speech Sentiment AI, Web Speech API, OS Task Automation | *Interactive Portal* |
| **Brotherhood Clothing** | Full-Stack | Luxury Multi-Vendor Fashion Marketplace, Google OAuth + JWT, Admin Approval, Vendor Analytics | [Live](https://brotherhood-ebon-omega.vercel.app/) |
| **Planto.** | UI / 3D | Forest-Green Glassmorphic Botanical Storefront with Organic Canvas Leaf Particles | *Interactive Portal* |

---

## 💼 Active Internships & Cohorts

- **Pynexia Tech Cohort — AI & Machine Learning Intern (`In Progress`)**: Classical AI Foundations, State-Space Search (`BFS`, `A*`), Rule-Based Systems, and Minimax Game AI in Python ([Pynexia Repo](https://github.com/gauswamiashih/Pynexia)).
- **SWYNEX — Data Science & ML Pipeline Intern (`In Progress`)**: End-to-end EDA, data cleaning, feature engineering, and leak-free `scikit-learn` preprocessing pipeline on the Telco Customer Churn dataset ([SWYNEX Repo](https://github.com/gauswamiashih/SWYNEX-Dataset-Exploration-Preprocessing)).

---

## 🛠️ Latest Tech Stack & Performance Architecture

- **Core Frontend:** React 19.2, Vite 8.0 (Rolldown bundling with `manualChunks` for `vendor-react` & `vendor-supabase`), JavaScript (ES Modules)
- **Code-Splitting:** `React.lazy()` + `Suspense` splits `FindIt`, `Zenix`, `Planto`, and `ProjectDetails` into on-demand chunks, keeping the initial entry bundle compact (~`122 kB` / `31 kB` gzip)
- **Visuals & Styling:** Scoped CSS Glassmorphism (`App.css`, `index.css`), CSS 3D Perspective Mockups, HTML5 Canvas (`CosmicWallpaper`, `Particles`), `prefers-reduced-motion` support
- **Backend & Messaging:** Supabase (`@supabase/supabase-js`), Resend Serverless Contact API (`api/`), anti-spam honeypot protection
- **Tooling & SEO:** ESLint 10 (`eslint-plugin-react-hooks`, `react-refresh`), Open Graph & Twitter `summary_large_image` metadata

---

## 📂 Project Structure

```text
Ashish-Protfolio-main/
├── api/                         # Serverless contact endpoint
├── public/                      # Static assets (avatar.jpg, cosmic-nebula.jpg, favicon.svg, icons.svg)
├── src/
│   ├── assets/                  # Bundled static assets
│   ├── components/              # Reusable UI & interactive widgets
│   │   ├── CosmicWallpaper.jsx  # Living nebula + 60fps falling stars & shooting meteors canvas
│   │   ├── CommandPalette.jsx   # Ctrl+K / ⌘K quick launcher modal
│   │   └── PortfolioChatbot.jsx # Interactive AI portfolio assistant + styles
│   ├── portals/                 # Lazy-loaded interactive project portals
│   │   ├── FindIt.jsx & .css    # FindIt AI CLIP simulator & architecture portal
│   │   ├── ProjectDetails.jsx   # Case-study portal for live projects
│   │   ├── Zenix.jsx & .css     # 3D voice & OS assistant portal
│   │   └── Planto.jsx & .css    # Botanical storefront showcase
│   ├── data/
│   │   └── portfolioData.jsx    # Centralized projects, skills, internships, certs, and nav data
│   ├── lib/
│   │   └── supabase.js          # Supabase client initialization
│   ├── services/
│   │   └── contactService.js    # Supabase + Resend contact submission handler
│   ├── App.jsx & App.css        # Main portfolio shell, carousel, sections, and hash routing
│   └── main.jsx & index.css     # App entry point and base design tokens
├── index.html                   # SEO, Open Graph, and Twitter Card metadata
└── vite.config.js               # Vite 8 + Rolldown manual chunking configuration
```

---

## 🏆 Certifications & Recognition

- **Certified LLM Security Professional (CLLMSP)** — Red Team Leaders
- **Gen AI on AWS** — AWS Student Builder Groups, Ganpat University
- **2nd Position — Cyber Hackathon** — UVPCE / Ganpat University TechVerse 2026
- **AI Impact Summit 2026** — Mission Upskill India Participant
- **Startovate Participation Certificate** — IEEE Gujarat Section & IEEE India Council

---

## 📬 Connect

- **GitHub:** [github.com/gauswamiashih](https://github.com/gauswamiashih)
- **LinkedIn:** [Gauswami Ashish](https://www.linkedin.com/in/gauswami-ashish-078870293)
- **Email:** `gauswamiashish760@gmail.com`
