# مبارزة المعلومات — Information Duel 🏆
A bilingual (Arabic/English) two-player trivia game powered by Google Gemini AI. Players compete across 6 customizable categories, answering questions worth 200, 400, or 600 points each.

---

## 🔴 Live Preview

[![Live Demo](https://img.shields.io/badge/Live%20Demo-information--duel.vercel.app-black?style=for-the-badge&logo=vercel)](https://information-duel.vercel.app/)

> 🎮 **[Play now → https://information-duel.vercel.app/](https://information-duel.vercel.app/)**

---

## ✨ Features
- **Bilingual support** — Full Arabic (RTL) and English (LTR) UI with seamless switching
- **AI-generated questions** — Google Gemini 2.5 Flash generates fresh trivia questions on every game
- **Language-aware prompting** — Questions are generated in Arabic when playing in Arabic, English when playing in English
- **Two-player local play** — Both players can answer each question; host decides who answered correctly
- **Customizable categories** — Choose from 14 built-in categories or add your own
- **60-second timer** per question with visual urgency cues
- **Game rules panel** — Collapsible rules section on the setup screen
- **Score tracking** — Live score display with turn indicator
- **End screen** — Winner announcement with final scores, or tie detection

---

## 🗂️ Project Structure
```
src/
├── components/
│   ├── CategoryList.tsx     # Category selection grid with custom category support
│   ├── EndScreen.tsx        # Game over screen with winner / tie announcement
│   ├── ErrorScreen.tsx      # Error state with retry support
│   ├── GameBoard.tsx        # Main 6×6 trivia grid with player scores
│   ├── LoadingScreen.tsx    # Animated loading screen during AI generation
│   ├── PlayerScore.tsx      # Individual player score card
│   ├── QuestionCell.tsx     # Single clickable cell in the game grid
│   ├── QuestionScreen.tsx   # Full-screen question + answer reveal UI
│   └── SetupScreen.tsx      # Game configuration + rules panel
├── hooks/
│   └── useTimer.ts          # Reusable countdown timer hook
├── i18n/
│   ├── index.ts             # i18next initialization
│   ├── ar.json              # Arabic translations
│   └── en.json              # English translations
├── services/
│   └── api.ts               # Gemini API integration with language-aware prompts
├── types/
│   └── index.ts             # TypeScript interfaces (Player, Category, Question, etc.)
├── App.tsx                  # Root component — game state machine
├── main.tsx                 # React entry point
├── index.css                # Global styles with RTL/LTR support
└── index.html               # HTML shell with dynamic lang/dir
```

---

## 🚀 Getting Started
### Prerequisites
- Node.js 18+
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)

### Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd information-duel

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

### Environment Variables
Create a `.env` file in the root:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

### Run Locally
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production
```bash
npm run build
npm run preview
```

---

## 🎮 How to Play
1. **Setup** — Enter a game name, two player names, and select exactly **6 categories**
2. **Generate** — The AI generates 36 questions (6 per category) in the selected language
3. **Take turns** — Players alternate choosing a question from the grid
4. **Answer** — The current player has **60 seconds** to answer before the host reveals the answer
5. **Award points** — The host taps the player who answered correctly, or selects "Nobody Answered"
6. **Win** — The player with the most points when all questions are answered wins!

### Points System
| Points | Difficulty |
|--------|-----------|
| 200    | Easy      |
| 400    | Medium    |
| 600    | Hard      |

---

## 🌍 Internationalization
The game supports full Arabic and English localization, toggled via the language switcher in the top corner.

- **Arabic** → RTL layout, Gemini prompt and questions in Arabic
- **English** → LTR layout, Gemini prompt and questions in English

The selected language is persisted in `localStorage` and applied to both the UI (`dir` attribute) and the AI question generation prompt.

---

## 🧩 Categories

### Football (كرة القدم)
- English Premier League
- Spanish La Liga
- Italian Serie A
- German Bundesliga
- French Ligue 1
- World Cup
- UEFA Champions League
- Arab National Teams

### General (عامة)
- History
- Geography
- Science
- Cinema
- Music
- General Sports

You can also add **custom categories** of your own, classified as either Football or General.

---

## 🛠️ Tech Stack
| Tool | Purpose |
|------|---------|
| [React](https://react.dev/) | UI framework |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [Vite](https://vitejs.dev/) | Build tool & dev server |
| [Tailwind CSS v4](https://tailwindcss.com/) | Utility-first styling |
| [i18next + react-i18next](https://react.i18next.com/) | Internationalization |
| [Axios](https://axios-http.com/) | HTTP client |
| [Google Gemini 2.5 Flash](https://deepmind.google/technologies/gemini/) | AI question generation |