# ConnectX — Full-Stack Technical Report (PPT Ready)

> Slide-by-slide content, architecture diagrams, ER schema, API summary, and speaker notes structured directly for PowerPoint / Google Slides.

---

## Slide 1: Title Slide
**Title:** ConnectX — Full-Stack Social Media Platform  
**Subtitle:** Frontend, Backend, Database & Cloud-Native GitOps Architecture  
**Presenter:** Aryan Sahu  
**Tech Highlights:** React 18 · Vite 6 · Tailwind CSS · Django 5.1 · DRF · Django Channels · Celery · PostgreSQL 16 · Redis 7 · Docker · Kubernetes · Argo CD

---

## Slide 2: Project Overview & Key Capabilities
- **Authentication & Roles:** JWT access/refresh tokens with rotation & blacklisting (`user`, `moderator`, `admin`).
- **Social Graph & Feed:** Follow/unfollow, personalized timeline, trending `#hashtags`, Explore 3-column grid, search.
- **Rich Media & Stories:** Multi-image/video posts, double-tap likes, nested comments, bookmarks, quote reposts, 24-hour auto-expiring stories.
- **Real-Time Communication:** WebSocket 1-to-1 direct messages with live typing indicator and real-time push notifications.
- **Instagram-Style Settings & Admin:** Privacy, comment/DM controls, per-type notification preferences, Light/Dark mode, and admin moderation dashboard.

---

## Slide 3: High-Level System Architecture

```mermaid
flowchart LR
    User["Browser / Mobile UI"] -->|HTTP / WebSocket| Nginx["Nginx Reverse Proxy / Ingress"]
    Nginx -->|"/ (SPA)"| FE["Frontend (React 18 + Vite)"]
    Nginx -->|"/api/v1/*, /admin/*, /media/*"| BE["Backend (Django + Daphne ASGI)"]
    Nginx -->|"/ws/chat/*, /ws/notifications/*"| BE
    BE -->|SQL TCP 5432| PG[("PostgreSQL 16")]
    BE -->|Cache & Channels TCP 6379| Redis[("Redis 7")]
    Celery["Celery Worker + Beat"] -->|Broker / Tasks| Redis
    Celery -->|Cleanup Queries| PG
```

---

## Slide 4: Frontend Architecture (React + Vite + Tailwind CSS)
- **Framework:** React `18.3.1`, React Router DOM `6.28.0`, Vite `6.0.3`
- **Styling & Icons:** Tailwind CSS `3.4.16` with CSS variables (Light/Dark theme), `lucide-react` `0.468.0`
- **Networking:** Axios `1.7.9` with JWT auto-refresh queue interceptor (`src/api/client.js`) + native WebSocket client (`buildWsUrl`)
- **State Contexts:** `AuthContext` (session + live WebSocket notification counter) and `ThemeContext` (Light/Dark toggle)
- **Reusable Components:** `ConnectXLogo`, `AuthShowcase`, `Layout`, `StoryBar`, `PostCard`, `Avatar`

---

## Slide 5: Frontend Pages (All 14 Routes)

| # | Route | Page Component | Key Functionality |
| --- | --- | --- | --- |
| 1 | `/` | `LandingPage` | Hero showcase, feature highlights, Auth CTAs |
| 2 | `/login` | `LoginPage` | Split-screen IG login, password toggle, JWT auth |
| 3 | `/register` | `RegisterPage` | Split-screen sign up with validation & auto-login |
| 4 | `/feed` | `HomeFeedPage` | Stories bar, quick post composer, personalized feed, Suggested Creators, Trending Hashtags |
| 5 | `/explore` | `ExplorePage` | 3-column IG photo/video grid, hover stats, `#hashtag` filter, Post Detail Modal |
| 6 | `/profile/:username` | `UserProfilePage` | IG profile header, Followers/Following modal, Posts Grid / Feed / Saved tabs |
| 7 | `/profile/edit` | `EditProfilePage` | Avatar & cover upload, bio, location, website, privacy |
| 8 | `/create` | `CreatePostPage` | Multi-file image/video preview & visibility selector |
| 9 | `/stories` | `StoriesPage` | Upload 24h photo/video stories, view counter, delete own story |
| 10 | `/notifications` | `NotificationsPage` | Real-time alerts, mark single or all read |
| 11 | `/messages` | `MessagesPage` | 1-to-1 WebSocket chat, live typing indicator, unread badges |
| 12 | `/search` | `SearchPage` | Unified user & public post search |
| 13 | `/settings` | `SettingsPage` | 8-section IG "Settings and activity" (Privacy, Notifications, Security, Theme, Deactivate) |
| 14 | `/admin` | `AdminDashboardPage` | Platform KPIs, user suspend/activate, post moderation |

---

