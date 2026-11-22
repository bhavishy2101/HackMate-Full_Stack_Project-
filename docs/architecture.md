# HackMate — System Architecture & Database Design Documentation
**Course:** CS1237 Full Stack Application Development

---

## 1. System Architecture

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

---

## 2. Database Entity-Relationship (ER) Diagram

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

## 3. Collections & Schema Highlights

| Collection | Model File | Purpose & Indexes |
| :--- | :--- | :--- |
| **Users** | `server/models/User.js` | User profiles, embedded skill tags (`{name, level}`), role (`participant`/`admin`), `passwordHash` hidden with `select: false`. Indexes on `skills.name`, `availability`, `location.city`. |
| **Hackathons** | `server/models/Hackathon.js` | Hackathon events with dates, team limits, mode (`Online`/`Offline`/`Hybrid`), approval status. Full-text search index on `title`, `organizer`, `college`, `tags`. |
| **Teams** | `server/models/Team.js` | Hackathon teams with `leaderId`, `memberIds`, `requiredSkills`, and embedded `openPositions`. Linked 1-to-1 to a team chat room. |
| **TeamApplications** | `server/models/TeamApplication.js` | Participant applications to teams. Compound unique index on `{ teamId: 1, applicantId: 1 }` prevents duplicate applications. |
| **Invitations** | `server/models/Invitation.js` | Leader-to-candidate invitations. Compound unique index on `{ teamId: 1, receiverId: 1 }`. |
| **Connections** | `server/models/Connection.js` | Peer-to-peer developer networking requests. |
| **Conversations** | `server/models/Conversation.js` | Direct message threads & team group chats. Stores cached `lastMessage` and `lastMessageAt`. |
| **Messages** | `server/models/Message.js` | Individual chat messages with `readBy` array. Compound index on `{ conversationId: 1, createdAt: -1 }`. |
| **Notifications** | `server/models/Notification.js` | In-app notification logs pushed in real-time via Socket.IO. Index on `{ recipientId: 1, read: 1, createdAt: -1 }`. |
| **Reports** | `server/models/Report.js` | Incident reports for admin moderation. |

---

## 4. Smart Matching Engine Mathematics

For any candidate $C$ and target team $T$ competing in hackathon $H$, the normalized compatibility score ($0–100\%$) is computed deterministically:

$$\text{Score} = 0.40S + 0.25H + 0.15R + 0.10L + 0.10A$$

1. **$S$ — Skill Complementarity (40%):** $\text{MissingSkills}(T) = \text{RequiredSkills}(T) \setminus \bigcup_{m \in T} \text{Skills}(m)$. Coverage is evaluated with a $1.2\times$ bonus for 'Advanced' proficiency.
2. **$H$ — Hackathon Interest (25%):** $1.0$ if $H \in C.\text{interestedHackathons}$; $0.4$ if $H$ is upcoming; $0.0$ otherwise.
3. **$R$ — Role Fit (15%):** $1.0$ if any $C.\text{preferredRoles}$ matches an unfilled open position on $T$.
4. **$L$ — Location / Mode Match (10%):** $1.0$ if $H.\text{mode} = \text{'Online'}$ or if candidate city matches hackathon city.
5. **$A$ — Availability (10%):** $1.0$ if $C.\text{availability} = \text{'Available'}$ and $C.\text{lookingForTeam} = \text{true}$.

