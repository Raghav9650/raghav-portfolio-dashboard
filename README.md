# Dynamic Portfolio & Admin Dashboard

A high-contrast editorial portfolio for Raghav N, a CSE student and developer at UVCE, Bengaluru. The project pairs a public portfolio with a small admin dashboard backed by a **JSON REST API** built with Next.js App Router route handlers.

## Project overview

- **Public portfolio (`/`)** — presents the profile, achievements, skills, selected projects, GitHub repository metadata, and project case studies. Profile, achievement, skill, and project content loads from `GET /api/portfolio`.
- **Admin dashboard (`/admin`)** — demo PIN-gated forms to update the profile and achievements and to create, edit, or delete projects and skills.
- **Visual system** — obsidian surfaces (`#040203`), off-white canvas (`#FCFCFD`), and vermilion accents (`#D43E17`, `#EF9156`), built with Tailwind CSS.
- **Project details** — case-study modals show engineering notes, project stack tags, and live GitHub languages/topics where available.
- **Storage** — a shared in-memory store attached to `globalThis`, seeded with the portfolio data. It survives hot reloads and API calls handled by the same running Node.js process.

## System architecture

```text
┌────────────────────────┐          JSON over HTTP           ┌────────────────────────┐
│ Browser                │ ─────────────────────────────────▶ │ Next.js App Router     │
│                        │                                    │                        │
│ Public page: /         │ ◀──────── GET /api/portfolio ───── │ REST route handlers   │
│ Admin page: /admin     │ ───────── PUT/POST/DELETE ────────▶ │                        │
└────────────────────────┘                                    └───────────┬────────────┘
                                                                          │
                                                                          ▼
                                                            ┌────────────────────────┐
                                                            │ globalThis portfolio   │
                                                            │ in-memory data store   │
                                                            └────────────────────────┘
```

The public page also requests optional GitHub repository metadata through `GET /api/github-metadata`. The Next.js server fetches and briefly caches GitHub languages and topics; GitHub rate limits are translated into an unavailable-metadata response, while the seeded project stack remains visible.

## REST API reference

All routes accept and return JSON, except `DELETE` requests, whose identifiers are passed as query parameters. Validation errors return a JSON object with an `error` message. The API is intended for local/demo use; mutation routes currently have no server-side authentication.

| Method and route | Purpose | Request payload / parameters | Success | Common errors |
|---|---|---|---|---|
| `GET /api/portfolio` | Read profile, achievements, skills, and projects | None | `200` with full portfolio JSON | `500` |
| `GET /api/github-metadata` | Read optional GitHub repository languages, topics, and stars | None | `200` with metadata per project; unavailable entries include a message | External GitHub failures are returned as per-project unavailable entries |
| `PUT /api/portfolio` | Update profile and/or achievements | `{ "profile": { "name": "...", "subtitle": "...", "email": "...", "github": "https://...", "linkedin": "https://...", "bio": "...", "about": "..." }, "achievements": [{ "id": "...", "title": "...", "value": "...", "kind": "credential" }] }` | `200` with updated portfolio | `400`, `500` |
| `POST /api/projects` | Create a project | `{ "title": "...", "category": "...", "year": "2026", "description": "...", "skills": ["TypeScript"], "apiUsage": ["Pixela REST API"], "githubUrl": "https://github.com/owner/repository", "additionalGithubUrls": [] }` (`additionalGithubUrls` is optional) | `201` with created project | `400`, `500` |
| `PUT /api/projects` | Update a project | Same project fields plus `"id": "..."` | `200` with updated project | `400`, `404`, `500` |
| `DELETE /api/projects?id={id}` | Delete a project | Project `id` query parameter | `200` with `{ "deleted": true, "id": "..." }` | `400`, `404`, `500` |
| `POST /api/skills` | Create a skill | `{ "name": "Cloud & RAG Systems", "status": "learning" }` | `201` with created skill | `400`, `500` |
| `PUT /api/skills` | Update a skill | `{ "id": "...", "name": "Cloud & RAG Systems", "status": "active" }` | `200` with updated skill | `400`, `404`, `500` |
| `DELETE /api/skills?id={id}` | Delete a skill | Skill `id` query parameter | `200` with `{ "deleted": true, "id": "..." }` | `400`, `404`, `500` |

### Data shape notes

- Achievement `kind` is `credential` or `experience`.
- Skill `status` is `active` or `learning`.
- Project `year` must be a four-digit year. GitHub repository links must use HTTPS and point to a repository on `github.com`.
- Project `skills` and `apiUsage` are arrays of strings. The admin editor stores one API/integration per line; enter an explicit “no external API” note when appropriate. Arcade Suite can also list its second repository in `additionalGithubUrls`.
- `PUT /api/portfolio` accepts either or both `profile` and `achievements`; an included field must be valid in full.

### Project APIs and integrations

These entries were checked against the linked public repository files:

- **Banksim — Blue-Team AI Firewall:** Google Gemini API (through `@google/genai`) for AI-assisted threat analysis; Supabase Auth and PostgreSQL for identity, audit logs, and simulated account data; and the project's Express JSON REST endpoints for firewall, simulated banking, logs, and metrics.
- **Habit Tracker:** the code attempts to call the Pixela REST API through Python `requests` to record daily graph datapoints. Its current `os.environ(...)` lookup is invalid Python, so the script needs that environment-variable access corrected before the request can run.
- **Python Automation Timer:** no external HTTP API; uses Python Tkinter and the `time` module.
- **Classic Arcade Suite:** Snake uses Python Turtle and `time`; Blackjack uses Python's `random` and `os` standard-library modules. Neither game calls an external HTTP API.

## Local setup

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public site and [http://localhost:3000/admin](http://localhost:3000/admin) for the dashboard.

Useful checks:

```bash
npm run lint
npm run build
```

## Admin demo credentials

- **PIN:** `965088`
- Enter the PIN on `/admin`, then use the tabs to edit profile and achievements, projects, and skills.

The PIN is only a client-side demonstration gate. It is not authentication: anyone who can reach the API can call its mutation routes directly. Do not expose this demo implementation as an admin system for private or production data without adding server-side authentication, authorization, CSRF protections, and appropriate request throttling.

## Known limitations and production path

- The store is in memory and scoped to a single Node.js process. It survives Next.js hot reloads and requests handled by that process, but a process restart resets content to the seeded values.
- Serverless platforms such as Vercel may start multiple isolated instances or replace a function during a cold start. Each instance can therefore have separate data, and updates are not guaranteed to persist across requests or deployments.
- The admin PIN is a UI-only gate, and the REST mutation endpoints are unauthenticated. This is intentionally a small assignment/demo implementation, not a secure CMS.
- A production deployment should replace the in-memory store with a persistent database such as PostgreSQL or MongoDB, add server-side authentication and role checks, and validate/limit requests at the server boundary.