## Slide 6: Backend Architecture (Django + DRF + Channels + Celery)
- **Web & API:** Django `5.1.4`, DRF `3.15.2`, `django-filter`, `drf-spectacular` (`/api/docs/`, `/api/redoc/`)
- **Auth & Security:** SimpleJWT `5.4.0` (rotation + blacklist), `django-cors-headers`, rate throttling (`anon: 60/min`, `user: 300/min`, `auth: 20/min`)
- **Real-Time & Async:** Django Channels `4.2.0` + `channels-redis` + Daphne `4.1.2` (ASGI), Celery `5.4.0` + Beat
- **11 Modular Apps:** `core`, `accounts`, `profiles`, `posts`, `media`, `likes`, `comments`, `followers`, `stories`, `chat`, `notifications`
- **Observability:** `django-prometheus` `/metrics`, `/api/v1/health/`, `/api/v1/ready/`

---

## Slide 7: Backend Request & WebSocket Flow

```mermaid
sequenceDiagram
    participant C as React Client
    participant API as DRF / Daphne ASGI
    participant DB as PostgreSQL
    participant R as Redis Channel Layer

    C->>API: POST /api/v1/auth/login/
    API->>DB: Verify User & Password Hash
    API-->>C: JWT Access (30m) + Refresh (7d)

    C->>API: WS /ws/chat/{conv_id}/?token=JWT
    API->>R: Join group chat_{conv_id}
    C->>API: Send Message / Typing Event
    API->>DB: Save Message & Notification
    API->>R: Broadcast to chat_{conv_id} & notifications_{user_id}
    R-->>C: Real-time Message + Unread Badge Update
```

---

## Slide 8: Database Architecture (PostgreSQL 16 + Redis 7)

```mermaid
erDiagram
    User ||--|| UserProfile : "has"
    User ||--o{ Post : "authors"
    Post ||--o{ PostMedia : "contains"
    Post ||--o{ Post : "shared_post"
    User ||--o{ Comment : "writes"
    Post ||--o{ Comment : "receives"
    User ||--o{ Like : "gives"
    Post ||--o{ Like : "receives"
    User ||--o{ SavedPost : "bookmarks"
    Post ||--o{ SavedPost : "saved_in"
    User ||--o{ Follow : "follower_following"
    User ||--o{ Story : "uploads"
    User ||--o{ Conversation : "participates"
    Conversation ||--o{ Message : "contains"
    User ||--o{ Notification : "receives"
```

- **PostgreSQL 16:** Primary relational store (`5Gi` PVC in Kubernetes, `postgres_data` volume in Docker Compose).
- **Redis 7:** Cache & Channels layer (`DB 0`), Celery broker (`DB 1`), Celery results (`DB 2`).
- **SQLite Fallback:** `db.sqlite3` when `USE_SQLITE=True`, `:memory:` in pytest.

---

## Slide 9: Database Schema Highlights (12 Models)

| Model | Table | Key Constraints | Indexes |
| --- | --- | --- | --- |
| `User` | `accounts_user` | UUID PK, unique `username`, unique `email`, `role` | `username`, `email`, `role` |
| `UserProfile` | `profiles_userprofile` | UUID PK, OneToOne `user_id`, 7 IG setting booleans | `user_id` |
| `Post` | `posts_post` | UUID PK, FK `author_id`, self-FK `shared_post_id` | `(author_id, -created_at)`, `(-created_at)` |
| `PostMedia` | `media_postmedia` | UUID PK, FK `post_id`, file validator | `(post_id, order)` |
| `SavedPost` | `posts_savedpost` | UUID PK, Unique `(user_id, post_id)` | `(user_id, -created_at)` |
| `Like` | `likes_like` | UUID PK, Unique `(user_id, post_id)` | `(post_id, user_id)` |
| `Comment` | `comments_comment` | UUID PK, FK `post_id`, FK `author_id`, self-FK `parent_id` | `(post_id, created_at)` |
| `Follow` | `followers_follow` | UUID PK, Unique `(follower, following)`, Check `follower != following` | `follower_id`, `following_id` |
| `Story` | `stories_story` | UUID PK, FK `author_id`, `expires_at` (24h TTL) | `(author_id, expires_at)` |
| `Conversation` | `chat_conversation` | UUID PK, Unique `(participant_one, participant_two)` | `(-last_message_at)` |
| `Message` | `chat_message` | UUID PK, FK `conversation_id`, FK `sender_id` | `(conversation_id, created_at)` |
| `Notification` | `notifications_notification` | UUID PK, FK `recipient_id`, FK `actor_id`, `is_read` | `(recipient_id, is_read, -created_at)` |

---

## Slide 10: Security, Containerization & GitOps Summary
- **Security:** PBKDF2 password hashing, JWT rotation/blacklisting, DRF throttling, CORS/CSRF restrictions, non-root containers (`connectx` & `nginx-unprivileged`).
- **Docker & Compose:** Multi-stage builds with persistent volumes (`postgres_data`, `redis_data`, `static_data`, `media_data`).
- **Kubernetes & Argo CD:** Kustomize `base/` + `development`/`production` overlays, NetworkPolicies, HPA, PDB, Argo CD `selfHeal` + `prune`, and Prometheus/Grafana/Loki monitoring.
