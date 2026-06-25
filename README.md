# Cliply.pro

> AI-powered platform for creating short-form videos for TikTok, Instagram Reels, and YouTube Shorts — from a single prompt to a published post.

Cliply turns one idea into a finished, publish-ready short video. It generates the script, visuals, voiceover, and auto-synced captions, then lets you schedule and publish directly to your social accounts — all in one place, on a transparent credit-based model with free credits to get started.

Live: **[cliply.pro](https://cliply.pro)**

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture overview](#architecture-overview)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [Backend (Lovable Cloud)](#backend-lovable-cloud)
- [Mobile apps (Capacitor)](#mobile-apps-capacitor)
- [Internationalization](#internationalization)
- [SEO](#seo)
- [Integrations](#integrations)
- [Deployment](#deployment)
- [License](#license)

---

## Features

- **AI script generation** — pick topic, tone, length, platform; get a viral-ready script in seconds.
- **AI image & video generation** — multiple providers behind neutral quality tiers (Quick, High, Ultra) from prompts or reference images.
- **Hybrid Composition** — for 30–180s videos: the script is split into scenes and stitched from AI clips + stock footage via Shotstack.
- **Voiceover & captions** — 50+ realistic ElevenLabs voices, auto-synced captions with Minimal, Bold, Highlight, and Karaoke styles.
- **AI music** — background tracks generated with ElevenLabs Music with auto-ducking under narration.
- **Magic Eraser** — Gemini-powered inpainting for image clean-up.
- **Video editor** — 3-panel timeline, frame timings, transitions, motion, caption overrides, undo/redo.
- **Multi-platform publishing** — auto aspect ratio (9:16, 1:1, 16:9), scheduling and posting to TikTok, Instagram, Facebook, YouTube Shorts via GetLate.
- **Analytics** — follower stats, post performance, scheduling queues, retries.
- **Project management** — folders, generation history, public gallery, downloads.
- **Billing** — Stripe subscriptions (Basic, Pro, Unlimited) and one-time credit packs with atomic server-side reservations.
- **Auth** — email/password and Google OAuth with welcome emails.
- **i18n** — 11 languages with RTL support (Arabic, Urdu, Dari).
- **Mobile** — native iOS/Android via Capacitor.

---

## Tech stack

**Frontend**
- React 18, TypeScript 5, Vite 5
- Tailwind CSS 3, shadcn/ui, Framer Motion
- React Router 7, TanStack Query
- react-helmet-async (SEO), i18next (i18n)

**Backend (Lovable Cloud / Supabase)**
- PostgreSQL with Row-Level Security
- Deno Edge Functions
- Supabase Auth & Storage

**Mobile**
- Capacitor (iOS + Android)

**Integrations**
- AI video: Runway, Luma, Kling, Seedance, Sora 2, Higgsfield (via gateway), Nano Banana
- AI audio: ElevenLabs (TTS + Music)
- AI text/vision: Google Gemini (moderation, magic eraser, keyword extraction)
- Stock media: Pexels
- Composition: Shotstack (JSON Render API)
- Billing: Stripe
- Social publishing: GetLate (TikTok, Instagram, Facebook, YouTube Shorts)
- Email: Resend

---

## Architecture overview

```text
                ┌─────────────────────────┐
                │   React SPA (Vite)      │
                │   Tailwind + shadcn/ui  │
                └───────────┬─────────────┘
                            │  HTTPS / JWT
                            ▼
                ┌─────────────────────────┐
                │   Lovable Cloud         │
                │   (Supabase)            │
                │  ┌───────────────────┐  │
                │  │ Auth (JWT, OAuth) │  │
                │  │ Postgres + RLS    │  │
                │  │ Storage (signed)  │  │
                │  │ Edge Functions    │  │
                │  └───────────────────┘  │
                └───────────┬─────────────┘
                            │
   ┌────────────────────────┼─────────────────────────┐
   ▼                        ▼                         ▼
ElevenLabs        AI video gateways              Stripe / GetLate
Pexels            (Runway, Luma, Kling,          Resend / Gemini
Shotstack          Seedance, Sora 2, ...)
```

Key principles:
- **White-label UI** — provider names are hidden behind neutral tiers.
- **Atomic credits** — server-side `FOR UPDATE` locks prevent race conditions.
- **Concurrency limits** — 5 concurrent generations (10 for subscribers).
- **Signed URLs** — private storage assets are passed to AI providers via short-lived signed URLs.
- **Hybrid Composition** — single AI clips capped at ~10s; longer videos go through scene-by-scene stitching.

---

## Project structure

```text
.
├── public/                  # Static assets, robots.txt, sitemap.xml, llms.txt
├── src/
│   ├── components/          # UI: landing/, studio/, editor/, social/, gallery/, ui/
│   ├── pages/               # Routes: Index, Studio, Editor, Gallery, Subscription, ...
│   ├── contexts/            # AuthContext
│   ├── hooks/               # useCredits, useVideoEditor, useTemplates, ...
│   ├── i18n/                # i18next config + 11 locales
│   ├── integrations/
│   │   ├── supabase/        # auto-generated client + types (do not edit)
│   │   └── lovable/
│   ├── data/                # avatar library, example databases
│   ├── lib/                 # utils, image utils
│   └── types/               # shared TypeScript types
├── supabase/
│   ├── functions/           # Deno edge functions (generate-video, stripe-webhook, ...)
│   └── config.toml
├── capacitor.config.ts      # Native mobile config
├── tailwind.config.ts
├── vite.config.ts
└── index.html
```

---

## Getting started

### Prerequisites
- Node.js 18+ and npm (or bun)
- A Lovable Cloud / Supabase project (provisioned automatically in Lovable)

### Install & run

```bash
npm install
npm run dev
```

The dev server runs on `http://localhost:8080`.

### Build

```bash
npm run build
npm run preview
```

---

## Environment variables

Create a `.env` file (most values are provisioned automatically in Lovable):

```env
# Lovable Cloud (auto-managed — do not edit)
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
VITE_SUPABASE_PROJECT_ID=...

# Optional analytics
VITE_GA_MEASUREMENT_ID=G-XXXXXXX
```

Server-side secrets (Stripe, ElevenLabs, Resend, GetLate, Gemini, video providers, etc.) live in Lovable Cloud's secret store and are read by edge functions via `Deno.env`.

---

## Available scripts

| Script          | Description                          |
| --------------- | ------------------------------------ |
| `npm run dev`     | Start Vite dev server on port 8080   |
| `npm run build`   | Production build                     |
| `npm run preview` | Preview the production build         |
| `npm run lint`    | Run ESLint                           |

---

## Backend (Lovable Cloud)

Edge functions live in `supabase/functions/` and cover:

- **Generation:** `generate-script`, `generate-image`, `generate-video`, `check-video-status`, `compose-video`, `check-composition-status`, `shotstack-render`, `magic-eraser`
- **Audio:** `elevenlabs-tts`, `elevenlabs-music`, `elevenlabs-voices`, `demo-narration`
- **Media:** `pexels-search`, `fetch-image`
- **Billing:** `create-checkout`, `create-subscription-checkout`, `customer-portal`, `check-subscription`, `stripe-webhook`, `admin-cleanup-reservations`
- **Social (GetLate):** `getlate-accounts`, `getlate-connect`, `getlate-disconnect`, `getlate-publish`, `getlate-queues`, `getlate-retry`, `getlate-webhook`, `getlate-analytics`, `getlate-follower-stats`, `getlate-profiles`, `getlate-bulk-upload`, `publish-scheduled-posts`
- **Misc:** `moderate-content`, `send-feedback`, `send-welcome-email`

All authenticated functions enforce `supabase.auth.getUser()` and require a Bearer token.

### Database
- RLS enabled on every public table.
- Roles stored in a dedicated `user_roles` table with a `has_role()` security-definer function (no role columns on profiles).
- Atomic credit reservation with `FOR UPDATE` locks.

---

## Mobile apps (Capacitor)

```bash
# Add platforms (after exporting the project)
npx cap add ios
npx cap add android

# Build the web bundle, then sync into native projects
npm run build
npx cap sync

# Open in native IDEs
npx cap open ios       # requires Xcode
npx cap open android   # requires Android Studio
```

App ID: `app.lovable.5e387ee02bbb43188eb56445d19d0981`
App name: `Cliply`

---

## Internationalization

11 locales in `src/i18n/locales/`: `en`, `es`, `fr`, `pt`, `ru`, `zh`, `hi`, `bn`, `ar`, `ur`, `prs`.
RTL is enabled automatically for Arabic, Urdu, and Dari.

---

## SEO

- `react-helmet-async` via the `SEOHead` component on every public route
- Unique titles, descriptions, canonicals; `noindex` on private routes (`/studio`, `/editor`, `/usage`, 404)
- JSON-LD (Organization, WebApplication, FAQ)
- `public/sitemap.xml`, `public/robots.txt`, `public/llms.txt`
- Translated FAQs and OG/Twitter metadata

---

## Integrations

| Area              | Provider                                           |
| ----------------- | -------------------------------------------------- |
| AI video          | Runway, Luma, Kling, Seedance, Sora 2, Higgsfield  |
| AI image          | Nano Banana, Gemini, gateway providers             |
| AI voice / music  | ElevenLabs                                         |
| AI text / vision  | Google Gemini                                      |
| Stock media       | Pexels                                             |
| Composition       | Shotstack                                          |
| Payments          | Stripe (subscriptions + one-time packs)            |
| Social publishing | GetLate (TikTok, Instagram, Facebook, YT Shorts)   |
| Email             | Resend (welcome + transactional)                   |
| DNS               | Cloudflare (gray cloud / DNS-only for SSL)         |

---

## Deployment

The app is deployed via Lovable. Custom domains: `cliply.pro`, `www.cliply.pro`.

Publish from the Lovable editor:

1. Click **Publish** in the top-right of the Lovable workspace.
2. Connect a custom domain under Project → Settings → Domains (optional).

---

## License

Proprietary © cliply.pro. All rights reserved.
