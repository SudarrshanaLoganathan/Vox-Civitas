# Replit.md

## Overview

VOX CIVITAS is an AI-powered civic complaint management platform. Citizens can file complaints about infrastructure, sanitation, water, power, transport, and other civic issues. The system uses OpenAI to automatically analyze complaints — categorizing them, performing sentiment analysis, assigning urgency levels, and calculating priority scores. It provides a dashboard with analytics, complaint tracking with filtering, detailed complaint views, and an academic evaluation page comparing AI performance against baseline metrics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State/Data Fetching**: TanStack React Query for server state management
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Charts**: Recharts for dashboard visualizations (pie charts, bar charts)
- **Forms**: React Hook Form with Zod validation via `@hookform/resolvers`
- **Fonts**: Inter (body) and Outfit (display/headings)
- **Build**: Vite with React plugin, outputs to `dist/public`

### Backend
- **Framework**: Express.js running on Node with TypeScript (via tsx)
- **Architecture**: Monolithic server serving both API and static frontend assets
- **API Design**: RESTful JSON API under `/api/*` prefix, route definitions shared between client and server in `shared/routes.ts`
- **AI Integration**: OpenAI API (via Replit AI Integrations) for complaint analysis — categorization, sentiment scoring, urgency detection, and priority scoring
- **Build**: esbuild bundles server to `dist/index.cjs` for production

### Shared Code (`shared/`)
- `schema.ts` — Drizzle ORM table definitions and Zod insert schemas (users, complaints, evaluationMetrics, conversations, messages)
- `routes.ts` — API route definitions with Zod validation schemas, used by both client and server for type safety

### Database
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (connection via `DATABASE_URL` environment variable)
- **Session Store**: connect-pg-simple for session management
- **Schema Push**: `npm run db:push` runs `drizzle-kit push` to sync schema to database
- **Migrations**: Output to `./migrations` directory

### Key Database Tables
- `users` — citizen/admin/authority accounts with role-based access
- `complaints` — civic complaints with AI-analyzed fields (sentimentScore, sentimentLabel, priorityScore, urgency, category)
- `evaluation_metrics` — ML model performance metrics (accuracy, precision, recall, F1, confusion matrix)
- `conversations` / `messages` — chat functionality (from Replit AI integrations)

### Pages/Routes
| Path | Purpose |
|------|---------|
| `/` | Landing page with hero, features, recent complaints |
| `/complaints/new` | File a new complaint form |
| `/tracking` | Browse/filter/search all complaints, authority urgent view |
| `/complaints/:id` | Detailed complaint view with status management |
| `/dashboard` | Analytics dashboard with charts and stats |
| `/admin/evaluation` | Academic ML evaluation metrics page |
| `/login` | Login page (currently simulated, no real auth) |

### API Endpoints
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/complaints` | List all complaints |
| GET | `/api/complaints/:id` | Get single complaint |
| POST | `/api/complaints` | Create complaint (triggers AI analysis) |
| PATCH | `/api/complaints/:id/status` | Update complaint status |
| DELETE | `/api/complaints/:id` | Delete a complaint |
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/evaluation` | ML evaluation metrics |

### Replit Integrations
Located in `server/replit_integrations/` and `client/replit_integrations/`:
- **Audio**: Voice recording, playback, and streaming (OpenAI speech-to-text/text-to-speech)
- **Chat**: Conversation storage and OpenAI chat completions
- **Image**: Image generation via gpt-image-1
- **Batch**: Generic batch processing with rate limiting and retries

### Development vs Production
- **Dev**: `npm run dev` — tsx runs server directly, Vite dev server with HMR proxied through Express
- **Build**: `npm run build` — Vite builds frontend, esbuild bundles server
- **Prod**: `npm start` — Node runs bundled `dist/index.cjs`, serves static files from `dist/public`

## External Dependencies

- **PostgreSQL**: Primary database, connected via `DATABASE_URL` environment variable
- **OpenAI API**: Used for complaint analysis (categorization, sentiment, urgency, priority). Configured via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables through Replit AI Integrations
- **Google Fonts**: Inter and Outfit font families loaded via CDN
- **Unsplash**: Background image on landing page loaded via URL