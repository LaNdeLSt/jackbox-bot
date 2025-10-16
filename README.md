# Music School Platform - MVP

Production-ready full-stack platform for remote music school competitions. A YouTube-like service for video submissions, judging, and moderation.

## 🎯 Features

### Core Functionality
- **Guest Access**: View public videos without registration
- **Authentication**: Email/password registration with email verification
- **Video Upload**: Upload videos with metadata, privacy controls, and automatic HLS transcoding
- **Competitions**: Browse competitions, submit entries, track deadlines
- **Judging System**: Anonymous judging with scoring rubrics (technique, musicality, artistry, difficulty)
- **Moderation Queue**: Content moderation with actions (hide, delete, age-limit)
- **Admin Panel**: User roles, competition management, result publication
- **Comments**: Context-aware commenting (disabled for minors by default)
- **Reporting**: Report inappropriate videos/comments

### Technical Features
- **RBAC**: Role-based access control (Guest, Participant, Organizer, Judge, Moderator, Admin)
- **Video Pipeline**: Local storage (dev) + S3-compatible (prod), FFmpeg HLS transcoding via BullMQ
- **SEO**: Metadata, Open Graph, structured data (JSON-LD)
- **A11y**: ARIA labels, keyboard navigation, AA contrast
- **i18n**: Russian (default) with English support ready

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes (REST), Prisma, PostgreSQL
- **Auth**: Auth.js (NextAuth) with credentials provider
- **Storage**: Local filesystem (dev) / S3-compatible (prod)
- **Video**: FFmpeg HLS transcoding, hls.js player
- **Queue**: BullMQ + Redis
- **Logging**: Pino
- **Testing**: Playwright (E2E)

## 📦 Installation

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- FFmpeg (optional, for video transcoding)

### Quick Start

1. **Clone and setup**
```bash
cd /project/workspace/jackbox-bot
cp .env.example .env
```

2. **Start infrastructure services**
```bash
docker compose up -d
```

This starts:
- PostgreSQL (port 5432)
- Redis (port 6379)
- MinIO (ports 9000, 9001)

3. **Install dependencies**
```bash
npm install
```

4. **Generate Prisma client and run migrations**
```bash
npm run prisma:generate
npm run prisma:migrate
```

5. **Seed database with test data**
```bash
npm run seed
```

6. **Start development server**
```bash
npm run dev
```

7. **Start transcoding worker** (in separate terminal)
```bash
npm run worker
```

8. **Access the application**
- Web: http://localhost:3000
- MinIO Console: http://localhost:9001

## 🧪 Test Accounts

After seeding, use these credentials:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.test | Passw0rd! |
| Moderator | mod@demo.test | Passw0rd! |
| Judge | judge@demo.test | Passw0rd! |
| Organizer | org@demo.test | Passw0rd! |
| Participant | user@demo.test | Passw0rd! |

## 📁 Project Structure

```
├── app/                      # Next.js App Router pages
│   ├── api/                 # API routes
│   ├── auth/                # Auth pages (signin, signup)
│   ├── page.tsx             # Home page
│   └── layout.tsx           # Root layout
├── components/              # React components
│   ├── ui/                  # shadcn/ui components
│   └── navbar.tsx           # Navigation
├── lib/                     # Utilities and helpers
│   ├── auth.ts              # Auth.js config
│   ├── db.ts                # Prisma client
│   ├── rbac.ts              # Role-based access control
│   ├── validation.ts        # Zod schemas
│   ├── storage.ts           # Storage abstraction
│   ├── ffmpeg.ts            # Video transcoding
│   ├── queue.ts             # BullMQ setup
│   └── ...
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── seed.ts              # Seed script
├── scripts/
│   └── transcoder.worker.ts # Video transcoding worker
├── docker-compose.yml       # Infrastructure services
├── .env.example             # Environment template
└── README.md                # This file
```

## 🔒 Environment Variables

Key variables in `.env`:

```env
DATABASE_URL="postgresql://user:pass@localhost:5432/music_platform"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="REPLACE_WITH_RANDOM_32_CHAR_STRING"
REDIS_URL="redis://localhost:6379"
STORAGE_PROVIDER="local"  # or "s3" for production
ENABLE_HLS_TRANSCODING="true"
MAX_VIDEO_SIZE_MB="500"
```

**Note**: Generate secure secrets with `openssl rand -base64 32`

See `.env.example` for full list.

## 🎬 Video Processing

### Local Development (Local Storage)
1. Videos are saved to `./storage/uploads/`
2. After upload, a job is queued in BullMQ
3. Worker transcodes video to HLS format using FFmpeg
4. HLS files saved to `./public/hls/{videoId}/`
5. Video player loads HLS manifest

### Production (S3-Compatible)
1. Configure S3/MinIO/Cloudflare R2 credentials
2. Set `STORAGE_PROVIDER="s3"`
3. Videos uploaded to bucket
4. Signed URLs for private content

### FFmpeg Not Available?
- Transcoding fails gracefully
- Player falls back to original MP4
- Status shown in admin panel

## 🗄 Database Schema

### Core Models
- **User**: Authentication, roles, permissions
- **School**: Organization affiliation
- **Video**: Metadata, privacy, transcoding status
- **Competition**: Title, dates, rules
- **Category**: Age groups, instruments, skill levels
- **Submission**: Video entries to competitions
- **Score**: Judge ratings (technique, musicality, artistry, difficulty)
- **Comment**: Video comments with timestamps
- **Report**: Content reports
- **ViewAggregate**: Views and likes counter
- **AuditLog**: Moderation actions log

