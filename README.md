# 2026 Solo Builder Archive (`dev-2026-archive`)

An interactive, verifiable 2026 engineering archive built for the [DEV New Year Challenge: Build Your 2026 Archive](https://dev.to/challenges/new-year-2026-12-30) (**Best use of Google AI**).

## What It Does
- **Verified 2026 Timeline**: 20 curated public milestones spanning 28 public GitHub repositories, 12+ hackathons, a standalone Godot 4.3 .NET RPG (`Cardbound V3.0`), 53 bilingual EN/KO agent skills, and 2 patent-pending tactile interaction filings.
- **Gemini Archive Curator (`gemini-3.8-flash`)**:
  - **Ask My 2026**: Grounded Q&A over the real 2026 archive JSON with clickable source citations that scroll to and highlight the referenced projects.
  - **2026 → 2027 Pattern Synthesizer**: Pick 2–3 projects from the timeline to uncover shared architectural patterns, 2026 failure modes to avoid, and a concrete 2027 build blueprint.
- **Zero-Fake Status Transparency**: Explicitly distinguishes between `LIVE GEMINI · gemini-3.8-flash` responses (via Cloudflare Pages Functions or optional memory-only BYOK key) and `VERIFIED SNAPSHOT` local fallback mode.
- **Time Capsule (2026 → 2027)**: Sealed reflection letter marking the transition from solo hackathon breadth to lasting 2027 flagship releases.

## Architecture
- **Frontend**: React 19 + TypeScript + Vite
- **AI Backend**: Cloudflare Pages Functions (`/api/gemini`) using the official `@google/genai` SDK (`gemini-3.8-flash`)
- **Security**: Server-side `GEMINI_API_KEY` environment variable (zero secrets in client bundle)

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Cloudflare Pages Deploy
```bash
npm run build
npx wrangler pages deploy dist --project-name dev-2026-archive
```
Set `GEMINI_API_KEY` in Cloudflare Pages → Settings → Environment variables to enable live server-side Gemini responses.

## License
MIT
