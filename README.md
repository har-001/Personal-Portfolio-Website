# Harshit Mishra — Personal Portfolio Website

Interactive portfolio and AI/n8n Automation Hub built with HTML, CSS, JavaScript, Three.js, and Vercel serverless API routes.

## Live Links

- **Live Portfolio:** [https://personal-portfolio-website-26gf.vercel.app/](https://personal-portfolio-website-26gf.vercel.app/)
- **AI & n8n Automation Hub:** [https://personal-portfolio-website-26gf.vercel.app/ai-hub.html](https://personal-portfolio-website-26gf.vercel.app/ai-hub.html)
- **Resume (PDF):** [https://personal-portfolio-website-26gf.vercel.app/Harshit_Mishra_Resume%20New.pdf](https://personal-portfolio-website-26gf.vercel.app/Harshit_Mishra_Resume%20New.pdf)
- **Global n8n Automation Guide (Interactive PDF):** [n8n/Harshit_n8n_Global_Automation_Guide.pdf](n8n/Harshit_n8n_Global_Automation_Guide.pdf)

---

## Core Features

- **Zero-Flash Interactive 3D Landing Portal:** Clean `HARSHIT` / `MISHRA` poster wordmark framing a real-time Three.js sculpted 3D face model with cursor tracking, click-to-morph fine point-cloud mode, bright halogen Flashlight, Scatter, Ink Photo, scroll-to-dismiss, and four full-screen reveal transitions (`Paper Burn`, `Glass Shatter`, `Silk Page`, `Ink Curtain`).
- **3D Interactive ID Card & Companion:** Spring-physics 3D identity card with dot-portrait dissolve and HD inspection, plus a cursor-following 3D companion character that flips and bursts sparks on click.
- **Smooth Navigation & Semi-Circle Arc Menu:** Capsule navbar with scroll-spy glider, wheel-scrollable left-edge radial semicircle menu, sunset-to-night scroll atmosphere, pond ripple canvas, and shimmer skeleton loaders for images and PDF certificate previews.
- **Skills Workspace (`Roadmap` / `YouTube` / `Docs & Practice`):** Dedicated tabs per skill with checkable progress tracking (`localStorage`) and curated free YouTube playlists & documentation.
- **Verified Projects & Inline Case Studies:** Audited repositories from `@har-001` and `@harshit-001-it`, plus clean inline ML case studies showing objective, workflow, recorded metrics, and scope.
- **Certificates Archive:** Filterable ledger (`Internships` / `Training`) with fast on-click inline preview and fullscreen view.
- **AI & n8n Automation Hub (`ai-hub.html`):**
  - Live zero-key job & gig feeds: **Remotive**, **ArbeitNow**, **Jobicy**, and **Freelancer Active Projects API** (optional **Adzuna** & **Gemini** pitch keys via env vars).
  - Server-side HTTPS webhook relay (`api/n8n-agent.js`) with SSRF guard, rate limiting, caching, and 1-click webhook ping tests.
  - Importable n8n blueprints with Ping Guard, **Gmail SMTP**, and **Meta WhatsApp Cloud API** notification nodes.
- **Responsive Design:** Tested cleanly across phone (`375px`), tablet (`768px`, `1024px`), laptop (`1280px`), and desktop (`1440px`) viewports in both Dark and Light themes.

---

## Repository Structure

```text
Personal-Portfolio-Website/
├── index.html                           # Main portfolio entry & 3D landing portal
├── ai-hub.html                          # Dedicated AI & n8n automation hub
├── api/
│   ├── chat.js                          # Portfolio chatbot endpoint
│   ├── contact.js                       # Contact form serverless handler
│   └── n8n-agent.js                     # Live job/gig search, pitch & webhook relay
├── css/
│   ├── styles.css                       # Main design system & responsive layouts
│   └── ai-hub.css                       # AI Hub styling
├── js/
│   ├── three.min.js                     # Bundled Three.js engine
│   ├── studio-three-fx.js               # Studio lighting & reflection helpers
│   ├── landing-portal.js                # 3D face model, modes & reveal transitions
│   ├── atmosphere-fx.js                 # Sunset-to-night scroll & pond ripple canvas
│   ├── companion.js                     # Interactive 3D cursor-following companion
│   ├── chatbot.js                       # Portfolio assistant drawer
│   ├── ai-hub.js                        # n8n Hub controllers & cached API clients
│   └── main.js                          # Navigation, arc menu, 3D card, skills & certs
├── n8n/
│   ├── job-auto-apply-workflow.json     # Job webhook + Email/WhatsApp alert workflow
│   ├── freelance-auto-bid-workflow.json # Bid webhook + Email/WhatsApp alert workflow
│   └── Harshit_n8n_Global_Automation_Guide.pdf
├── Certificates/                        # Certificate PDF & image files
├── data/portfolio-knowledge.json        # Grounded chatbot knowledge base
├── Harshit_Mishra_Resume New.pdf        # Updated Resume PDF
├── .env.example                         # Environment variable template (no secrets)
├── vercel.json                          # Vercel configuration
└── README.md
```

---

## Environment Variables (Optional)

Copy [.env.example](.env.example) for local reference or add keys in **Vercel Project Settings → Environment Variables** (never commit `.env` or secrets):

- `N8N_JOB_WEBHOOK_URL` / `N8N_FREELANCE_WEBHOOK_URL` / `N8N_WEBHOOK_SECRET` — Connect live HTTPS n8n webhooks for 1-click dispatch & Email/WhatsApp alerts.
- `GEMINI_API_KEY` — Enable tailored cover notes & proposals (`generate-pitch`).
- `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` — Unlock supplemental Adzuna India/Global job results.

For full n8n Cloud/VPS, Gmail SMTP, Meta WhatsApp Cloud API, and Supabase schema setup, open [n8n/Harshit_n8n_Global_Automation_Guide.pdf](n8n/Harshit_n8n_Global_Automation_Guide.pdf).

---

## Local Preview

```bash
python -m http.server 8000
```

Open `http://localhost:8000/`. (Serverless `/api/*` endpoints require `vercel dev` or a live Vercel deployment.)

---

## Contact

- **Email:** [harshitmishra1208@gmail.com](mailto:harshitmishra1208@gmail.com)
- **LinkedIn:** [linkedin.com/in/harshit-mishra-51275b219](https://www.linkedin.com/in/harshit-mishra-51275b219)
- **GitHub:** [github.com/har-001](https://github.com/har-001) | [github.com/harshit-001-it](https://github.com/harshit-001-it)
