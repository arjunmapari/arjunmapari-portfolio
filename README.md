# Arjun Mapari — Personal Developer Portfolio

A modern, dark-themed personal developer portfolio built with **React**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, **Lucide React**, and **React Router**.

## Highlights

- Obsidian-navy glassmorphic interface with indigo, violet, and cyan gradient accents
- Full dark/light theme toggle persisted to `localStorage` without flash-of-unstyled-content
- Scroll-linked progress bar, active section navigation indicator, spotlight cards, and reduced-motion support
- Interactive **Projects** showcase with category filters, lazy-loaded previews, and accessible case-study modal
- Live **GitHub Activity** section querying the GitHub REST API and contribution calendar (zero fabricated statistics)
- Real **Contact Form** backed by a Vercel serverless function (`/api/contact.ts`) using Resend API with validation, sanitization, and honeypot spam protection (zero fake success messages)
- Downloadable vector PDF resume (`public/resume/Arjun-Mapari-Resume.pdf`)
- Protected **Admin Panel** (`/admin` & `/admin/login`) with username/password cookie auth, Dashboard analytics (projects, certificates, skills, profile views), and full CRUD for Projects, Certificates/PDFs, Profile/Cover/Resume uploads, Skills with proficiency levels, Education, and Experience
- Custom animated **404 Page**, SVG favicon, Open Graph banner, `robots.txt`, `sitemap.xml`, and JSON-LD `Person` schema

## Local Development

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm dev

# Type-check and build for production
pnpm run typecheck
pnpm run build

# Preview the production build locally
pnpm run preview
```

## Customization Guide

All personal information, links, skills, projects, education, and achievements are centralized under `src/data/`:

| What to update | File |
| --- | --- |
| Name, title, bio, GitHub/LinkedIn, email, profile photo, resume path | `src/data/siteConfig.ts` |
| Technical skill categories | `src/data/skills.ts` |
| Projects, descriptions, tech badges, repo & live URLs | `src/data/projects.ts` |
| Diploma & current B.Tech/B.E. education entries | `src/data/education.ts` |
| AWS badges, certifications, online learning, academic achievements | `src/data/achievements.ts` |
| Profile headshot image | Place photo at `public/profile.jpg` and set `profileImage: '/profile.jpg'` in `src/data/siteConfig.ts` |
| Resume PDF | Replace `public/resume/Arjun-Mapari-Resume.pdf` |
| Project screenshots | Replace images inside `src/assets/projects/` |
| Production SEO domain | Update `public/robots.txt` and `public/sitemap.xml` |

## Admin Panel & Database Setup

Visit `/admin` (or click the subtle **Admin** link in the footer) to manage Projects, Certificates (including image & PDF uploads), Profile Photo, Cover Image, Resume PDF, Skills (with proficiency levels), Education, Experience, and About content.

### Local Development (`pnpm dev`)
- First-time visit to `/admin/login` offers a local setup form that creates your username and scrypt-hashed password in `.env.admin.local` (gitignored).
- All edits and uploads save immediately to `src/data/portfolioOverrides.json`, `src/data/portfolioMetrics.json`, and `public/uploads/`.

### Production on Vercel (Optional Neon PostgreSQL Persistence)
1. In **Vercel Project Settings → Environment Variables**, set:
   - `ADMIN_USERNAME` — your admin username
   - `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`) — your admin password
   - `ADMIN_SESSION_SECRET` — random 32+ char hex string
   - `DATABASE_URL` — Neon PostgreSQL connection string for persistent cloud storage & media uploads
2. Redeploy. Without `DATABASE_URL`, Vercel serves the static files committed in your repository.

## Contact Form Delivery Setup

The contact form never shows fake success messages. Choose **one** real delivery method:

### Option A — Vercel Serverless Function + Resend (Recommended)
1. Deploy this repository to Vercel.
2. In **Vercel Project Settings → Environment Variables**, add (never prefix with `VITE_`):
   - `RESEND_API_KEY` — your Resend API key
   - `CONTACT_TO_EMAIL` — your email address that receives submissions
   - `CONTACT_FROM_EMAIL` — verified sender (e.g., `Portfolio <onboarding@resend.dev>` for testing)
3. Redeploy. Requests automatically route to `POST /api/contact`.

### Option B — Formspree / Web3Forms
Set `VITE_CONTACT_ENDPOINT` in your `.env` (or Vercel Environment Variables) to your form endpoint URL.

See `.env.example` for reference.

## Deploying to GitHub & netlify

1. Push the project to a GitHub repository.
2. live demo of the protflio https://arjunmapari.netlify.app/.
3. Build settings (auto-detected):
   - **Framework Preset:** Vite
   - **Build Command:** `pnpm run build`
   - **Output Directory:** `dist`
4. Add your contact environment variables (Option A or B above) and deploy.
5. Update `public/sitemap.xml` and `public/robots.txt` with your final production URL.

## Project Structure

```text
api/
  contact.ts            # Vercel serverless email endpoint (Resend)
public/
  favicon.svg           # Custom AM monogram favicon
  og-image.jpg          # Open Graph social sharing preview
  robots.txt
  sitemap.xml
  resume/
    Arjun-Mapari-Resume.pdf
src/
  assets/projects/      # Project preview artwork / screenshots
  components/           # Navbar, Modal, LoadingScreen, Background, Icons
  data/                 # Centralized editable portfolio configuration
  hooks/                # useTheme, useActiveSection, useGitHubData
  pages/                # HomePage, NotFoundPage
  sections/             # Hero, About, Skills, Projects, Education, Achievements, GitHub, Contact, Footer
  styles/               # Tailwind v4 theme tokens & global styles
  utils/                # Validation, sanitization, spotlight helper
```
