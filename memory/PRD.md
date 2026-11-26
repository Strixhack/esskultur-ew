# Esskultur EW — Website Redesign PRD

## Original Problem Statement
Complete redesign of https://www.esskulturew.de/ as a premium Berlin lifestyle/food brand website. Target: Gen Z + young professionals + corporate clients. Bilingual DE (primary) / EN with switcher. New brand identity (logo, color, typography). 12 homepage sections (hero, manifesto intro, what-we-do, horizontal food showcase, catering, corporate, food trucks, pop-ups, experience grid, social grid, trust, 7-step quote form), About, Contact, big footer, Impressum/Datenschutz with placeholders. No invented stats or client logos. Real backend for quote requests. Award-level motion and craft.

## Architecture
- Frontend: React SPA (react-router), Tailwind, framer-motion, lenis smooth scroll
  - `src/i18n/content.js` — ALL copy (DE/EN) + curated image slots (single place to swap in real photos)
  - `src/context/AppContext.jsx` — language state (browser-detect, DE fallback, persisted) + quote modal state
  - `src/components/` — Navbar, Hero, Marquee, Intro, Services, FoodShowcase (scroll-driven horizontal on desktop, swipe on mobile), CateringSection, CorporateSection (light section), TruckFleet, PopUps, ExperienceGrid, SocialGrid, AboutSection (+FactsStrip), ContactSection, Footer, QuoteModal, Reveal helpers
  - `src/pages/` — HomePage, LegalPage (/impressum, /datenschutz)
- Backend: FastAPI `POST /api/quotes` (validated, stored in MongoDB `quote_requests`), `GET /api/quotes` (admin listing, currently unprotected)
- Design system: ink #0E0E10 / bone #F8F6F0 / chili #FF3B21; Syne display, Plus Jakarta Sans body, JetBrains Mono labels; grain overlay; editorial marquee; masked line hero reveal; lenis anchors

## User Personas
- Gen Z visitor (visual energy, social grid, smooth motion)
- Young professional (fast nav, premium feel)
- Corporate client (structured corporate section, 7-step quote form)

## Implemented (2026-09-12)
- Full homepage with all 12 sections, DE/EN instant switch (browser-detect default)
- New logo: ESSKULTUR wordmark + red EW pill (CSS-built, works dark/light, scales to merch/avatar)
- 7-step quote form → stored in MongoDB, validation both sides, success screen
- Sticky compacting nav, mobile full-screen menu, floating mobile quote CTA
- Impressum/Datenschutz pages with clearly marked placeholders
- SEO: DE title/meta/OG/hreflang, JSON-LD FoodEstablishment
- Verified: quote POST/GET via curl, full form flow + EN switch + mobile via screenshots

## Implemented (2026-09-12, update 1)
- Admin auth: seeded admin (env-based), bcrypt hashing, JWT httpOnly cookie (12h), brute-force lockout (5 attempts / 15 min), `/auth/login|logout|me`
- Quote Dashboard at /admin (login at /admin/login): list, filter, status flow (Neu → In Bearbeitung → Erledigt → Archiviert), delete, logout. GET/PATCH/DELETE /api/quotes now admin-only
- Menu page at /menu: 9 sample dishes with ingredients, dietary tags, allergen chips, "Preise auf Anfrage", quote CTA; linked in nav ("Food") and from the food showcase
- Email alerts: every new quote triggers a branded notification email to info@esskulturew.de via Emergent-managed Resend proxy (server-side template, guardrail gate, non-blocking fire-and-forget)
- Customer confirmation: every customer automatically gets a branded thank-you email (DE/EN matching their language) with a summary of their request, right after submitting the quote form
- Note: single 12h access token instead of 15min+refresh (single-admin scope); /app/auth_testing.md holds the auth test playbook

## Implemented (2026-09-18, update 2 — multi-page restructure)
- Site is now multi-page: / (home), /catering, /food-trucks, /pop-ups, /events, /about, /contact, /menu, /impressum, /datenschutz, /admin
- Home = overview (hero, marquee, manifesto, services index, food showcase, experience + social grids, closing CTA); each service has a dedicated page with own hero, content and quote CTA; shared SubpageHeader with language switch + quote CTA
- Nav + footer use real routes (SPA Link); service rows on home navigate to their pages
- Every subpage (catering, food-trucks, pop-ups, events, about, contact, menu) now has the FULL navigation bar — all page links, language switch, quote CTA, and the full-screen mobile menu; no back-button dependency
- Fixes: killed horizontal overflow (overflow-x clip) and the black left gap in the food showcase (x-offset now starts at 0, aligned padding); font readability floor 12px for micro labels; hero headline scaled down (max 9rem); subpage h1s sized down on mobile; mobile subpage header no longer clips the quote CTA (lang switch hidden below sm, stays in footer); footer watermark reduced, mobile bottom padding for the FAB
- Removed dead single-page section components after the move

