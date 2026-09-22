# Vishwa Portfolio — Architecture & Feature Guide

This document describes the full architecture, features, and developer guidance for the Vishwa Portfolio project. It's intended for someone building a portfolio for another person using this codebase.

Table of contents
- Overview
- Tech stack
- Repo layout
- Data models (MongoDB / Mongoose)
- API endpoints
- Frontend structure
- Admin panel features
- Authentication & security
- Environment & configuration
- Development workflow
- Deployment
- Migrations & data normalization
- Extensibility and customization checklist
- Accessibility, SEO, monitoring
- Troubleshooting & common fixes

---

**Overview**

This is a full-stack portfolio application with a React (Vite) frontend and an Express + Mongoose backend. Admin users edit a single Portfolio document which drives the public site. The admin area provides content editing, account/security settings, message management, and site settings (e.g., easter-egg toggle).

**Tech stack**
- Frontend: React (JSX), Vite, Tailwind/CSS utilities, vanilla JS hooks and components.
- Backend: Node.js (ES modules), Express, Mongoose (MongoDB), bcryptjs, jsonwebtoken.
- Database: MongoDB Atlas or self-hosted MongoDB.
- Dev tooling: npm, Vite, optional Docker for deployment.

**Repo layout (key files/folders)**
- /client — React app (Vite)
  - /src
    - /api — thin wrappers for API calls (e.g., `portfolioApi.js`)
    - /components — UI elements and section components (Hero, About, Projects, Contact, Skills, canvases, overlays)
    - /context — `AuthContext.jsx`, `ThemeContext.jsx` (evilMode)
    - /hooks — `usePortfolio.js`, `useEasterEgg.js` (konami-like trigger), `useEasterEgg.js`
    - /pages — `Home.jsx`, `AdminDashboard.jsx`, `AdminLogin.jsx`, `AdminMessages.jsx`
- /server — Express app
  - /models — `Portfolio.js`, `Admin.js`, `Message.js`
  - /routes — `portfolio.js`, `auth.js`, `contact.js`, `messages.js`
  - /middleware — `auth.js` (JWT), other middleware
  - `index.js` — app bootstrap and route mounting
  - migration scripts (e.g., `migrateSkills.js`)
- `.env` — environment variables used in development (MONGO_URI, JWT_SECRET, ADMIN_* etc.)
- /docs — project documentation (this file)

**Data models**
- Portfolio (single document): top-level fields: `hero`, `about`, `contact`, `meta`, `experience`, `projects`, `skills`, `education`, `marquee`, etc. Each sub-object contains display content plus arrays for items. Projects include `githubUrl` and `liveUrl`.
- Admin: credentials and hashed password, security question/answer, profile fields.
- Message: `name`, `email`, `message`, `ip`, timestamps — stored by `POST /api/contact` and managed by admin via `/api/messages`.

**API Endpoints (summary)**
- Public
  - `GET /api/portfolio` — returns the portfolio document used by the public site.
  - `POST /api/contact` — stores contact form submissions (`Message` model).
- Auth
  - `POST /api/auth/login` — admin login (username + password) → returns JWT
  - `POST /api/auth/forgot-password` / `POST /api/auth/reset-password` — security-question-based recovery flows
  - `GET /api/auth/profile` — returns admin profile (protected)
  - `PUT /api/auth/profile` — update admin profile (protected)
- Portfolio management (protected)
  - `PUT /api/portfolio` — replace/update the portfolio document (admin)
  - `PUT /api/portfolio/:section` — update a single section
- Messages (protected)
  - `GET /api/messages` — list messages for admin
  - `DELETE /api/messages/:id` — delete a message

All protected routes use `Authorization: Bearer <token>` and are validated with `authMiddleware` which verifies JWT using `JWT_SECRET`.

**Frontend architecture**
- Data flow
  - `usePortfolio` hook fetches `/api/portfolio` on site load, returns `{ data, loading, error, setData }`. Admin uses `setData` after deploy to refresh data in the client.
- Contexts
  - `AuthContext` manages JWT token, login/logout, and localStorage keys (`adminToken`, `adminUsername`).
  - `ThemeContext` manages visual theme and `evil-mode` state persisted to localStorage.
- Pages & Components
  - `Home.jsx` composes sections and wires up `useEasterEgg` and `usePortfolio`.
  - `AdminDashboard.jsx` provides a sidebar navigation of sections and a large dynamic form for editing each section.
  - Section components (Hero, About, Projects) render the public views based on `data`.
- Client features
  - Project cards show GitHub and Live links when provided.
  - Contact form posts to `/api/contact` and reports success/failure to user.
  - Easter Egg: Konami-style keyboard sequence and a rapid brand click toggle `Evil Mode` (can be disabled from admin site settings).

