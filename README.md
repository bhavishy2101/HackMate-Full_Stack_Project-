# HackMate

> **"Find Your Team. Build Something Amazing."**  
> A production-grade Full-Stack MERN platform for hackathon discovery, deterministic teammate matching, and real-time team collaboration.  
> Built for **CS1237 Full Stack Application Development**.

---

## 1. Executive Summary & Problem Solved

Hackathons are the crucible of practical software engineering, but students and developers face four structural hurdles:
1. **Solo Participants:** Enthusiastic developers want to compete but lack an existing network of interested peers.
2. **Incomplete Team Skill Sets:** Existing teams frequently have critical skill voids (e.g. needing an AI/ML specialist, a React frontend developer, or a UI/UX designer).
3. **Fragmented Event Discovery:** Announcements are scattered across disparate social media groups and university bulletin boards.
4. **Disconnected Coordination:** Managing invites, reviewing resumes, and coordinating in disparate apps leads to high drop-off rates.

**HackMate** centralizes the entire lifecycle: discovering verified events, recommending mathematically optimal teammates, reviewing structured applications, and collaborating in real-time rooms.

---

## 2. Project Team Members & Contributions

| Student Name | Student ID / Roll No. | Primary Role & Contributions |
| :--- | :--- | :--- |
| **Team Member 1** | CS1237-01 | Full-Stack Architecture, RESTful API Controllers & Services, Smart Matching Engine, MongoDB Schema Design |
| **Team Member 2** | CS1237-02 | React SPA Frontend, Reusable UI Components, Tailwind CSS System, State Management, Responsive Layouts |
| **Team Member 3** | CS1237-03 | Advanced Features Integration: Socket.IO Real-Time Chat, Multer + Cloudinary Cloud Storage, Recharts Analytics, Rate Limiting |

---

## 3. Live Deployment URLs & Evaluator Credentials

* **Frontend Live URL (Vercel/Netlify):** `https://hackmate-production.vercel.app` *(Replace with your live URL)*
* **Backend Live URL (Render/Railway):** `https://hackmate-api.onrender.com` *(Replace with your live URL)*
* **Database:** Hosted on MongoDB Atlas (Replica Set Cluster)

### Pre-Seeded Evaluator Login Credentials

The application includes an idempotent database seeder (`npm run seed` in `/server`) and **1-Click Demo Quick Fill buttons** on the `/login` page:

| Role | Email | Password | Pre-Seeded State & Purpose for Evaluators |
| :--- | :--- | :--- | :--- |
| **Platform Administrator** | `admin@hackmate.dev` | `Admin@123` | Full access to `/admin` Recharts Analytics, 3 pending hackathon submissions to approve/reject in real time, and 2 abuse reports. |
| **Team Leader (Participant)** | `aarav@hackmate.dev` | `User@123` | Leads team *"Neural Ninjas"* for *Smart India Hackathon 2026*, has 2 pending applications to accept/decline, and active team chat. |
| **Solo Participant** | `priya@hackmate.dev` | `User@123` | Full-Stack & AI/ML developer looking for a team; has a **92% compatibility match** with *"Neural Ninjas"* and 1 pending invitation. |

---

## 4. System Architecture & Database ER Diagrams

### 4.1 System Architecture

```mermaid
graph TB
    subgraph Client ["Frontend SPA (/client - React + Vite)"]
        UI["React.js + Tailwind CSS"]
        State["Context API (Auth, Socket, Notification, Toast)"]
        Charts["Recharts Visualizations UI"]
        SocketClient["Socket.IO Client"]
    end

    subgraph Server ["Backend API (/server - Node.js + Express)"]
        Security["Helmet + Strict CORS + Express Rate Limiter (HTTP 429)"]
        Validator["Express-Validator + JWT httpOnly Cookie Auth & RBAC"]
        REST["Express REST Controllers + Smart Matching Engine"]
        SocketServer["Socket.IO Real-Time Server"]
        Multer["Multer Memory Storage (MIME & 5MB Size Validation)"]
    end

    subgraph External ["Cloud Infrastructure & Databases"]
        Mongo[("MongoDB Atlas\n(10 Collections + Aggregation Pipelines)")]
        Cloud["Cloudinary Cloud Storage\n(Avatars & Event Banners via Streams)"]
    end

    UI --> State
    UI --> Charts
    State -->|HTTPS REST / httpOnly JWT Cookie| Security
    SocketClient <-->|WebSockets / Live Chat & Push Notifs| SocketServer
    Security --> Validator
    Validator --> REST
    REST --> Multer
    Multer -->|Stream Buffer| Cloud
    REST <-->|Mongoose ODM & Aggregation| Mongo
    SocketServer <-->|Persist Messages & Push Notifications| Mongo
```