## 🔐 RBAC (Role-Based Access Control)

### Roles & Permissions

| Role | Permissions |
|------|-------------|
| **Guest** | View public videos |
| **Participant** | Upload videos, submit to competitions, manage own content |
| **Organizer** | Create/edit competitions, approve submissions |
| **Judge** | View jury videos, score submissions (anonymous mode) |
| **Moderator** | Moderate videos/comments/reports, view analytics |
| **Admin** | Full access, manage users/roles |

### Special Rules
- `minor=true` users: Comments disabled on their videos
- Private videos (`unlisted`/`jury`): Accessible only with proper permissions
- Reports available to all authenticated users

## 🚀 Deployment

### Production Checklist
1. Set strong `NEXTAUTH_SECRET` (min 32 chars)
2. Configure production database (managed PostgreSQL)
3. Setup Redis (managed service recommended)
4. Configure S3-compatible storage
5. Setup SMTP/SendGrid for emails
6. Enable `ENABLE_EMAIL_VERIFICATION=true`
7. Setup SSL/TLS (reverse proxy or Vercel)
8. Run migrations: `npm run prisma:migrate:prod`
9. Build: `npm run build`
10. Start: `npm start` (web) + `npm run worker` (transcoding)

### Recommended Hosting
- **Frontend**: Vercel, Railway, Render
- **Database**: Neon, Supabase, Railway
- **Redis**: Upstash, Redis Cloud
- **Storage**: AWS S3, Cloudflare R2, MinIO cluster

## 📝 API Documentation

### Auth
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login (via NextAuth)
- `GET /api/auth/verify?token=...` - Verify email

### Videos
- `GET /api/videos` - List videos (with filters)
- `GET /api/videos/:id` - Get video details
- `POST /api/videos` - Create video metadata
- `POST /api/upload/init` - Initialize upload
- `PUT /api/upload/chunk` - Upload video chunk
- `POST /api/upload/complete` - Finalize upload

### Competitions
- `GET /api/competitions` - List competitions
- `GET /api/competitions/:id` - Competition details
- `POST /api/admin/competitions` - Create competition (admin)
- `POST /api/submit` - Submit video to competition

### Judging
- `GET /api/judge/queue` - Get submissions to judge
- `POST /api/judge/score` - Submit scores

### Moderation
- `GET /api/admin/moderation/queue` - Get moderation queue
- `POST /api/admin/moderation/action` - Perform moderation action

### Other
- `POST /api/reports` - Report content
- `GET/POST /api/comments` - Manage comments
- `POST /api/likes` - Like video

## 🧪 Testing

### Unit Tests (Zod Validation)
```bash
npm test
```

### E2E Tests (Playwright)
```bash
npm run test:e2e
```

Tests cover:
- Guest video viewing
- User registration and login
- Video upload flow
- Competition submission

## 🐛 Troubleshooting

### FFmpeg not found
```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt-get install ffmpeg

# Or set path in .env
FFMPEG_PATH="/usr/local/bin/ffmpeg"
```

### Port conflicts
Change ports in `docker-compose.yml` and `.env`

### Transcoding fails
- Check worker logs: `npm run worker`
- Verify FFmpeg: `ffmpeg -version`
- Check Redis connection
- Set `ENABLE_HLS_TRANSCODING=false` to disable

### Database connection errors
- Ensure Docker containers are running: `docker compose ps`
- Check `DATABASE_URL` in `.env`
- Run migrations: `npm run prisma:migrate`

## 📚 Scripts Reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript type checking |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Run database migrations |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm run seed` | Seed database with test data |
| `npm run worker` | Start transcoding worker |
| `npm run test` | Run tests |
| `npm run test:e2e` | Run Playwright E2E tests |

## 🎨 Design System

- **Fonts**: Inter (sans-serif), Playfair Display (display/headings)
- **Colors**: CSS variables via Tailwind (light/dark modes)
- **Components**: shadcn/ui (Radix primitives)
- **Styling**: Tailwind CSS utility-first

## 🌍 Internationalization

Currently supports Russian. To add English or other languages:
1. Setup `next-intl`
2. Create translation files in `/messages/{locale}.json`
3. Update pages to use translation hooks

## 📊 Monitoring & Logs

- **Logs**: Pino with pretty printing (dev)
- **Audit Logs**: All moderation actions logged to `AuditLog` table
- **Job Monitoring**: BullMQ dashboard (add BullBoard for UI)

## 🤝 Contributing

1. Create feature branch
2. Run type checks and linting
3. Test locally with seed data
4. Submit PR with description

## 📄 License

MIT License - See LICENSE file for details

## 🆘 Support

For issues or questions:
1. Check this README
2. Review `.env.example`
3. Check Docker logs: `docker compose logs`
4. Review application logs

## 🎯 MVP Acceptance Criteria

✅ Guest can view public videos without login  
✅ Registration, login, and video upload work  
✅ Judge can score submissions with rubric  
✅ Moderator can hide/delete content with audit logs  
✅ Comments disabled for minor=true users  
✅ Private videos protected by access guards  
✅ All critical features implemented and documented

---

**Built with ❤️ for music schools worldwide**
