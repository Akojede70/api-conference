# EaseReads Dashboard

An educational platform dashboard for students (JUPEB program), built as a Progressive Web App (PWA).

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18.3 + TypeScript 5.8 |
| Build | Vite 7.1 |
| Styling | Tailwind CSS 4 |
| State | Redux Toolkit + Redux Persist |
| Routing | React Router DOM 7 |
| API | Axios with JWT interceptors |
| Charts | Chart.js + React Circular Progressbar |
| Video | HLS.js + React Player |
| Payments | Paystack |
| Auth | Google OAuth |
| PWA | vite-plugin-pwa + Workbox |

---

## Features

- **Overview** — Dashboard with streaks, study time, leaderboard, and live lecture info
- **Textbooks** — Subject/topic browser with document reader
- **Past Questions** — Legacy exam practice
- **Exams** — Timed practice exams with scoring and solution review
- **Quiz** — Quick assessments
- **Video Tutorials** — HLS video streaming organized by topic
- **Live Class** — Upcoming class listings
- **Analytics** — Performance metrics and progress tracking
- **Subscriptions** — Plans, Paystack payment, and transaction history
- **Profile / Help / Referrals** — Supporting pages

---

## Architecture

- **Routing**: Public auth routes (`/auth/*`) vs protected app routes (`/*`)
- **State**: Single `auth-slice` managing user credentials, program, streak, and level
- **API**: Axios instance auto-attaches JWT; 401 responses clear auth and redirect
- **Services**: Modular service files per domain (`exams.ts`, `textbook.ts`, etc.) in `src/service/`
- **Types**: All TypeScript interfaces in `src/types/`

---

## Code Conventions

### ESLint

All contributors must install the ESLint extension. Rules are configured in `eslint.config.js`:

- No `console.log` statements
- No unused variables
- Strict TypeScript usage

You will see red underlines for ESLint violations during development — the app still runs, but **you cannot commit or push to GitHub** without passing all ESLint rules. Familiarize yourself with the errors and how to resolve them.

### TypeScript

- Prefer explicit types over `any`. Using `any` is a last resort and must be disabled per line, not globally.
- Types for pages are written in `src/types/`. Types for components are written within the component file.

### Error Handling

When working with `try/catch` for API calls, use this pattern to silence unused variable errors:

```ts
try {
  // API call
} catch (err) {
  void err;
}
```

---

## Git Workflow

1. Pull the latest `develop` branch
2. Create a new branch from `develop` and implement your feature
3. Push your branch and open a PR to `develop`
4. Once tested and approved, merge into `develop`
5. `main` is reserved for production releases

---

## Environment Variables

Create a `.env` file at the project root with:

```
VITE_API_URL=<backend API URL>
VITE_PAYSTACK_PUBLIC_KEY=<Paystack public key>
VITE_GOOGLE_CLIENT_ID=<Google OAuth client ID>
```

---

## Getting Started

```bash
npm install
npm run dev
```
