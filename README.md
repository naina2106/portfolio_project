# Portfolio Project — Custom CMS + Backend API + Next.js Frontend

A complete full-stack portfolio built from scratch with **zero third-party headless CMS platforms**:

| Service | Folder | Tech Stack | Default URL |
| :--- | :--- | :--- | :--- |
| **Backend API (Custom CMS)** | `backend/` | Node.js, Express, `sql.js` (SQLite, PostgreSQL schema included), JWT access + refresh tokens, Multer, Zod, Nodemailer | `http://localhost:5000` |
| **Admin Panel (CMS Studio)** | `admin/` | React 18, Vite, Tailwind CSS, React Router, Lucide Icons | `http://localhost:5173` |
| **Portfolio Frontend** | `frontend/` | Next.js 15 (App Router), React 19, Tailwind CSS, Dynamic SEO + Sitemap | `http://localhost:3000` |

## Quick Start

### Option 1 — Run everything with one PowerShell script
```powershell
.\start-all.ps1
```

### Option 2 — Start each service manually
```powershell
# 1. Backend CMS API
cd backend
npm run seed      # seeds admin user & sample content (idempotent)
npm run dev       # http://localhost:5000

# 2. Custom CMS Admin Panel
cd admin
npm run dev       # http://localhost:5173

# 3. Portfolio Frontend
cd frontend
npm run dev       # http://localhost:3000
```

## Default Admin Credentials
- **Email:** `admin@portfolio.dev`
- **Password:** `Admin123!`

Change these in `backend/.env` before deploying to production.

## Database Tables
1. `users` — Admin accounts (bcrypt hashed passwords)
2. `refresh_tokens` — SHA-256 hashed rotating JWT refresh tokens
3. `about` — Singleton profile, headline, bio, metrics, social links
4. `skills` — Categorized skills with proficiency %
5. `projects` — Case studies, slugs, tech stacks, featured & draft status
6. `blogs` — Articles, markdown content, tags, reading time, publish state
7. `experience` — Work & education timeline with highlights
8. `testimonials` — Client quotes & star ratings
9. `services` — Service offerings, deliverables & pricing labels
10. `messages` — Contact form submissions with status & email dispatch flag
11. `media` — Uploaded image metadata & local file URLs

A production PostgreSQL / Supabase schema matching all tables is included at `backend/src/db/schema.postgres.sql`.

## REST API Endpoints (available under both `/api/*` and `/*`)
- **Auth**: `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`
- **About**: `GET /api/about`, `PUT /api/about`
- **Skills**: `GET /api/skills`, `POST /api/skills`, `PUT /api/skills/:id`, `DELETE /api/skills/:id`
- **Projects**: `GET /api/projects`, `GET /api/projects/:idOrSlug`, `POST /api/projects`, `PUT /api/projects/:id`, `DELETE /api/projects/:id`
- **Blogs**: `GET /api/blogs`, `GET /api/blogs/:idOrSlug`, `POST /api/blogs`, `PUT /api/blogs/:id`, `DELETE /api/blogs/:id`
- **Experience**: `GET /api/experience`, `POST /api/experience`, `PUT /api/experience/:id`, `DELETE /api/experience/:id`
- **Testimonials**: `GET /api/testimonials`, `POST /api/testimonials`, `PUT /api/testimonials/:id`, `DELETE /api/testimonials/:id`
- **Services**: `GET /api/services`, `POST /api/services`, `PUT /api/services/:id`, `DELETE /api/services/:id`
- **Media Upload**: `POST /api/upload/image`, `GET /api/media`, `DELETE /api/media/:id`
- **Contact & Inbox**: `POST /api/contact`, `GET /api/messages`, `PATCH /api/messages/:id`, `DELETE /api/messages/:id`
- **Dashboard Stats**: `GET /api/stats`

## Deployment Checklist
- **Backend (`backend/`)**: Deploy to Render or Railway. Set `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_ORIGINS`, `PUBLIC_BASE_URL`, and optional `SMTP_*` variables.
- **Admin Panel (`admin/`)**: Deploy to Vercel or Netlify. Set `VITE_API_URL` and `VITE_PORTFOLIO_URL`.
- **Portfolio Frontend (`frontend/`)**: Deploy to Vercel or Netlify. Set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_ADMIN_URL`.