**Admin panel features**
- Sectioned editor (Hero, About, Contact, Meta, Experience, Projects, Skills, Education, Account).
- Account security: change username, password, security question/answer.
- Messages: view, copy email, delete messages received from contact form.
- Site Settings: toggle to enable/disable `Evil Mode` (saved as `meta.evilModeAllowed`).
- Skills normalization: client & server normalize legacy skill shapes (strings/numbers → `{ name, value }`).

**Authentication & Security**
- Passwords: hashed with `bcryptjs` when stored in `Admin` model.
- Tokens: JWT signed with `JWT_SECRET`, stored client-side in `localStorage` (`adminToken`).
- Protected routes: `authMiddleware` verifies token and attaches admin info to `req`.
- Rate limiting: route-specific `express-rate-limit` used for sensitive endpoints (login, forgot/reset); global limiter removed to avoid blocking verification/profile.
- Security questions: used for password recovery and reset flows; answers should be hashed in DB for extra safety (current implementation may store hashed answers — validate before production).
- Environment: `.env` contains secrets — ensure `.env` is in `.gitignore` and rotated before sharing publicly.

**Environment & configuration**
Important env vars used in the project (.env):
- `MONGO_URI` — connection string for MongoDB Atlas
- `JWT_SECRET` — JWT signing secret
- `ADMIN_USERNAME`, `ADMIN_PASSWORD` — initial bootstrap admin credentials (hashed on save)
- `ADMIN_SECURITY_QUESTION`, `ADMIN_SECURITY_ANSWER` — initial security Q/A
- `PORT` — server port
- `NODE_ENV`, `CLIENT_ORIGIN` — deployment settings

**Development workflow**
- Install dependencies
  - Server: `cd server && npm install`
  - Client: `cd client && npm install`
- Run dev
  - Start server (nodemon or node): `node server/index.js` (or `npm run dev` if configured)
  - Start client: `cd client && npm run dev`
- Build
  - Client: `cd client && npm run build`
  - Server: build step not required; ensure `NODE_ENV=production` and run `node server/index.js` behind a process manager.

**Deployment recommendations**
- Host server on Node-friendly platform (Heroku, Render, DigitalOcean App Platform, AWS Elastic Beanstalk) or Docker container.
- Use managed MongoDB (Atlas) with proper IP access and credentials.
- Serve built client from static hosting or via server (e.g., serve `client/dist` with Express or host on Netlify/Vercel).
- Use HTTPS and secure headers; rotate `JWT_SECRET` and admin credentials.

**Migrations & Data normalization**
- The repo contains `migrateSkills.js` to normalize legacy skill entries. Run migration scripts when data shape changes.
- Server-side validation normalizes `skills` on incoming portfolio updates via `normalizeSkillsInPayload(body)` before saving.

**Extensibility & customization checklist**
If you're making a portfolio for another person, follow these steps:
1. Set up environment and MongoDB; update `.env`.
2. Create or log in as admin (use `ADMIN_*` env variables if initial seeding exists).
3. In Admin → `01/Hero` → update name, title, and hero copy.
4. `02/About` → update bio, signature and images.
5. `03/Contact` → set `email` and `phone`.
6. `06/Projects` → add projects with `githubUrl` and `liveUrl`. Provide visuals if desired.
7. `07/Skills` → add skills with `name` and `value`.
8. `09/Account` → set username/password and security question. Optionally disable Evil Mode.
9. Deploy changes (`Deploy Changes`) to update public site.
10. Test contact form, and check `Messages` in admin.

**Accessibility, SEO & analytics**
- Use semantic HTML in section components; headings and ARIA attributes are present in components.
- Meta fields are stored in `meta.siteName`, `meta.siteTitle`, `meta.siteDescription` — update for SEO.
- Add an analytics provider by inserting the snippet in the public `index.html` or via a dedicated component.

**Monitoring, logging & backups**
- Monitor server logs and error output (use PM2/forever). Capture errors and unexpected 500s.
- Backup MongoDB data using Atlas backups or `mongodump`.
- Consider adding logging for important events (admin login, deploy, toggle evil-mode) to an `audit` collection.

**Troubleshooting & common fixes**
- 401 on save: token expired — require admin to re-login. Client clears token and redirects to `/admin/login` on 401.
- Rate-limit errors: per-route limiters are used; increase limits if necessary or adjust rate-limiter config.
- Legacy data shapes: run migration scripts or rely on server-side normalization.

**Future enhancements**
- Immediate-save toggle for site settings (no Deploy Changes required).
- Admin UI: mark messages read/unread, export CSV, message reply via email.
- Add image/media asset management (uploads + CDN) for project screenshots.
- Multi-admin support with roles and permissions.
- Add tests (unit + integration) and CI pipeline.

---

If you want, I can:
- Generate a shorter Quick Start README for non-technical editors.
- Add step-by-step onboarding tasks to the Admin UI for content migration.
- Produce diagrams (component tree, request flow) as Mermaid diagrams.


Created: docs/ARCHITECTURE.md
