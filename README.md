# 2026, Itemised
Your year as a receipt: wins, lessons and stats priced, totalled and stamped PAID IN FULL — with an AI-written archetype + story, a downloadable poster, print view, and a public Wall of Receipts.
- Theme: Netlify Unwrapped Track 2 — Year in Review
- Primitives (both core): **Netlify AI Gateway** (keyless `new OpenAI()` in `netlify/functions/generate.mjs`) + **Netlify Database** (managed Postgres, `getDatabase()` in `entries.mjs`, schema in `netlify/database/migrations/`)
- Free, no login. Demo button included. Resilient local fallback if the gateway is warming up.
Deploy: `netlify deploy --prod` (credit-based/free plan). AI Gateway activates after first production deploy.
