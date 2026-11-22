# uniFindNepal

**University & Major Information Management System (Nepal)**  
*SDG 4 — Quality Education | Database Design Project (DBSN-F2026)*

`uniFindNepal` is a centralized higher-education database and read-only REST API built to help +2 graduates in Nepal explore Federal and Provincial universities, constituent campuses, faculties, academic courses, degree levels, and provincial availability.

---

## Project Structure

```text
.
├── backend/                     # Strictly read-only Express.js REST API
│   ├── server.js                # Express app + 405 write-guard + serves frontend/dist
│   ├── db.js                    # mysql2 pool + SELECT-only SQL guard
│   ├── data/
│   │   └── academicEnrichment.js
│   └── routes/
│       ├── dashboard.js         # GET /api/dashboard & /api/dashboard/search
│       ├── universities.js      # GET /api/universities & /api/universities/:slug
│       ├── campuses.js          # GET /api/campuses & /api/campuses/:slug
│       ├── courses.js           # GET /api/courses & /api/courses/:slug
│       ├── provinces.js         # GET /api/provinces & /api/provinces/:slug
│       ├── faculties.js         # GET /api/faculties
│       └── degreeLevels.js      # GET /api/degree-levels
├── frontend/                    # React 19 + React Router 7 + Vite 6 UI
│   ├── index.html
│   ├── vite.config.js           # Dev server (:5173) with /api proxy → :3000
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── styles.css
│       ├── hooks/useApp.jsx     # Saved shortlist (localStorage) & toasts
│       ├── components/          # Layout, Cards
│       └── pages/               # Home, Universities, Campuses, Courses, Provinces, About
├── database/                    # MySQL schema, full seed dump, and CSV tables
│   ├── university_major_db.sql  # Complete DDL + seed data (one-step import)
│   ├── schema.sql               # DDL only (10 normalized tables in 3NF)
│   └── csv/                     # Raw CSV exports for all 10 tables
├── docs/                        # EER diagram, WPRs, and Final Report
│   ├── Final_EER.drawio
│   ├── Final_EER.drawio.png
│   ├── Number of records.png
│   └── DBSN-F2026 - *.docx
├── .env.example                 # Sample MySQL environment config
├── .gitignore
└── package.json
```

---

## Database Overview (`university_major_db`)

Designed in **3NF** with 10 normalized tables (620 total records):

| Table | Records | Description |
|---|---:|---|
| `PROVINCE` | 7 | All 7 provinces of Nepal |
| `UNIVERSITY` | 21 | Federal and Provincial universities with headquarters |
| `FEDERAL_UNIVERSITY` | 15 | Disjoint specialization of `UNIVERSITY` |
| `PROVINCIAL_UNIVERSITY` | 6 | Disjoint specialization of `UNIVERSITY` |
| `UNIVERSITY_CONTACT_EMAIL` | 42 | Multivalued contact emails per university |
| `CAMPUS` | 136 | Constituent campuses with location, university, and province |
| `FACULTY` | 34 | Academic faculties/institutes and standard durations |
| `CAMPUS_FACULTY` | 136 | M:N mapping between campuses and faculties |
| `FACULTY_COURSE` | 132 | Academic courses offered under each faculty |
| `FACULTY_DEGREE_LEVEL` | 91 | Degree levels (`Bachelor`, `Master`, `PhD`, etc.) per faculty |

![EER Diagram](docs/Final_EER.drawio.png)

---

## Quick Start

### 1. Import the MySQL Database
```bash
mysql -u root -p < database/university_major_db.sql
```

### 2. Configure Environment Variables
```bash
cp .env.example .env
# Edit .env with your local MySQL credentials
```

### 3. Install, Build & Run
```bash
npm install
npm install --prefix frontend
npm run build
npm start
```

Open `http://localhost:3000` (or run `npm run dev` + `npm run dev:frontend` for hot-reload at `http://localhost:5173`).

### Main Endpoints
- `GET /api/health` — Database connection status
- `GET /api/dashboard` — Live counts, provincial breakdown, featured institutions, and 9 academic categories
- `GET /api/dashboard/search?q=TU` — Unified search across universities, campuses, courses, and provinces
- `GET /api/universities` / `GET /api/universities/:slug`
- `GET /api/campuses` / `GET /api/campuses/:slug`
- `GET /api/courses` / `GET /api/courses/:slug`
- `GET /api/provinces` / `GET /api/provinces/:slug`
- `GET /api/faculties` / `GET /api/degree-levels`

---

## Authors
- **Aryal Sunil** (2530117)
- **Bista Ujjwal** (2530113)
