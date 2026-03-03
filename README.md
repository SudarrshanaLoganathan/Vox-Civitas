# VOX CIVITAS – Civic AI Complaint Prioritization Platform

VOX CIVITAS is a full‑stack demo platform where citizens can file civic complaints, and an AI‑driven backend prioritizes them by urgency and sentiment for authorities and admins. This repo is structured for Replit/Vite + React on the client and Express + Drizzle ORM + SQLite on the server.

---

## Features

- **Citizen portal**
  - Signup & login with password and show/hide (eye icon) support.
  - File new complaints with title, description, location, and category.
  - Track complaint status and see recent activity on the landing page.

- **AI‑assisted prioritization**
  - Complaints enriched with:
    - `sentimentScore` and `sentimentLabel`
    - `priorityScore` (0–10) and `urgency` (e.g. High/Medium/Low)
    - `priorityReason` explanation text
  - Evaluation page with **accuracy / precision / recall / F1** and a confusion matrix.

- **Role‑based access control**
  - `citizen`: can file and view complaints, but **cannot change status**.
  - `authority`: can view all complaints and **change complaint status** based on AI prioritization.
  - `admin`: everything authority can do **plus**:
    - Manage user roles (promote/demote citizens/authorities/admins).
    - View evaluation metrics and analytics.

---

## Project Structure

- `client/` – React + Vite frontend
  - `src/main.tsx` – React entrypoint
  - `src/App.tsx` – router and global providers
  - `src/context/AuthContext.tsx` – auth state, login, logout
  - `src/pages/`
    - `Landing.tsx` – public home (shows signed‑in user name)
    - `Login.tsx` / `Signup.tsx` – auth pages (with eye icon for password)
    - `Dashboard.tsx`, `Tracking.tsx`, `FileComplaint.tsx`, `ComplaintDetails.tsx`
    - `Evaluation.tsx` – AI model evaluation metrics
    - `AuthorityDashboard.tsx` – authority‑only complaint management
    - `AdminUsers.tsx` – admin‑only user/role management
  - `src/components/Navigation.tsx` – top nav with role‑aware tabs
  - `src/components/ProtectedRoute.tsx` – redirects unauthenticated users to `/login`

- `server/` – Express + Drizzle + SQLite backend
  - `index.ts` / `routes.ts` – server bootstrap and API routes
  - `storage.ts` – database CRUD for users, complaints, stats, evaluation metrics

- `shared/`
  - `schema.ts` – Drizzle models for `users`, `complaints`, `evaluationMetrics`, etc.
  - `routes.ts` – typed API route definitions shared by client + server

---

## Getting Started

Prerequisites:

- Node.js 18+ (or Replit environment)

Install dependencies (from repo root):

```bash
npm install
```

Run the dev server (Express + Vite configured together via `vite.config.ts`):

```bash
npm run dev
```

Open the client in your browser (typically `http://localhost:5173` or as shown in the terminal).

---

## Authentication & Roles

- **Signup**: creates a `citizen` user (`role = 'citizen'`) via `POST /api/signup`.
- **Login**: authenticates against `users` table via `POST /api/login`, returning `{ id, username, role }`.  
  The frontend stores this in `localStorage` as `auth_user`.
- **Role usage in API calls**:
  - Frontend sends `X-User-Role` header (from the stored user) for sensitive routes.
  - Server enforces:
    - `PATCH /api/complaints/:id/status` – only `authority` or `admin`.
    - `GET /api/users`, `PATCH /api/users/:id/role` – only `admin`.

To create your first admin/authority:

1. Sign up normally (creates a `citizen`).
2. Update that user’s `role` to `"admin"` or `"authority"` directly in the SQLite DB (or via a migration/seed).
3. After logging in as admin, you can manage roles via **Admin Users** (`/admin/users`).

---

## Key Screens

- **Citizen**
  - `Landing` – overview + “Signed in as {username}”
  - `File Complaint` – submit new reports
  - `Tracking` – filter/search complaints and see statuses

- **Authority (`/authority`)**
  - See all complaints with AI urgency and priority.
  - Update status (Pending/In Progress/Resolved/Rejected).

- **Admin**
  - `Admin Users` (`/admin/users`) – view all users and change roles.
  - `Evaluation` (`/admin/evaluation`) – see model performance metrics and confusion matrix.

---

## Notes & Limitations

- Passwords are stored in plain text for demo simplicity.  
  For production, add hashing (e.g. bcrypt) and proper session/JWT handling.
- AI fields (`sentimentScore`, `priorityScore`, `priorityReason`, etc.) can be populated by a real ML model or a background job; current implementation is suitable as an academic/demo scaffold.

---

## License

This project is intended for academic/demonstration purposes. Adapt it as needed for your coursework or prototypes.


