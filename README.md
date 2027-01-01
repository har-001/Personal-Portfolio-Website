# Harshit Mishra — Personal Portfolio Website

Interactive portfolio and AI/n8n Automation Hub built with HTML, CSS, JavaScript, Three.js, and Vercel serverless API routes.

## Live Links

- [Live Portfolio](https://personal-portfolio-website-26gf.vercel.app/)
- [AI & n8n Automation Hub](https://personal-portfolio-website-26gf.vercel.app/ai-hub.html)
- [Resume PDF](https://personal-portfolio-website-26gf.vercel.app/Harshit_Mishra_Resume%20New.pdf)
- [Global n8n Automation Guide PDF](n8n/Harshit_n8n_Global_Automation_Guide.pdf)

---

## Core Features

- **Zero-Flash 3D Landing Portal:** Clean `HARSHIT` / `MISHRA` wordmark framing a real-time Three.js sculpted 3D face model with cursor tracking, click-to-morph fine point-cloud mode, bright halogen Flashlight, Scatter, Ink Photo, scroll-to-dismiss, matching right-edge semi-circle arc menu, and four reveal transitions (`Paper Burn`, `Glass Shatter`, `Silk Page`, `Ink Curtain`).
- **3D Interactive ID Card & Companion:** Spring-physics 3D identity card with dot-portrait dissolve and HD inspection, plus a cursor-following 3D companion that reacts with a flip and spark burst on click.
- **Smooth Navigation & Semi-Circle Arc Menu:** Capsule navbar with scroll-spy glider, wheel-scrollable left-edge radial semicircle menu (instant close outside arc), sunset-to-night atmosphere, pond ripples, and shimmer skeleton loaders for images and PDF previews.
- **Skills Workspace:** Dedicated `Roadmap`, `YouTube`, and `Docs & Practice` tabs per skill with progress tracking (`localStorage`) and curated free playlists.
- **Verified Projects & Case Studies:** Audited repositories from both GitHub accounts, clean inline ML case studies (objective, workflow, recorded metrics, scope), and a fast click-to-preview Certificates archive.
- **AI & n8n Automation Hub:** Zero-key live feeds (`Remotive`, `ArbeitNow`, `Jobicy`, `Freelancer`), server-side HTTPS relay (`api/n8n-agent.js`), 1-click webhook tests, and downloadable [Job Workflow JSON](n8n/job-auto-apply-workflow.json) and [Freelance Bid Workflow JSON](n8n/freelance-auto-bid-workflow.json) with Gmail SMTP and Meta WhatsApp Cloud API notification nodes.
- **Responsive Across Devices:** Verified cleanly on phone (`375px`), tablet (`768px`, `1024px`), laptop (`1280px`), and desktop (`1440px`) in Dark and Light themes.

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

Copy [.env.example](.env.example) for reference or set keys in **Vercel Project Settings → Environment Variables** (never commit secrets):

- `N8N_JOB_WEBHOOK_URL` / `N8N_FREELANCE_WEBHOOK_URL` / `N8N_WEBHOOK_SECRET` — Live HTTPS n8n webhooks for dispatch & Email/WhatsApp notifications.
- `GEMINI_API_KEY` — Tailored cover notes & proposals.
- `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` — Supplemental Adzuna India/Global job search.

Setup steps are documented in the [Global n8n Automation Guide PDF](n8n/Harshit_n8n_Global_Automation_Guide.pdf).

---

## Local Preview

```bash
python -m http.server 8000
```

Open `http://localhost:8000/` in your browser.

---

## Contact

- **Email:** [harshitmishra1208@gmail.com](mailto:harshitmishra1208@gmail.com)
- **LinkedIn:** [Harshit Mishra](https://www.linkedin.com/in/harshit-mishra-51275b219)
- **GitHub:** [@har-001](https://github.com/har-001) | [@harshit-001-it](https://github.com/harshit-001-it)
