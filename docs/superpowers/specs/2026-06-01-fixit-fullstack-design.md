# Fixit — Full-Stack Design Spec
**Date:** 2026-06-01  
**Status:** Approved

---

## Overview

Upgrade Fixit from a localStorage-only prototype to a fully functional, shared community fix-reporting app. All users see the same live map. Data persists in the cloud. Auth is real (Google/GitHub OAuth). AI suggestions are semantically intelligent and run entirely in the browser with no API key. Images are stored properly. Security is enforced at the database layer.

---

## 1. Authentication

**Provider:** Supabase Auth with Google and GitHub OAuth.

**Flow:**
1. Unauthenticated users see the map and all public reports (read-only).
2. Clicking "Report an Issue" or "I Can Fix This" redirects to `/login`.
3. Login page shows "Continue with Google" and "Continue with GitHub" buttons.
4. On success, Supabase sets a JWT session cookie. User is redirected back to where they came from.
5. Session is managed by `@supabase/ssr` — server-side aware, no localStorage for auth.

**User profile stored in `profiles` table:**
- `id` (UUID, matches `auth.uid()`)
- `display_name` (from OAuth provider)
- `avatar_url` (from OAuth provider)
- `created_at`

**Changes from current:**
- Remove `login()` / `logout()` / `getSession()` from `store.ts`
- Replace with Supabase client `supabase.auth.getUser()` and `supabase.auth.signOut()`
- Remove `/login` username form; replace with OAuth button page

---

## 2. Database Schema (Supabase PostgreSQL)

### `profiles`
| column | type | notes |
|---|---|---|
| id | uuid | PK, references auth.users |
| display_name | text | from OAuth |
| avatar_url | text | from OAuth |
| created_at | timestamptz | default now() |

### `reports`
| column | type | notes |
|---|---|---|
| id | uuid | PK, default gen_random_uuid() |
| user_id | uuid | FK → profiles.id |
| title | text | max 100 chars |
| description | text | max 500 chars |
| category | text | 'Home' / 'Car' / 'Neighborhood/Public' |
| lat | float8 | |
| lng | float8 | |
| image_path | text | nullable, Supabase Storage path |
| status | text | 'Open' / 'Fixed', default 'Open' |
| ai_suggestion | jsonb | nullable |
| created_at | timestamptz | default now() |

### `fixes`
| column | type | notes |
|---|---|---|
| id | uuid | PK |
| report_id | uuid | FK → reports.id |
| user_id | uuid | FK → profiles.id |
| note | text | |
| fixed_at | timestamptz | default now() |

### `fix_offers`
| column | type | notes |
|---|---|---|
| id | uuid | PK |
| report_id | uuid | FK → reports.id |
| user_id | uuid | FK → profiles.id |
| message | text | |
| estimated_cost | text | nullable |
| created_at | timestamptz | default now() |

---

## 3. Row Level Security (RLS)

RLS enabled on all tables. Policies:

**profiles**
- SELECT: `auth.uid() = id` (own profile only)
- INSERT: `auth.uid() = id`
- UPDATE: `auth.uid() = id`

**reports**
- SELECT: public (all authenticated and unauthenticated users)
- INSERT: `auth.uid() IS NOT NULL`
- UPDATE: `auth.uid() = user_id` (status + ai_suggestion only, enforced by policy)
- DELETE: `auth.uid() = user_id`

**fixes**
- SELECT: public
- INSERT: `auth.uid() IS NOT NULL`
- DELETE: `auth.uid() = user_id`

**fix_offers**
- SELECT: `auth.uid() = user_id OR auth.uid() = (SELECT user_id FROM reports WHERE id = report_id)` (offer author or report owner only)
- INSERT: `auth.uid() IS NOT NULL AND auth.uid() != (SELECT user_id FROM reports WHERE id = report_id)`
- DELETE: `auth.uid() = user_id`

---

## 4. Image Storage

**Bucket:** `report-images` (private)

**Upload flow:**
1. Before upload, compress image client-side using canvas API to ≤200KB, max 1200px wide.
2. Upload to `report-images/{user_id}/{report_id}.webp` via Supabase Storage client.
3. Store only the storage path in `reports.image_path`.
4. To display: generate a signed URL with 1-hour expiry via `supabase.storage.from('report-images').createSignedUrl(path, 3600)`.

