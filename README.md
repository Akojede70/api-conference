
### How to set the project up


## Getting Started

Clone the repo and install dependencies:

```bash
git clone https://github.com/Akojede70/api-conference.git
cd api-conference
yarn install
```

create a `.env` file at the root of the project:

- `VITE_API_URL` – base URL of the backend API
- `VITE_GOOGLE_CLIENT_ID` – Google OAuth client ID for login

Then start the dev server:

```bash
yarn dev
```

The app runs on Vite's default port (usually `http://localhost:5173`).





## Payments (Monnify)

The app supports a payment providers, Monnify, used across textbook orders, subscriptions, live classes, and exam payments.

Monnify checkout works as a full-page redirect rather than an in-page modal. When a user picks Monnify, the app calls the backend to initialize a transaction and get a checkout URL, then redirects the user to Monnify's hosted payment page. When Monnify redirects back, a global handler picks up the payment reference from the URL and calls the backend to verify the transaction before showing success or failure.

Backend endpoints used:
- Initialize transaction: `POST /student/monnify/initialize-transaction`
- Verify transaction: `GET /student/monnify/verify-transaction`




## Problem & Story

JUPEB requires students to study 3 courses, and each course typically needs about 4 textbooks. At ₦7,000–₦8,000 per book (before printing/photocopy costs, which keep rising with paper prices), that's roughly ₦28,000–₦32,000 in textbooks *per course* — and ₦84,000–₦96,000 across all 3 courses for one student. For many Nigerian families, that's before live class access, past questions, or exam fees are even factored in.

Physical textbooks are the single biggest cost driver in a JUPEB student's prep — not tuition, not exams. If that cost could be broken, the rest of the platform becomes accessible too.

**What we built:** we digitized and bundled the required textbooks for each course into the platform itself, at a fraction of the physical cost (≈₦_____ vs ≈₦90,000+ for physical copies), and built everything a student needs around that bundle: live classes, practice questions, past questions, and exam access — all in one place instead of scattered across bookshops, tutors, and printers.

**Why Monnify:** once the offer was affordable, the barrier moved to payment. This isn't a checkout for a one-off purchase — it's what stands between a student and every course, every textbook bundle, every live class. It had to work reliably for how Nigerian families actually pay, including bank transfer, not just card. So Monnify was integrated alongside Paystack to make sure a failed card isn't the reason a student can't access material they need.

Instead of a parent finding ₦90,000+ for textbooks across three courses, they pay once, affordably, through a checkout that works whether they have a card or not — and the student is reading the material minutes later, not weeks later after chasing down secondhand copies.
