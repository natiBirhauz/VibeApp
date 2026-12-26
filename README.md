# VibeApp — Hebrew Text-to-APK AI Platform

> **תאר אפליקציית אנדרואיד בעברית ← קבל תצוגה חיה ← הורד APK חתום**  
> Describe an Android app in Hebrew → AI Architect & Coder generate Expo/React Native code → Live Sandpack phone preview → GitHub Actions builds & signs a real Android APK.

---

## Architecture

```mermaid
flowchart LR
    User["User (Hebrew RTL UI)<br/>Next.js 14 + Tailwind + Radix"]
    AI["2-Phase AI Pipeline<br/>/api/chat (Architect -> Coder)<br/>/api/heal (Auto-Heal)"]
    Preview["Live Phone Simulator<br/>Sandpack Interactive Preview"]
    DB["Supabase<br/>Auth + Credits RPC + Snapshots"]
    CI["GitHub Actions<br/>build-apk.yml (Expo Prebuild + Gradle + Signing)"]

    User <--> AI
    AI --> Preview
    User <--> DB
    User -->|"Export APK (base64)"| CI
    CI -->|"Signed APK -> Storage"| DB
```

---

## Key Features
- **2-Phase AI Builder:** Phase 1 (*Architect*) asks 3 targeted Hebrew clarifying questions; Phase 2 (*Coder*) streams production React Native / Expo code directly into a live phone simulator.
- **Auto-Healing Pipeline (`/api/heal`):** Automatically fixes syntax/runtime errors in generated code without double-charging user credits.
- **Zero-Downtime Demo Fallback:** Works out of the box even without OpenAI/Supabase keys configured (streams Hebrew Architect questions + 5 starter templates).
- **Cloud APK Signing via GitHub Actions:** Dispatches `build-apk.yml` to compile, sign, and upload a downloadable `.apk` to Supabase Storage with 5s status polling.
- **Credits & Payments:** Built-in Stripe/payment webhook abstraction, sliding-window rate limiting, and atomic Supabase `deduct_credits` / `add_credits` RPCs.

---

## Tech Stack
- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Radix UI, Sandpack (`@codesandbox/sandpack-react`), Sonner, QRCode
- **Backend & AI:** Next.js Route Handlers, OpenAI SDK (`gpt-4o` / `gpt-4o-mini`), Anthropic SDK
- **Database & Auth:** Supabase (`@supabase/ssr`, PostgreSQL RLS + RPC)
- **Payments & CI/CD:** Stripe, GitHub Actions + Expo + Android Gradle

---

## Quick Start

```bash
git clone https://github.com/natiBirhauz/VibeApp.git
cd VibeApp
npm install
cp .env.local.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — runs immediately in interactive Demo Mode even before adding Supabase/OpenAI keys.

### Credit Costs
| Action | Cost |
| :--- | :--- |
| New App Generation (Architect + Coder) | 10 credits |
| Code Iteration | 2 credits |
| Cloud APK Export | 20 credits |
| Free Signup Bonus | +15 credits |