## Implemented (2026-09-18, update 3 — minimal intro home)
- Home is now intro-only (~4.7k px, down from ~10k): hero, marquee, manifesto intro, services index (rows link to dedicated pages), closing quote CTA, footer
- Horizontal food showcase removed from home (dishes live on /menu); experience grid lives on /events; Instagram-style community grid moved to /about
- Hero "Discover the food" CTA now routes to /menu
- Hero now plays a looping MONTAGE (~16s, 6 hard-cut shots: grill fire, street grilling, street-food display, burger service, table service, festival crowd) — self-hosted /public/media/hero.webm + hero.mp4 H.264 fallback, muted autoplay, poster paints instantly. Clips are stock placeholders; replace with real Esskultur footage when available

## Implemented (2026-09-18, update 4 — AI assistant)
- Website chatbot "Esskultur Assistent": floating chat button on every public page (hidden on /admin), streaming token-by-token answers via SSE, multi-turn memory per visitor session, DE/EN matching the visitor's language, quick-question chips
- Grounded in real site content only (services, truck concepts, dishes, contact); never quotes prices — always guides to the quote form or info@esskulturew.de; plain-text answers
- Backend: POST /api/chat (SSE, X-Accel-Buffering off), gpt-5.4-mini via Emergent universal key, transcripts stored in MongoDB chat_messages, 30 messages/session cap
- LLM key: EMERGENT_LLM_KEY in backend/.env (universal key — top up via Profile → Manage plan → Universal Key). Model can be switched (gpt-5.4, claude-sonnet-4-6, gemini-3-flash-preview, …) in server.py _get_chat
- Admin dashboard now has two tabs: "Anfragen" (quotes) and "Chats" — Chats lists all assistant conversations (preview, timestamp, message count) and opens the full thread; endpoints GET /api/chat-sessions[/{id}] (admin-only)

## Implemented (2026-10-20, update 5 — advanced admin dashboard)
- Overview header: totals (Gesamt / Neu / Diese Woche) + per-service bar chart (GET /api/quotes/stats)
- Search across name/company/email/location/message, sort newest/oldest, date-range filter (week/month/all) — all combinable with status filter
- Request detail slide-over: full fields, internal notes (add, timestamped, admin-only), status actions, delete
- One-click email reply composer per request (POST /api/quotes/{id}/reply) — transactional, reply-to info@esskulturew.de, sent replies auto-logged as notes. NOTE: in the preview sandbox the email service only delivers to verified/owner addresses (e.g. info@esskulturew.de); replies to arbitrary customer addresses are rejected until the sender domain is verified in production
- CSV export (GET /api/quotes/export.csv, UTF-8 BOM, Excel-ready, German headers)
- Bulk actions: checkboxes + mark done / archive / delete (POST /api/quotes/bulk)
- All new endpoints admin-only (401 without login)

## Implemented (2026-10-22, update 6 — online ordering + 30% deposit)
- Configurator at /bestellen (German UI, lime accent): 5 formats × 8 plant-based dishes with per-person placeholder prices, qty steppers, per-dish notes + allergen flags, guest slider, sticky live "Richtpreis" bar, contact/event submit → order stored with status "requested", NO payment and NO email at submit
- Admin "Bestellungen" tab: pipeline Angefragt → (final total + "Bestätigen & Zahlungslink erstellen") → Anzahlung ausstehend → Bezahlt → In Vorbereitung → Erledigt/Storniert; payment link shown with copy button (WhatsApp workflow during test phase)
- Stripe (Flow A claimable sandbox, acct_1URpr3AtE5XfRNtb): 30% deposit computed server-side (EUR, card + SEPA), checkout.session webhook at /api/stripe/webhook + polling fallback at /api/orders/pay-status/{session_id}, payment_transactions collection, success/cancel pages at /bestellen/zahlung-erfolgt|zahlung-abgebrochen
- Tax mode: calc_only (Stripe calculates tax at checkout — enable Stripe Tax in Dashboard for live; diy mode available on request)
- EMAIL BARRIER ACTIVE: EMAIL_ENABLED=false in backend/.env — quote owner alerts, customer confirmations and admin replies are all gated OFF; flip to "true" when the client approves emails
- Catalog (formats/dishes/prices) lives in backend/orderdata.py — placeholder prices, single source of truth
- E2E verified: order created (estimate 2050 €) → admin confirmed 1900 € → Stripe link for 570 € → paid with test card 4242… → webhook marked order "Bezahlt" → success page showed received amount
- Sandbox claim URL (one-click, then KYC before live): https://dashboard.stripe.com/onboard_sandbox/YWNjdF8xVVJwcjNBdEU1WGZSTnRiLDE3OTMzMDI3NzQv100xAFKKkzM (also in Payments tab + Stripe email)

## Notes / Placeholders to replace with real data
- All photos are curated placeholders in `src/i18n/content.js` (swap with the ~15–20 real photos)
- Phone number, street address, Handelsregister, VAT ID — placeholders in legal pages + contact
- No client logos / statistics shown (none were provided — none invented)
- Truck names ("Smash & Fire" etc.) and pop-up formats are labeled sample concepts

## Backlog (prioritized)
- P0: Replace placeholder imagery with real Esskultur photos; supply legal details; replace sample dishes/allergens with final kitchen documentation
- P1: Dedicated service detail pages (Catering / Trucks / Pop-Ups / Events)
- P2: Online booking, availability calendar, payments, CRM integration, AI assistant