**Bucket policy:** authenticated users can upload to their own path (`{user_id}/*`). No public access.

---

## 5. AI Suggestions — Transformers.js

**Model:** `Xenova/all-MiniLM-L6-v2` (~23MB, sentence embeddings)

**Approach — semantic similarity search:**
1. Pre-compute embeddings for all knowledge base entry descriptions at build time and store as a static JSON file (`/public/kb-embeddings.json`).
2. At report submission time, lazy-load the Transformers.js pipeline.
3. Embed the user's description (runs in browser, text never leaves device).
4. Compute cosine similarity between the user embedding and all KB embeddings.
5. Return the top-matching knowledge base template as the AI suggestion.

**Why this is better than keyword matching:**
- "water dripping under the counter" → matches leaky faucet even with no shared keywords
- "car won't turn on" → matches battery/ignition correctly
- Understands synonyms and paraphrasing

**Performance:**
- Model loaded lazily only when the new report form is submitted (not on page load)
- Model cached in browser IndexedDB after first download (23MB one-time cost)
- Embedding inference takes ~100–300ms on modern devices
- Show a "Analysing..." spinner during inference

**Privacy:** Description text is embedded entirely in the browser. No text is sent to any server for AI processing.

---

## 6. Real-time Map

- On the home page, after initial reports load, subscribe to Supabase Realtime on the `reports` table.
- On `INSERT`: add the new pin to the map state.
- On `UPDATE` (status change): update the pin colour in map state.
- On `DELETE`: remove the pin.
- Unsubscribe on component unmount.

---

## 7. Data Layer Refactor

Remove `src/lib/store.ts` (localStorage). Replace with `src/lib/db.ts` — async functions wrapping Supabase client calls:

```
getReports() → supabase.from('reports').select(...)
getReport(id) → supabase.from('reports').select(...).eq('id', id).single()
createReport(data) → supabase.from('reports').insert(...)
updateReportStatus(id, status) → supabase.from('reports').update({status}).eq('id', id)
updateReportSuggestion(id, suggestion) → supabase.from('reports').update({ai_suggestion}).eq('id', id)
createFix(data) → supabase.from('fixes').insert(...)
createOffer(data) → supabase.from('fix_offers').insert(...)
getFixesForReport(id) → supabase.from('fixes').select(...).eq('report_id', id)
getOffersForReport(id) → supabase.from('fix_offers').select(...).eq('report_id', id)
```

All functions are async and return typed results. Error handling at call sites.

---

## 8. Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Only these two. Both are safe to expose publicly (security enforced by RLS, not by keeping keys secret).

---

## 9. Component Changes Summary

| File | Change |
|---|---|
| `src/lib/store.ts` | Delete — replaced by `src/lib/db.ts` |
| `src/lib/fix-engine.ts` | Keep knowledge base; add `generateEmbeddings` script; replace `analyzeFix` with semantic version |
| `src/app/login/page.tsx` | Replace username form with OAuth buttons |
| `src/app/page.tsx` | Use async `getReports()`, add Realtime subscription |
| `src/app/report/new/page.tsx` | Use `supabase.auth.getUser()`, compress + upload image, lazy-load AI |
| `src/app/report/[id]/page.tsx` | Fetch from Supabase, signed image URLs |
| `src/app/profile/page.tsx` | Use Supabase auth user, fetch from db |
| `src/components/Navbar.tsx` | Show avatar from OAuth profile, sign out via Supabase |
| `src/components/MapView.tsx` | Accept real-time updates |
| NEW: `src/lib/db.ts` | All Supabase data access functions |
| NEW: `src/lib/supabase.ts` | Supabase client singleton |
| NEW: `scripts/generate-embeddings.ts` | Pre-compute KB embeddings at build time |
| NEW: `public/kb-embeddings.json` | Pre-computed knowledge base embeddings |

---

## 10. Dependencies to Add

```
@supabase/supabase-js
@supabase/ssr
@huggingface/transformers
```

No other new dependencies.

---

## 11. Out of Scope

- Push notifications
- Email notifications
- Admin dashboard
- Report comments / threads
- Mobile app
