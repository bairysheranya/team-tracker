# TeamPulse — Real-Time Team Availability Tracker

> A modern, production-ready SaaS dashboard for tracking your team's availability in real-time. Built with Next.js 15, Supabase, TypeScript, and Tailwind CSS.

![TeamPulse Dashboard](https://via.placeholder.com/1200x630/6366f1/ffffff?text=TeamPulse+Dashboard+Screenshot)

---

## ✨ Features

- **🔐 Authentication** — Supabase Auth with email/password sign-up, login, logout, and protected routes
- **👥 Team Dashboard** — Real-time view of all team members with availability status
- **⚡ Live Updates** — Supabase Realtime subscriptions push changes to all connected clients instantly
- **🔄 Optimistic UI** — Toggle updates appear instantly; rolled back on failure
- **📊 Analytics** — Visual charts for availability rates, role distribution, and department breakdown
- **📋 Activity Feed** — Append-only log of all status changes
- **🛡️ Admin Panel** — Admin-only role management interface
- **🌗 Dark / Light Mode** — System-aware with manual toggle
- **📱 Mobile Responsive** — Fully responsive layout with sidebar navigation
- **🔍 Search & Filter** — Real-time search with role, status, and department filters
- **💀 Skeleton Loaders** — Polished loading states throughout
- **♿ Accessible** — ARIA roles, labels, and keyboard navigation

---

## 🏗️ Architecture

```
team-availability-tracker/
├── app/
│   ├── auth/
│   │   ├── callback/route.ts      # OAuth callback handler
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── layout.tsx
│   ├── dashboard/
│   │   ├── page.tsx               # Main dashboard (Server Component)
│   │   ├── layout.tsx             # Sidebar + Navbar shell
│   │   ├── team/page.tsx
│   │   ├── activity/page.tsx
│   │   ├── analytics/page.tsx
│   │   ├── settings/page.tsx
│   │   └── admin/page.tsx
│   ├── globals.css
│   └── layout.tsx                 # Root layout with ThemeProvider
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── SignupForm.tsx
│   └── dashboard/
│       ├── DashboardClient.tsx    # Main client orchestrator
│       ├── Sidebar.tsx
│       ├── Navbar.tsx
│       ├── StatsCards.tsx
│       ├── TeamFilters.tsx
│       ├── TeamGrid.tsx           # Member cards with toggles
│       ├── AvailabilityToggle.tsx
│       ├── ActivityFeed.tsx
│       ├── ActivityPageClient.tsx
│       ├── AnalyticsClient.tsx
│       ├── SettingsClient.tsx
│       └── AdminClient.tsx
├── hooks/
│   ├── useAuth.ts                 # Auth state + profile
│   └── useTeam.ts                 # Realtime team data + optimistic updates
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Browser Supabase client
│   │   ├── server.ts              # Server Supabase client
│   │   └── middleware.ts          # Session refresh middleware
│   └── utils.ts                   # cn(), formatters, helpers
├── services/
│   ├── auth.ts                    # Auth API calls
│   └── profiles.ts                # Profile CRUD + activity logging
├── types/
│   └── index.ts                   # All TypeScript types + DB schema
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql # Full DB schema + RLS + triggers
├── middleware.ts                   # Next.js route protection
├── .env.example
└── tailwind.config.ts
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18.17+
- A [Supabase](https://supabase.com) account (free tier works)
- A [Vercel](https://vercel.com) account (for deployment)

---

### 1. Clone & Install

```bash
git clone https://github.com/your-username/team-availability-tracker.git
cd team-availability-tracker

npm install
```

---

### 2. Supabase Setup

#### 2a. Create a Project
1. Go to [app.supabase.com](https://app.supabase.com)
2. Click **New Project**, fill in your details
3. Wait ~2 minutes for the project to spin up

#### 2b. Run the Database Migration
1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
4. Paste it into the editor and click **Run**

This creates:
- `profiles` table with RLS policies
- `activity_logs` table with RLS policies
- Auto-create profile trigger on signup
- Realtime publication for both tables

#### 2c. Enable Email Auth
1. Go to **Authentication → Providers**
2. Ensure **Email** is enabled
3. Optionally enable **Confirm email** (recommended for production)

#### 2d. Get Your API Keys
1. Go to **Settings → API**
2. Copy your **Project URL** and **anon/public key**

---

### 3. Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to the login page.

**Sign up** with an email address and you're in!

---

### 5. Make Yourself an Admin

After signing up, run this in the Supabase SQL Editor:

```sql
update public.profiles
set role = 'admin'
where email = 'your-email@example.com';
```

---

## 🌐 Deploy to Vercel

### Option A: One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/team-availability-tracker)

### Option B: Manual Deploy

```bash
npm install -g vercel
vercel login
vercel --prod
```

When prompted, add your environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_URL` (your production URL)

### Option C: Via Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your repository
4. Add the environment variables in the **Environment Variables** section
5. Deploy!

> **Important:** After deploying, update your `NEXT_PUBLIC_APP_URL` to your production URL (e.g. `https://your-app.vercel.app`) and add it to **Supabase → Authentication → URL Configuration → Redirect URLs**.

---

## 🔍 How It Works

### State Synchronization

State flows in one direction: **Supabase DB → Realtime WebSocket → React State → UI**.

The `useTeam` hook sets up a single Supabase Realtime channel that subscribes to all `postgres_changes` on the `profiles` table. When any row changes (INSERT/UPDATE/DELETE), the hook patches only that record in local state without a full refetch.

```typescript
supabase.channel("profiles-realtime")
  .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, 
    (payload) => {
      // Patch only the changed record
      setProfiles(prev => prev.map(p => 
        p.id === payload.new.id ? payload.new : p
      ));
    }
  )
  .subscribe();
```

### Optimistic Updates

When a user toggles their availability, the UI updates **immediately** before the database is written:

```
1. UI updates instantly (optimistic)    → user sees change in <1ms
2. Loading spinner appears on toggle    → signals async work
3. DB update fires in background        → ~50-200ms
4a. Success: realtime confirms value    → no visual change needed
4b. Failure: state rolls back           → toast error shown
```

### Conditional Rendering

Available/busy state drives all visual differences:
- **Green ring** on avatar for available users
- **Animated pulse dot** on presence indicator  
- **Grey tint** (`opacity-80`) on busy user cards
- **Badge pill** with color-coded status label
- **Toggle position** (right = available, left = busy)

### Realtime Subscriptions

Supabase Realtime uses PostgreSQL's logical replication and broadcasts row-level changes via WebSocket. The publication `supabase_realtime` includes both `profiles` and `activity_logs` tables, so all connected clients receive updates within ~100ms of any change.

---

## 🧪 Testing

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Build (catches all compile errors)
npm run build
```

### Manual Test Checklist

- [ ] Sign up with a new email
- [ ] Verify email (if confirmation enabled)
- [ ] Log in and see the dashboard
- [ ] Toggle your own availability — confirm UI updates instantly
- [ ] Open a second browser tab — confirm the toggle appears in both tabs
- [ ] Apply search and filter combinations
- [ ] Make yourself admin via SQL, then change another user's role
- [ ] View Analytics page charts
- [ ] Test dark mode toggle
- [ ] Check mobile layout at 375px width
- [ ] Sign out and verify redirect to login

---

## 📸 Screenshots

| Dashboard | Activity Feed | Analytics |
|-----------|--------------|-----------|
| ![Dashboard](https://via.placeholder.com/400x250/f0f4ff/6366f1?text=Dashboard) | ![Activity](https://via.placeholder.com/400x250/f0fdf4/10b981?text=Activity) | ![Analytics](https://via.placeholder.com/400x250/fdf4ff/a855f7?text=Analytics) |

| Dark Mode | Mobile | Admin Panel |
|-----------|--------|-------------|
| ![Dark](https://via.placeholder.com/400x250/09090b/818cf8?text=Dark+Mode) | ![Mobile](https://via.placeholder.com/200x400/09090b/818cf8?text=Mobile) | ![Admin](https://via.placeholder.com/400x250/faf5ff/9333ea?text=Admin) |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL (via Supabase) |
| Auth | Supabase Auth |
| Realtime | Supabase Realtime (WebSockets) |
| State | React Hooks + Context |
| Icons | Lucide React |
| Notifications | Sonner |
| Date Utilities | date-fns |
| Theme | next-themes |
| Deployment | Vercel |

---

## 📄 License

MIT License — feel free to use this for personal or commercial projects.

---

Built with ♥ using [Next.js](https://nextjs.org) + [Supabase](https://supabase.com)
