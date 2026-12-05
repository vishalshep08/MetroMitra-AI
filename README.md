# CivicMitra AI

> *Formerly registered for the hackathon as **MetroMitra AI**.*

**Every Citizen. Every Language. Every Place.**

Your intelligent companion for inclusive public spaces — built for **GDG Pune Build with Gemini — Pune Metro Edition** (*Civic and Community Tools* track).

**Live Cloud Run Application:** https://metromitra-ai-3itqk2mk5q-el.a.run.app

## Problem Statement

Public infrastructure—metro stations, hospitals, government offices, educational campuses, and bus terminals—frequently relies on dense signage, single-language announcements, and unclear step-free access routes. Citizens who rely on Marathi, Hindi, simplified instructions, or step-free mobility often face avoidable barriers to independent navigation.

## Implemented Features

- **Universal Civic Lens (`/scan`):** Camera capture and image upload with client-side resizing, built-in illustrative demo signs (`Try an Example`), **Adaptive Guidance Comparison** (side-by-side regeneration across profiles/languages), evidence-first breakdown, copy, local save, and read-aloud.
- **Multilingual Civic AI Assistant (`/assistant`):** Public-service companion in English, Marathi (`मराठी`), and Hindi (`हिन्दी`) using **native Gemini function calling** (`get_citizen_context`, `generate_assistance_card`, `plan_metro_journey`, `prepare_civic_issue_draft`).
- **Smart Assistance Card (`/assistance`):** Bilingual staff-facing request cards with offline presets, Gemini custom card generation, full-screen presentation mode, copy, share, save, and read-aloud.
- **Announcement Interpreter (`/listen`):** Browser microphone recording (`MediaRecorder` with stop/cancel), audio upload fallback, demo metro announcement WAV clip, playback, transcription, EN/MR/HI translation, and unclear-audio flagging.
- **Metro Journey Planner (`/journey`) & Recovery (`/recover`):** Deterministic BFS routing across Pune Metro Purple & Aqua Lines (interchange at `District Court (Civil Court)`, verified against `https://www.punemetrorail.org/` on `2026-12-05`) paired with accessibility-aware Gemini explanations.
- **Community Issue Reporter (`/report`):** Photo + note drafting of editable civic accessibility issue drafts with demo sample, copy, share, `.txt` download, and local save (drafts only; never submitted to official portals).
- **Citizen Preferences (`/profile`) & Saved Assistance (`/saved`):** Device-local `localStorage` persistence across 6 institution contexts (`METRO_RAIL`, `HOSPITAL`, `GOVERNMENT_OFFICE`, `EDUCATIONAL_INSTITUTION`, `BUS_TERMINAL`, `OTHER_PUBLIC_SPACE`), plus lightweight offline app-shell caching (`public/sw.js`, never caches `/api/*`).

## Core Innovations

- **Adaptive Citizen Assistance Intelligence:** Dynamically tailors guidance for the same sign or question based on institution context, language, citizen profile, and independent accessibility toggles (`avoidStairs`, `preferStepFree`, `minimizeWalking`, `simplifiedInstructions`, `largeText`, `voiceAssistance`).
- **Evidence-First Intelligence:** Separates **Observed** (directly visible/audible), **Verified** (populated solely by deterministic data such as the Pune Metro route planner—never self-claimed by Gemini), and **Unconfirmed** (unknowns like live lift operational status).

## Architecture & Google Technologies

- **AI:** Official `@google/genai` SDK via Google Cloud **Vertex AI** (`gemini-3-flash-preview`, `global`, project `gdp-event-puk7hq`, Application Default Credentials) with optional server-side `GEMINI_API_KEY` fallback.
- **Frontend & Backend:** Single-container Node.js 22 + Express (`server/index.ts`) serving React 19 + Vite + TypeScript + Tailwind CSS v4 and `/api/*` endpoints on **Google Cloud Run** (`asia-south1`, service `metromitra-ai`).

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure server-side environment variables (never commit `.env`):
   - `PORT` (default `8080`)
   - `GOOGLE_CLOUD_PROJECT`
   - `GOOGLE_CLOUD_LOCATION`
   - `GOOGLE_GENAI_USE_VERTEXAI`
   - `GEMINI_MODEL`
   - `GEMINI_API_KEY` (optional fallback)
3. Authenticate ADC locally if using Vertex AI:
   ```bash
   gcloud auth application-default login
   ```
4. Build and run:
   ```bash
   npm run build && npm start
   ```

## Cloud Run Deployment

```bash
gcloud run deploy metromitra-ai \
  --source . \
  --project gdp-event-puk7hq \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GOOGLE_CLOUD_PROJECT=gdp-event-puk7hq,GOOGLE_CLOUD_LOCATION=global,GOOGLE_GENAI_USE_VERTEXAI=true,GEMINI_MODEL=gemini-3-flash-preview \
  --memory 512Mi --cpu 1 --min-instances 0 --max-instances 2 --timeout 120
```

## Known Limitations

- Live train schedules, ticket fares, crowd levels, real-time lift/escalator operational status, verified indoor maps, and official municipal/transit reporting integrations are not currently supported.
- CivicMitra AI is an independent hackathon prototype and does not claim official partnerships with Google, MahaMetro / Pune Metro, or government institutions.
