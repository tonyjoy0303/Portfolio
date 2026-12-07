# Personal Portfolio Website

A full-stack personal portfolio website for **Tony Joy** (AI/ML Engineer & Full-Stack Developer), featuring an interactive 3D UI, dynamic content powered by MongoDB Atlas, a built-in Resume viewer/downloader, a Contact form, and a protected Admin dashboard for live CRUD management.

---

## About

This portfolio showcases my projects, technical skills, specialized services, internships, education, and certifications in one cohesive single-page experience. All portfolio content, media assets (profile avatar and project cover images), resume PDF/pages, and visitor contact inquiries are stored in **MongoDB Atlas** and managed through a dedicated **Admin Portal** (`/admin`).

---

## Features

- **Responsive Design & Dark/Light Mode** — Clean, mobile-first layout built with Tailwind CSS and a persistent theme toggle.
- **Interactive 3D Elements** — Custom 3D robot & scroll-driven 3D visuals powered by Three.js.
- **Projects Showcase** — Filterable/scrollable project cards with cover images, tech tags, GitHub links, and live demo links.
- **Skills, Services, Experience & Education** — Categorized skill stacks, specialized services, internship timeline, academic history, and certifications.
- **Built-in Resume Viewer & Download** — Interactive modal with All Pages / Single Page views, zoom controls, print support, and PDF download served from MongoDB.
- **Contact Section** — Persists visitor inquiries directly to MongoDB (with optional Web3Forms email relay).
- **Protected Admin Dashboard (`/admin`)** — Token-authenticated portal to update profile details & avatar, manage projects/skills/experience/education/certifications, upload images to MongoDB, review inquiries, and check/sync database status.

---

## Technologies Used

### Frontend
- **React 19** & **TypeScript**
- **Vite 6**
- **Tailwind CSS v4**
- **React Router DOM**
- **Three.js** (3D graphics)
- **Motion** (`motion/react` animations)
- **Lucide React** (icons)

### Backend & Database
- **Node.js** & **Express**
- **MongoDB Atlas** (`mongodb` official Node.js driver)
- **tsx** (TypeScript execution)
- **dotenv**

---

## Screenshots

> Add screenshots of your deployed site (e.g., inside `public/screenshots/` or `docs/`) and update the paths below:

| Home & Hero | Projects Showcase |
| :---: | :---: |
| ![Home Screenshot](public/workspace.png) | ![Projects Screenshot](public/actory.webp) |

| Admin Dashboard | Contact Section |
| :---: | :---: |
| *Add Admin screenshot here* | *Add Contact screenshot here* |

---

## Live Demo

- **Frontend (Vercel):** `https://your-portfolio.vercel.app` *(replace with your deployed Vercel URL)*
- **Backend API (Render):** `https://your-portfolio-backend.onrender.com/api/health` *(replace with your deployed Render URL)*

---

## Installation (Run Locally)

### 1. Clone the repository
```bash
git clone https://github.com/your-username/portfolio.git
cd portfolio
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

Required variables in `.env`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/
MONGODB_DB=portfolio
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD=your-strong-password
AUTH_SECRET=your-random-32-char-secret
```

Optional variables:
```env
VITE_WEB3FORMS_ACCESS_KEY=
VITE_API_URL=
FRONTEND_URL=
```

### 4. Seed initial data & media into MongoDB
```bash
npm run seed:mongo
```

### 5. Start the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser (and [http://localhost:3000/admin](http://localhost:3000/admin) for the Admin Portal).

### 6. Production build & start
```bash
npm run build
NODE_ENV=production npm start
```
