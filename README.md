# PeerFok

A student project peer-matching platform inspired by Y Combinator Co-Founder Matching — built with a clean white theme, Telegram-only authentication, and Neon PostgreSQL.

## Features

- **Telegram-only login** with server-side HMAC-SHA256 signature verification (`SHA256(bot_token)` secret key), `auth_date` freshness checks, and single-use replay protection.
- **Privacy by default**: Telegram `@username` handles and `t.me` links are stripped server-side until both students accept a mutual match.
- **Comprehensive student builder profiles**: University, degree level, major, graduation year, technical status, primary role, skills, elevator pitch, *"Impressive thing built"*, structured experience entries, intro video (YouTube/Loom safe embed), project pitch & stage, domains, looking-for roles, weekly commitment, and built-in **Edit / Preview** mode.
- **Discovery feed**: Filter by search keyword, technical/non-technical, role, idea status, commitment, collaboration mode, domain, same campus, saved, or sample profiles. Switch between **Spotlight** (one-by-one deck) and **List** views.
- **Public projects board (`/projects`)**: Browse open student project pitches without exposing personal Telegram handles or external links.
- **Invites, matches & chat (`/matches`)**: Send personal-note invites, accept/decline/withdraw, unlock mutual `@telegram` contacts, and message directly inside each match thread.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure `.env.local` (copy from `.env.example`):
   ```env
   DATABASE_URL=postgresql://...
   NEXT_PUBLIC_TELEGRAM_BOT_USERNAME=your_bot_username
   TELEGRAM_BOT_TOKEN=123456:ABC-DEF...
   SESSION_SECRET=your_random_hex_secret
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

3. Configure your Telegram bot with `@BotFather`:
   - Run `/newbot` to create a bot and get `TELEGRAM_BOT_TOKEN` + `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` (without `@`).
   - Run `/setdomain` and register your PeerFok domain (Telegram requires a public domain or tunnel for live widget login).

4. Apply the database schema and optional sample profiles:
   - Schema: [`db/schema.sql`](db/schema.sql)
   - Sample profiles (marked `is_demo = TRUE`): [`db/seed.sql`](db/seed.sql)

5. Run locally:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run lint` — ESLint check
- `npx tsc --noEmit` — TypeScript check
- `node --test tests/core.test.ts` — Core unit tests (Telegram HMAC verification, matching, validation, video embeds)
