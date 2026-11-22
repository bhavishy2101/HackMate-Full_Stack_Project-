# HackMate — Semester Project Presentation Outline
**Course:** CS1237 Full Stack Application Development

---

## Slide 1: Title & Team
- **Project Title:** HackMate — Find Your Team. Build Something Amazing.
- **Course:** CS1237 Full Stack Application Development
- **Tech Stack:** React 18, Vite, Tailwind CSS, Node.js, Express, MongoDB Atlas, Socket.IO, Recharts, Cloudinary

## Slide 2: Problem Statement & Motivation
- **Solo Participation Friction:** Students lack peer networks with the complementary skills needed for 24-36h hackathons.
- **Incomplete Skill Sets:** Teams often lack specific critical roles (e.g., UI/UX designer, AI/ML specialist, backend architect).
- **Scattered Discovery:** Hackathons are advertised across disparate social media groups and bulletin boards.
- **Solution:** A centralized platform uniting event discovery, deterministic teammate matching, application review, and live communication.

## Slide 3: System Architecture & Data Flow
- Frontend SPA with React Context (Auth, Socket, Notification, Toast)
- Express REST API with security middleware: Helmet, CORS credentials, rate limiting
- MongoDB Atlas with 10 relational Mongoose models
- WebSockets via Socket.IO for real-time chat & notifications
- Multer + Cloudinary streaming buffer architecture for zero-disk uploads

## Slide 4: Database ER Design
- Highlighting relationships: User, Hackathon, Team, TeamApplication, Invitation, Conversation, Message, Notification, Report
- Unique compound indexes preventing duplicate applications and spam
- Full-text search indexes on Hackathon model

## Slide 5: Core MERN Highlights
- Full CRUD workflows across events, teams, applications, and profiles
- JWT authentication in secure `httpOnly` cookies with RBAC (`participant` vs `admin`)
- Server-side multi-parameter filtering and pagination
- Shimmer loading skeletons, empty states with clear action triggers, and error retry banners

## Slide 6: The 4 Advanced Features Beyond MERN (Part C)
1. **Real-Time Communication (Socket.IO):** Authenticated rooms for 1-to-1 and team chats + live toast notifications on application status changes.
2. **File Uploads & Cloud Storage (Multer + Cloudinary):** Memory buffer streaming with MIME type and 5MB size validation, automatic webp format optimization (`f_auto, q_auto`).
3. **Rate Limiting (express-rate-limit):** Sensitive endpoint protection on login/register and hackathon creation with HTTP 429 response and Retry-After headers.
4. **Data Visualisation Dashboard (Recharts + MongoDB Aggregation):** Top in-demand vs available skills ($unwind, $group), mode distribution, and recruitment funnel analytics.

## Slide 7: Live Demonstration Walkthrough
- Demo 1: Admin moderation queue & Recharts aggregation analytics
- Demo 2: Team Leader "Aarav" reviewing applications and inviting candidates
- Demo 3: Solo Participant "Priya" (92% smart match with Neural Ninjas) receiving real-time chat and notifications

## Slide 8: Conclusion & Future Scope
- Mobile-first responsive performance
- Production readiness and automated seed scripts
- Future enhancements: AI project ideation generator, GitHub commit verification