### 4.2 Database Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ HACKATHON : "submits / marks interest"
    USER ||--o{ TEAM : "leads (leaderId)"
    USER }o--o{ TEAM : "joins (memberIds)"
    HACKATHON ||--o{ TEAM : "hosts (hackathonId)"
    TEAM ||--o{ TEAM_APPLICATION : "receives"
    USER ||--o{ TEAM_APPLICATION : "applies (applicantId)"
    TEAM ||--o{ INVITATION : "sends for"
    USER ||--o{ INVITATION : "sends / receives"
    USER ||--o{ CONVERSATION : "participates in"
    TEAM ||--o| CONVERSATION : "has team chat"
    CONVERSATION ||--o{ MESSAGE : "contains"
    USER ||--o{ MESSAGE : "sends"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ REPORT : "files"
```

---

## 5. The 4 Mandatory Advanced Features (Part C — 20% Rubric)

| # | Advanced Feature | Technical Implementation | How to Demonstrate Live During Presentation |
| :--- | :--- | :--- | :--- |
| **1** | **Real-Time Communication** | `Socket.IO` (Client & Server) with JWT handshake authentication, user notification rooms (`user:<id>`), participant-verified conversation rooms (`conv:<id>`), global unread message dot tracking across all pages, typing indicators, and online presence. | Open two browser windows side-by-side (Window A: `aarav@hackmate.dev`, Window B: `priya@hackmate.dev`). Send a chat message or accept an application in Window A; observe the instant toast notification, unread dot, and incoming message in Window B with zero page refresh. |
| **2** | **File Uploads & Cloud Storage** | `Multer` (in-memory storage) + `streamifier` + `Cloudinary` SDK with strict MIME type checking (`image/jpeg`, `image/png`, `image/webp`) and size limitation ($\le 5\text{MB}$). Never writes to local server disk; streams buffer directly to cloud storage with automatic format and compression optimization (`f_auto, q_auto, w_800`). | Navigate to `/edit-profile` or `/submit-hackathon`, upload an image poster, and inspect the resulting CDN URL on Cloudinary. |
| **3** | **Rate Limiting** | `express-rate-limit` protecting sensitive endpoints (`/api/auth/login`, `/api/auth/register`, `/api/hackathons`) returning semantic `HTTP 429 Too Many Requests` with JSON payload and standard `RateLimit-*` headers. | Trigger rapid consecutive failed login attempts on `/login` to display the custom HTTP 429 warning banner on screen. |
| **4** | **Data Visualisation Dashboard** | `Recharts` responsive charts fueled by multi-stage **MongoDB Aggregation Pipelines** (`$unwind`, `$group`, `$sort`, `$project`) in `/api/admin/analytics`. Visualizes: (1) Top In-Demand vs Available Skills, (2) Hackathons by Mode & Status, and (3) Recruitment Funnel. | Log in as Admin (`admin@hackmate.dev`), open `/admin`, and view the real-time aggregations reflecting current database state. |

---

## 6. Smart Matching Engine Mathematics

In addition to manual search, HackMate computes a normalized compatibility score ($0–100\%$) for candidate-team pairings using the deterministic formula:

$$\text{Score} = 0.40S + 0.25H + 0.15R + 0.10L + 0.10A$$

1. **$S$ — Skill Complementarity (40% weight):** Identifies skills the team lacks (`requiredSkills` minus skills already held by current members) and evaluates the coverage provided by the candidate, awarding a $1.2\times$ bonus for 'Advanced' proficiency.
2. **$H$ — Hackathon Interest (25% weight):** $1.0$ if the candidate bookmarked the specific hackathon; $0.4$ if the candidate is generally active; $0.0$ otherwise.
3. **$R$ — Role Fit (15% weight):** $1.0$ if the candidate's preferred roles match an unfilled open position slot on the team.
4. **$L$ — Location / Mode Match (10% weight):** $1.0$ if the event is 'Online' or if the candidate's city/state matches the host venue.
5. **$A$ — Availability (10% weight):** $1.0$ if candidate is 'Available' and actively looking for a team.

---

## 7. Complete REST API Endpoints Table

| Method | Endpoint | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public (Rate-Limited) | Register new participant; sets signed `httpOnly` JWT cookie. |
| `POST` | `/api/auth/login` | Public (Rate-Limited) | Authenticate user; sets `httpOnly` JWT cookie. |
| `POST` | `/api/auth/logout` | Signed In | Clears auth cookie and destroys session. |
| `GET` | `/api/auth/me` | Signed In | Retrieves currently authenticated user profile. |
| `GET` | `/api/users` | Signed In | Paginated teammate search with filters (`skill`, `role`, `city`, `availability`). |
| `GET` | `/api/users/:id` | Signed In | Profile view with skills and portfolio links (admin profiles return `403` to non-admins). |
| `PUT` | `/api/users/profile` | Owner | Updates profile details + Cloudinary avatar upload via `Multer`. |
| `DELETE`| `/api/users/profile` | Owner / Admin | Deletes user account and associated session. |
| `GET` | `/api/hackathons` | Public | Paginated approved hackathons with keyword text search & filters. |
| `GET` | `/api/hackathons/my-submissions`| Signed In | Lists submitted hackathons with moderation status (`Pending`/`Approved`/`Rejected`). |
| `GET` | `/api/hackathons/:id` | Public | Full event details + recruiting teams. |
| `POST` | `/api/hackathons` | Signed In (Rate-Limited) | Submits hackathon (`Pending` for participants; `Approved` for admins). |
| `POST` | `/api/hackathons/:id/interest` | Signed In | Toggles bookmark / interest in a hackathon. |
| `GET` | `/api/teams` | Public | Paginated Recruitment Board with skill and role filters. |
| `POST` | `/api/teams` | Participant | Creates team linked to a hackathon; auto-creates team group chat room (`403` for admins). |
| `GET` | `/api/teams/:id` | Public | Full team workspace with member roster and open positions. |
| `POST` | `/api/teams/:id/apply` | Participant | Submits application to join a team; pushes live Socket.IO notification to leader (`403` for admins). |
| `GET` | `/api/applications/my` | Signed In | Lists user's sent applications and received applications for led teams. |
| `PATCH`| `/api/applications/:id` | Team Leader | Accepts or rejects applicant; auto-adds accepted members to team & chat. |
| `POST` | `/api/invitations` | Team Leader | Proactively invites candidate to join team; pushes live notification. |
| `PATCH`| `/api/invitations/:id` | Receiver | Accepts or declines team invitation. |
| `GET` | `/api/matching/users` | Signed In | Returns top candidates for a `teamId` with score % and explanation pills. |
| `GET` | `/api/matching/teams` | Signed In | Returns top smart-matched open teams for the logged-in user. |
| `GET` | `/api/conversations` | Signed In | Lists authorized 1-to-1 DMs and active Team group chats with unread counts (admin identities masked for users). |
| `POST` | `/api/conversations` | Signed In / Admin | Starts or retrieves a 1-to-1 DM (`participantId`), or lets admins open any team chat (`teamId`). |
| `GET` | `/api/conversations/:id/messages`| Participant / Admin | Paginated chat message history with sender details (admin masked as `HackMate Admin` for users). |
| `GET` | `/api/notifications` | Signed In | Retrieves notification feed and unread badge count. |
| `PATCH`| `/api/notifications/read-all` | Signed In | Marks all notifications as read. |
| `GET` | `/api/admin/analytics` | Admin Only | Runs MongoDB Aggregation Pipelines for Recharts dashboard. |
| `GET` | `/api/admin/hackathons/pending`| Admin Only | Lists unmoderated hackathons in the approval queue. |
| `PATCH`| `/api/admin/hackathons/:id/moderate`| Admin Only | Approves or rejects a hackathon listing with feedback. |
| `GET` | `/api/admin/reports` | Admin Only | View abuse reports and incident flags. |
| `PATCH`| `/api/admin/reports/:id` | Admin Only | Resolves or dismisses reported incidents. |

---

## 8. Production Polish & UI/UX Standards Checklist (Section 5 Verification)

- [x] **No Horizontal Scrolling:** Applied `overflow-x-hidden max-w-[100vw]` on `html`, `body`, and layout wrappers. Skill tags and URLs use `break-words` and `truncate`.
- [x] **Interactive Mobile Menu:** Sticky `Navbar` with hamburger toggle (`md:hidden`) that opens a smooth slide-down drawer with notifications, links, and user actions. Auto-closes on route change.
- [x] **Clickable Brand Logo:** HackMate logo in `Navbar` and `Footer` wrapped in `<Link to="/">`.
- [x] **Clickable Contact Links:** All email addresses use `<a href="mailto:...">` and phone numbers use `<a href="tel:...">`.
- [x] **Custom Brand Logo & SEO Meta:** Custom geometric SVG `<Logo />` in `Navbar` + matching `/favicon.svg` and descriptive SEO tags in `client/index.html`.
- [x] **Multi-Step Onboarding:** 5-step registration wizard (`1/5`–`5/5`) in `RegisterPage.jsx` capturing full teammate profile details at sign-up without premature form submission.
- [x] **Route-Level Code Splitting:** Lazy-loaded route pages via `React.lazy()` and `<Suspense>` in `App.jsx`, cutting the initial JS bundle from `342.88 kB` to `131.97 kB`.
- [x] **Role-Based Admin Guardrails & Privacy:** Admins cannot create or apply to teams (`403`), can message any user or team directly, and remain masked (`HackMate Admin`) with private profiles and public `organizer` / `organizerEmail` attribution on hackathons.
- [x] **Dynamic Browser Titles:** `useDocumentTitle(title)` hook integrated into every page view.
- [x] **Custom 404 Not Found Page:** Catch-all route (`*`) in `App.jsx` rendering `NotFoundPage` with return buttons.
- [x] **No Dead Links:** All footer and navigation links route to functional pages (`/hackathons`, `/recruitment`, etc.). Zero `#` anchors.
- [x] **Dynamic Copyright Year:** Footer renders `© {new Date().getFullYear()} HackMate. All rights reserved.`.
- [x] **Button States:** Explicit `type="button"` or `type="submit"`, hover/focus states, and disabled loading spinners during API operations.
- [x] **Feedback Notifications:** Green success and red error toasts via `ToastContext` for every mutation.
- [x] **Realistic Demo Data:** Zero `"Lorem Ipsum"` or `"John Doe"`. Realistic hackathons (*Smart India Hackathon*, *ETHIndia*, *HackNITR*), genuine technical stacks, and authentic student bios.
- [x] **Image Optimizations:** Uploads stream to Cloudinary with `f_auto, q_auto, w_800` transformations; images include `loading="lazy"`; fallback initials avatars generated when pictures are absent.
- [x] **Mobile Optimization:** Responsive filter drawers, mobile-friendly table wrappers (`overflow-x-auto`), and toggleable chat pane on small screens.

---

## 9. Local Setup & Execution Guide

### Option A: Full-Stack Mode (Active Default — Express, MongoDB Atlas & Socket.IO)
HackMate runs in full-stack mode (`VITE_USE_MOCK=false` in `client/.env`), connecting the React SPA to the Express REST API, MongoDB Atlas, Cloudinary, and Socket.IO:

1. In `client/.env`, change:
   ```env
   VITE_USE_MOCK=false
   ```
2. In `server/.env`, configure your MongoDB Atlas URI, JWT secret, and Cloudinary keys:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/hackmate
   JWT_SECRET=your_super_secret_jwt_key
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
3. Seed the database and start both servers:
   ```bash
   # Terminal 1: Backend
   cd server
   npm run seed    # Populates realistic demo dataset
   npm run dev     # Starts Express API at http://localhost:5000

   # Terminal 2: Frontend
   cd client
   npm run dev     # Starts Vite SPA at http://localhost:5173
   ```

### 1. Server Configuration
```bash
cd server
npm install

# Create .env from template
cp .env.example .env
```
Ensure your `server/.env` contains:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/hackmate?retryWrites=true&w=majority
JWT_SECRET=super_secret_hackmate_jwt_key_at_least_32_characters_long_for_security
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
NODE_ENV=development
```

### 2. Populate Database with Demo Data
```bash
# In the /server directory:
npm run seed
```
*This populates the 3 demo users, 7 hackathons, 3 teams, applications, conversations, messages, and incident reports.*

### 3. Start the Backend API Server
```bash
# In the /server directory:
npm start
# Server runs on http://localhost:5000
```

### 4. Client Configuration & Start
```bash
cd ../client
npm install

# Start Vite React development server:
npm run dev
# App opens on http://localhost:5173
```

---

## 10. Repository Structure

```text
HackMate/
├── client/                         # React.js (Vite) Frontend SPA
│   ├── public/
│   │   └── favicon.svg             # Custom HackMate brand favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/             # Navbar, Footer, Logo, LoadingSkeleton, EmptyState, ErrorBanner
│   │   │   ├── cards/              # HackathonCard, TeammateCard, TeamCard, MatchScoreBadge
│   │   │   ├── forms/              # ValidatedInput, SkillSelector, FileUploadDropzone
│   │   │   └── charts/             # Recharts wrappers (Skills, Mode, Funnel)
│   │   ├── context/                # AuthContext, SocketContext, NotificationContext, ToastContext
│   │   ├── hooks/                  # useAuth, useSocket, useDebounce, useDocumentTitle
│   │   ├── layouts/                # PublicLayout, ProtectedLayout, AdminLayout
│   │   ├── pages/                  # All 17 route views + Custom 404 NotFoundPage
│   │   ├── services/               # Axios instance (withCredentials: true) & modular API endpoints
│   │   ├── utils/                  # Date helpers, Cloudinary URL optimizer, initials generator
│   │   ├── App.jsx                 # React Router v6 setup with Protected & Role-Based routes
│   │   ├── index.css               # Tailwind CSS imports + global overflow-x-hidden rule
│   │   └── main.jsx                # React root entry point
│   ├── index.html                  # Custom Favicon & SEO Meta tags
│   ├── .env.example
│   └── package.json
├── server/                         # Node.js + Express.js Backend
│   ├── config/                     # db.js, cloudinary.js, corsOptions.js
│   ├── controllers/                # auth, user, hackathon, team, application, invitation, matching, chat, notification, report, admin
│   ├── middleware/                 # authMiddleware, roleMiddleware, rateLimiter, uploadMiddleware, validateRequest, errorHandler
│   ├── models/                     # User, Hackathon, Team, TeamApplication, Invitation, Connection, Conversation, Message, Notification, Report
│   ├── routes/                     # Modular Express routers mounted at /api/*
│   ├── services/                   # matchingService.js (Deterministic 5-Factor Matching Engine)
│   ├── sockets/                    # socketHandler.js (Socket.IO real-time chat & presence)
│   ├── utils/                      # AppError.js, asyncHandler.js, seed.js (Idempotent DB Seeder)
│   ├── server.js                   # Express app + HTTP server + Socket.IO initialization
│   ├── .env.example
│   └── package.json
├── docs/                           # Architecture docs, Mermaid diagrams, presentation_slides.pdf
├── .gitignore
└── README.md
```

