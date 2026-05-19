# 🏮 Badulla Central College — Vesak Lantern Competition 2026

A full-stack, production-ready voting application for the Vesak Lantern Competition with real-time leaderboard, anti-abuse mechanisms, and a beautiful Sri Lankan Buddhist aesthetic.

---

## ✨ Features

- **Vesak-themed UI** — Dark theme with golden glow effects, floating lantern particles, Bodhi motifs
- **Live Voting** — Cast up to 5 votes per device across 12 lanterns
- **Real-time Leaderboard** — Powered by Supabase Realtime subscriptions
- **Anti-Abuse** — localStorage + browser fingerprinting + soft IP rate limiting + 10s cooldowns
- **Confetti Celebrations** — Canvas confetti burst on successful votes
- **Time-gated Voting** — Opens May 30, closes May 31 (Asia/Colombo timezone)
- **Admin Dashboard** — Secure login, analytics, CSV export, vote reset, lantern editing, image upload
- **Mobile-first** — QR-code friendly, works beautifully on any screen size

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo>
cd vesak-vote
npm install
```

### 2. Set Up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the schema in **SQL Editor**:
   ```
   supabase/schema.sql
   ```
3. Create a storage bucket named `lantern-images` (public)

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32
NEXT_PUBLIC_VOTING_OPEN=2026-05-30T12:30:00Z
NEXT_PUBLIC_VOTING_CLOSE=2026-05-31T12:30:00Z
```

> **Timezone note:** Colombo is UTC+5:30. `18:00 LKT = 12:30 UTC`

### 4. Seed the Database

```bash
ADMIN_PASSWORD=your-secure-password npm run seed
```

### 5. Run Locally

```bash
npm run dev
```

Visit `http://localhost:3000`

---

## 📦 Deployment (Vercel)

### One-click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Manual Deploy

```bash
npm install -g vercel
vercel login
vercel --prod
```

Set environment variables in Vercel dashboard under **Settings → Environment Variables**.

---

## 🗄️ Database Schema

| Table | Purpose |
|---|---|
| `lanterns` | 12 lantern entries with title, team, description, image |
| `votes` | Individual vote records with device/IP tracking |
| `device_tracking` | Per-device vote counts, cooldowns, block status |
| `app_config` | Runtime config (force close/open voting) |
| `admin_users` | Hashed admin credentials |
| `vote_counts` (view) | Leaderboard with live counts and rankings |

Row-Level Security is enabled on all tables.

---

## 🔐 Security

- **RLS** on every Supabase table — service role only for writes
- **Device fingerprinting** using Canvas API + User Agent hash
- **localStorage tracking** — persists votes across sessions
- **IP rate limiting** — max 20 votes per IP (server-side)
- **10-second cooldown** — enforced both client and server
- **Input sanitization** — UUID validation, length checks
- **JWT admin sessions** — 8-hour expiry, httpOnly cookie
- **No direct DB access** — all mutations via API routes

---

## 👑 Admin Panel

Visit `/admin` and log in with:
- **Username:** `admin`
- **Password:** whatever you set in `ADMIN_PASSWORD` during seeding

### Admin Features

| Feature | Description |
|---|---|
| Overview | Live vote counts per lantern |
| Lantern Editor | Edit title, team name, description |
| Image Upload | Upload lantern photos (stored in Supabase Storage) |
| Force Close | Override voting window |
| Force Open | Open voting outside time window |
| Export CSV | Download all votes as CSV |
| Reset Votes | Clear all votes (irreversible) |

---

## 🛠️ Project Structure

```
src/
├── app/
│   ├── page.tsx              # Home page (server component)
│   ├── layout.tsx            # Root layout with fonts/metadata
│   ├── globals.css           # Vesak theme styles
│   ├── admin/
│   │   └── page.tsx          # Admin dashboard
│   └── api/
│       ├── votes/            # Vote submission + device check
│       ├── lanterns/         # Lantern CRUD
│       └── admin/            # Admin auth + analytics + upload
├── components/
│   ├── ui/                   # Countdown, Particles, LanternIllustration
│   ├── voting/               # VotingApp, LanternCard, VoteBudget, Cooldown
│   └── leaderboard/          # Leaderboard with realtime
├── hooks/
│   ├── useConfetti.ts        # Canvas confetti
│   └── useVotingStore.ts     # Zustand state
└── lib/
    ├── supabase.ts           # Client + service client + types
    ├── voting-time.ts        # Time window utilities
    ├── device.ts             # Fingerprinting + localStorage
    ├── auth.ts               # JWT admin auth + IP hashing
    └── constants.ts          # App-wide constants
```

---

## 🎨 Customisation

### Change lantern data
Edit `scripts/seed.ts` and re-run `npm run seed`.

### Change voting limits
Update `src/lib/constants.ts`:
```ts
export const MAX_VOTES_PER_DEVICE = 5;   // votes per device
export const VOTE_COOLDOWN_MS     = 10_000; // cooldown
```

### Change voting window
Update `.env.local`:
```env
NEXT_PUBLIC_VOTING_OPEN=2026-05-30T12:30:00Z
NEXT_PUBLIC_VOTING_CLOSE=2026-05-31T12:30:00Z
```

### Add lantern images
Upload via the admin panel or pre-populate `image_url` in `seed.ts`.

---

## 📱 QR Code

Share the URL as a QR code at the event. The app is fully mobile-optimised and works on all devices. Generate a QR code at [qr-code-generator.com](https://www.qr-code-generator.com/) pointing to your Vercel deployment URL.

---

## 🙏 Buddhist Cultural Notes

- **108 petals** — Sacred number in Buddhism
- **Vesak (Wesak)** — Celebrates the birth, enlightenment and death of Buddha
- **Lotus** — Symbol of purity and enlightenment
- **Bodhi tree** — Tree under which Siddhartha attained enlightenment
- **Triple Gem** — Buddha, Dhamma (teachings), Sangha (community)

---

*Built with ❤️ for Badulla Central College, Wesak 2026*
*May the Dhamma guide all.*
