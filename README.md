# FixIt Local 🔧

![FixIt Local Infographic](docs/infographic.png)

---

## Why I Built This

I grew up in a neighborhood where stuff breaks and nobody knows who to call. Potholes sit there for months. Streetlights go out. Someone's fence falls over and it just... stays like that. The problem isn't that people don't care — it's that there's no easy way to say "hey, this needs fixing" and connect with someone who actually can.

So I built **FixIt Local** — a community tool where anyone can report an issue, get a quick fix suggestion, and connect with people willing to help. No sign-ups, no subscriptions, no cloud accounts. Just open it up and start reporting.

## What It Does

- **Report issues** on a real satellite map — drop a pin, add a photo, describe the problem
- **Get fix suggestions** instantly from a built-in engine (no API needed) — it gives you DIY steps, cost estimates, and tells you if you need a professional
- **Volunteer to help** — if you're handy, browse open reports and offer to fix things in your area
- **Track everything** — see what's open (red pins) and what's been fixed (green pins) at a glance

## Who It Helps

- **Homeowners** dealing with plumbing, electrical, or structural issues
- **Tenants** who need to document and report problems to landlords
- **Community members** who want to flag public issues like potholes, broken lights, vandalism
- **Handymen and fixers** looking to offer their skills locally
- **Anyone** who's tired of seeing broken things and wants to do something about it

## Screenshots

### Community Map (Satellite View)
Real satellite imagery with layer switching — Satellite, Street, and Terrain views. Red pins = open issues, green = fixed.

![Community Map](docs/home-map.png)

### Report Form
Fill in what's broken, pick a category, upload a photo, and drop a pin on the map. The AI suggestion generates automatically on submit.

![Report Form](docs/report-form.png)

### Login
Username-only entry — no passwords, no emails. Your data stays on your device.

![Login](docs/login.png)

### Profile Dashboard
Track your reports, fixes, and offers. Three tabs keep it organized.

![Profile](docs/profile.png)

### Demo

https://github.com/user-attachments/assets/demo.webp

> *(Full app walkthrough — login, reporting, AI suggestion, and profile)*

## How to Use It

```
1. Open the app → you see the satellite map
2. Click Login → enter any username
3. Click "Report an Issue" → fill the form, drop a pin
4. Submit → the AI engine generates fix steps automatically
5. See it on the map as a red pin
6. Someone else can click "I Can Fix This" → send you an offer
7. When it's fixed → click "Mark Fixed" → pin goes green
```

## Tech Stack

Built with **Next.js 14**, **TypeScript**, and **Tailwind CSS**. Maps use **Leaflet.js** with free Esri satellite tiles. Everything runs locally — **no external APIs, no databases, no cloud dependencies**.

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Maps | Leaflet + Esri Satellite |
| Storage | LocalStorage |
| AI Engine | Rule-based (built-in) |

## Run It Locally

```bash
git clone https://github.com/nqobile-x/Fixit.git
cd Fixit
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/                    # Pages
│   ├── page.tsx            # Home (satellite map)
│   ├── login/              # Username login
│   ├── profile/            # User dashboard
│   └── report/             # Report form + detail
├── components/             # UI
│   ├── MapView.tsx         # Satellite map + layer switcher
│   ├── LocationPicker.tsx  # Pin-drop selector
│   ├── OfferModal.tsx      # "I Can Fix This" flow
│   ├── FixModal.tsx        # Mark-as-fixed
│   └── ...
└── lib/                    # Logic
    ├── types.ts            # Data models
    ├── store.ts            # LocalStorage layer
    └── fix-engine.ts       # AI fix suggestion engine
```

## What I Learned

- Designing a self-contained app with zero external dependencies
- Working with Leaflet.js for real satellite map integration
- Building a rule-based AI engine for practical fix recommendations  
- Creating a clean, functional dark-mode UI with Tailwind
- Thinking about real community problems and building practical solutions

---

Built by [nqobile-x](https://github.com/nqobile-x)
