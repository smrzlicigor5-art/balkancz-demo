# BalkanCZ Asistent / Asistenta.ro — Problem-First Demo

Mobile-first React + Tailwind demo for Ex-Yu and Romanian communities living in Czechia. It combines problem-first triage, a verified expert directory and a working AI assistant demo. The first step is education and a free document assessment; the demo does not display fixed prices or shopping carts.

## Included

- bilingual Ex-Yu / Romanian language toggle
- two-path hero: free document triage or simple AI chat question
- free-first-step flow with no fixed price tags
- contact form with e-mail, phone/WhatsApp, selected expert, description and consent
- PDF/JPG/PNG upload validation (3 MB client limit)
- Vercel `/api/submit` stores each case in Supabase (table `cases`) and the document in the private `documents` bucket (EU, Frankfurt); optional Telegram notification
- six expandable life-event problem cards with basic rules and relevant experts
- verified expert directory with compact profile cards
- floating AI chat widget with a demo fallback and optional OpenAI connection
- hero chat and floating chat both call the Vercel `/api/chat` endpoint
- mobile-first intake modal with camera-friendly upload
- Make.com setup guide in [`MAKE_SETUP.md`](./MAKE_SETUP.md)

React, Babel, Tailwind and Lucide are loaded via CDN. Vercel automatically detects the `api/submit.js` serverless function.

## Vercel environment variables

```text
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<anon key; RLS allows insert only, no reads>
TELEGRAM_BOT_TOKEN=<optional; free notification for each new case>
TELEGRAM_CHAT_ID=<optional>
OPENAI_API_KEY=<optional; enables live chat answers>
```

Cases and documents can only be written from the website, never read with the public key. Read them in the Supabase dashboard (Table editor → `cases`, Storage → `documents`). `MAKE_SETUP.md` describes the older Make.com flow and is no longer used.
