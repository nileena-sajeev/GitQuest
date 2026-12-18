# GitQuest — Learn Git. Master GitHub.

A story-driven interactive learning game that teaches Git and GitHub through simulated terminal missions.

Inspired by OverTheWire Bandit, GitQuest helps students and beginner developers practice real Git workflows—from initializing repositories to resolving merge conflicts, synchronizing remotes, opening pull requests, and rebasing—inside a safe, browser-based virtual environment.

---

## Features

- **Interactive terminal** — Command-line simulator with command history (`ArrowUp` / `ArrowDown`), clear controls, and immediate repository feedback.
- **Simulated Git engine** — Pure TypeScript virtual repository engine supporting `git init`, `git status`, `git add`, `git commit`, `git log`, `git branch`, `git checkout`, `git merge`, `git remote`, `git push`, `git fetch`, `git pull`, `git stash`, `git reset`, `git rebase`, and virtual `touch`.
- **8 progressive missions** — Sequential quests from `Mission 01: Repository Foundations` through `Mission 08: Advanced Operations`.
- **Branching and merging** — Independent branch histories, working tree snapshot restoration, fast-forward merges, and 3-way merge commits.
- **Merge conflict resolution** — Interactive virtual conflict editor modal that validates removal of conflict markers before staging and committing.
- **Remote repositories** — Virtual `origin` remote tracking, push validation (including non-fast-forward rejection), fetch, and pull synchronization.
- **Simulated GitHub pull requests** — Built-in GitHub HQ UI for creating, reviewing, approving, and merging pull requests offline.
- **Stash, reset, and rebase** — Stack-based `git stash`, `--soft`/`--mixed`/`--hard` reset modes (with destructive action confirmation), and rebase conflict handling.
- **XP and achievements** — Progressive level system (Levels 1–7), milestone achievements, duplicate XP prevention, and `localStorage` persistence.
- **Responsive UI** — Dark developer-themed interface tested across desktop, laptop, tablet, and mobile viewports.

---

## Tech Stack

- **React** (`react`, `react-dom`)
- **TypeScript**
- **Vite**
- **Tailwind CSS** (`@tailwindcss/vite`)
- **React Router** (`react-router-dom`)
- **Lucide React**
- **Vitest**
- **localStorage** (client-side mission and XP persistence)

---

## Screenshots

> Add real captured screenshots here when publishing your portfolio repository.

- **Landing page**: `![GitQuest Landing Page](docs/screenshots/landing-page.png)` *(placeholder)*
- **Dashboard**: `![GitQuest Player Dashboard](docs/screenshots/dashboard.png)` *(placeholder)*
- **Mission workspace**: `![GitQuest Mission Workspace](docs/screenshots/mission-workspace.png)` *(placeholder)*
- **Conflict resolution**: `![GitQuest Conflict Editor](docs/screenshots/conflict-resolution.png)` *(placeholder)*
- **GitHub simulator**: `![GitQuest GitHub Headquarters](docs/screenshots/github-simulator.png)` *(placeholder)*

---

## Installation

```bash
git clone <repository-url>
cd GitQuest
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

---

## Testing & Verification

Run TypeScript typechecking, production build, and the Vitest unit test suite:

```bash
npx tsc -b
npm run build
npx vitest run
```

---

## Deployment (Vercel)

GitQuest is configured as a single-page application (SPA) with [vercel.json](vercel.json) rewriting all routes (`/dashboard`, `/play/mission-01`–`/play/mission-08`) to `/index.html`.

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in **Vercel**.
3. Use the default Vite settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Deploy. Direct refreshes on `/dashboard` and `/play/mission-01`–`/play/mission-08` are handled by `vercel.json`.

---

## Future Enhancements

The following features are planned for future iterations and are **not** currently implemented:

- Real GitHub OAuth
- Backend progress persistence
- Multiplayer challenges
- AI-powered hints
- More advanced Git missions
