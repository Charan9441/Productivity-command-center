# ⚔️ Productivity Command Center

A high-performance, gamified productivity dashboard designed to turn your daily tasks into an epic RPG adventure. Built with React, TailwindCSS, and framer-motion.

## 🌟 Key Features

### 🎮 Gamified Task Management
*   **Quest Log**: Create and manage tasks with difficulty ratings (Easy/Medium/Hard) and XP rewards.
*   **Board View**: Visualize your quests in a Kanban-style board grouped by categories like Work, Health, and Learning.
*   **RPG Progression**: Earn XP, level up, and unlock achievements as you complete real-world tasks.

### 🛡️ The Armory & Evolution System
*   **Evolving Gear**: Collect items like the "Grav-Lifter Badge" or "Zero-G Halo" frame.
*   **Automatic Upgrades**: Items visually evolve (change shape/glow) as you accumulate Focus Minutes (e.g., Stage 1 -> Stage 2 at 1000 mins).
*   **XP Shop**: Spend your hard-earned XP on themes and power-ups.

### ⚡ Focus & Productivity Tools
*   **Focus Timer**: Integrated Pomodoro timer that tracks your deep work sessions.
*   **Focus Mode**: One-click "Zen Mode" that hides all distractions and maximizes your active workspace.
*   **Calculator Widget**: A built-in, glassmorphic calculator for quick computations without leaving the app.
*   **World Clock**: Track time across different zones with a 3D-tilted widget.

### 🎨 Premium UI/UX
*   **Design System**: "Neon Rogue" aesthetic with deep slate backgrounds, vibrant gradients, and glassmorphism.
*   **Interactive 3D**: Widgets feature a parallax tilt effect that reacts to your mouse movement.
*   **Profile Editor**: Customize your avatar and display name with a persistent profile system.

## 🛠️ Tech Stack

*   **Frontend**: React.js, TailwindCSS, Framer Motion, Lucide Icons
*   **Backend**: Node.js, Express (Local API for persistence)
*   **Auth**: Firebase Authentication
*   **State Management**: React Context API
*   **Data**: Local in-memory storage (JSON persistence)

## 🚀 Getting Started

1.  **Start the Backend Server**:
    ```bash
    cd quest-log-server
    npm run dev
    ```

2.  **Launch the Dashboard**:
    ```bash
    cd quest-log-client
    npm start
    ```
3.  Open [http://localhost:3001](http://localhost:3001) to begin your adventure!

## 📸 Project Structure

*   `src/pages/`: Main application views (Dashboard, QuestLog, Armory, etc.)
*   `src/components/`: Reusable UI widgets (TiltCard, Calculator, QuestCard)
*   `src/contexts/`: Global state (Auth, User Data, Themes)
*   `src/layouts/`: Responsive layout wrappers
