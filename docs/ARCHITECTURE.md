# ConnectX — Architecture & Infrastructure Specification

## 1. Two-Repository Layout

ConnectX separates application source code from Kubernetes deployment state following GitOps best practices:

```text
d:\connectx-social-media\
├── connectx-app\                 # Repository 1: Application & CI
│   ├── backend\                  # Django 5 + DRF + Channels + Celery
│   │   ├── config\               # settings (base/dev/prod), ASGI, WSGI, Celery, URLs
│   │   └── apps\
│   │       ├── core\             # Health/readiness/metrics, base timestamps, pagination, permissions
│   │       ├── accounts\         # Custom User, JWT auth, registration, roles, password reset
│   │       ├── profiles\         # UserProfile, avatar/cover uploads, bio, privacy settings
│   │       ├── posts\            # Posts, feed queries, sharing, hashtags, explore
│   │       ├── media\            # PostMedia, S3/MinIO/local storage, video/image validation
│   │       ├── likes\            # Post & comment likes with unique constraints & counters
│   │       ├── comments\         # Nested/flat comments on posts
│   │       ├── followers\        # Follow/unfollow, followers/following lists, feed fan-out
│   │       ├── stories\          # 24h expiring stories, view tracking, Celery cleanup task
│   │       ├── chat\             # Conversations, 1-to-1 messages, WebSocket consumer
│   │       └── notifications\    # Async/real-time notifications (like, comment, follow, message)
│   ├── frontend\                 # React 18 + Vite + Tailwind CSS + Axios + WebSocket
│   │   └── src\
│   │       ├── api\              # Axios client with JWT refresh interceptor & endpoint modules
│   │       ├── context\          # AuthContext, WebSocket/Notification context
│   │       ├── components\       # Layout, Sidebar, PostCard, StoryBar, MediaPreview, Modals
│   │       └── pages\            # 14 required pages (Landing -> Admin Dashboard)
│   ├── nginx\                    # Reverse proxy / SPA + API + WebSocket routing for Docker Compose
│   ├── monitoring\               # Local/reference Prometheus, Grafana dashboards, Loki, Alloy configs
│   ├── docker-compose.yml
│   ├── Jenkinsfile
│   ├── .env.example
│   ├── .gitignore
│   └── README.md
│
└── connectx-gitops\              # Repository 2: Kubernetes & Argo CD CD
    ├── base\                     # Kustomize base manifests (all 26 required files)
    ├── overlays\
    │   ├── development\          # Kind / dev replicas, resources, ingress host, image tags
    │   └── production\           # Prod HA replicas, strict PDB/HPA, TLS ingress, prod tags
    └── argocd\
        ├── app-project.yaml      # Dedicated ConnectX AppProject
        ├── application.yaml      # Development Argo CD Application
        └── application-production.yaml  # Production Argo CD Application
```

---

## 2. System & Network Architecture

```mermaid
flowchart LR
    User["Browser / Mobile Client"] -->|HTTPS / WSS| Ingress["Nginx Ingress Controller"]
    Ingress -->|/ (SPA)| FE["Frontend Pods (React + Nginx)"]
    Ingress -->|/api/*, /admin/*, /media/*| BE["Backend Pods (Django + Daphne/Gunicorn)"]
    Ingress -->|/ws/*| BE

    BE -->|SQL (5432)| PG[("PostgreSQL StatefulSet + PVC")]
    BE -->|Cache & Channels (6379)| Redis[("Redis Deployment")]
    BE -->|Broker / Results| Redis
    Celery["Celery Worker Pods"] -->|Consume Tasks| Redis
    Celery -->|SQL (5432)| PG
    BE -->|S3 API / Media| ObjStore[("MinIO / S3 Object Storage")]

    Prom["Prometheus"] -->|Scrape /metrics| BE
    Prom -->|Scrape Cluster/Pod| K8s["Kubelet / cAdvisor / KSM"]
    Alloy["Grafana Alloy / Promtail"] -->|Push Pod Logs| Loki["Loki"]
    Grafana["Grafana (Auth Required)"] --> Prom
    Grafana --> Loki
```

---

## 3. CI/CD & GitOps Deployment Workflow

```mermaid
flowchart TD
    Dev["Developer pushes code"] --> GHApp["GitHub: connectx-app"]
    GHApp -->|Webhook / Poll| Jenkins["Jenkins CI Pipeline"]
    Jenkins --> Test["Install Deps -> Frontend & Backend Tests -> Lint/Quality"]
    Test --> Build["Docker Build (Multi-stage, non-root)"]
    Build --> Scan["Trivy Image Vulnerability Scan"]
    Scan --> TagPush["Tag with Git Commit SHA & Push to Docker Hub"]
    TagPush --> GitOpsUpdate["Update connectx-gitops image tag (kustomize / YAML) & Push"]
    GitOpsUpdate --> GHGitOps["GitHub: connectx-gitops"]
    GHGitOps -->|Reconcile Poll / Webhook| ArgoCD["Argo CD Controller (selfHeal + prune)"]
    ArgoCD --> K8sDeploy["Kubernetes Cluster (Kind Dev / Prod)"]
```

---

## 4. Database Schema Architecture (PostgreSQL)

All domain tables inherit `created_at` and `updated_at` timestamps (`TimeStampedModel` in `apps.core`).

| Model | Table | Key Columns & Constraints | Indexes |
| --- | --- | --- | --- |
| `User` | `accounts_user` | `id` (UUID PK), `username` (unique), `email` (unique), `role` (`user`/`moderator`/`admin`), `is_active`, `is_staff`, `password` (PBKDF2/Argon2) | `email`, `username`, `role` |
| `UserProfile` | `profiles_userprofile` | `id` (UUID PK), `user_id` (OneToOne FK -> `User`), `display_name`, `bio`, `avatar`, `cover_image`, `website`, `location`, `is_private` | `user_id` |
| `Post` | `posts_post` | `id` (UUID PK), `author_id` (FK -> `User`), `caption`, `shared_post_id` (nullable self-FK -> `Post`), `visibility` (`public`/`followers`), `likes_count`, `comments_count` | `(author_id, -created_at)`, `(-created_at)` |
| `PostMedia` | `media_postmedia` | `id` (UUID PK), `post_id` (FK -> `Post`), `file`, `media_type` (`image`/`video`), `order`, `size_bytes` | `(post_id, order)` |
| `Comment` | `comments_comment` | `id` (UUID PK), `post_id` (FK -> `Post`), `author_id` (FK -> `User`), `parent_id` (nullable self-FK -> `Comment`), `content` | `(post_id, created_at)` |
| `Like` | `likes_like` | `id` (UUID PK), `user_id` (FK -> `User`), `post_id` (FK -> `Post`), UniqueConstraint `(user_id, post_id)` | `(post_id, user_id)` |
| `Follow` | `followers_follow` | `id` (UUID PK), `follower_id` (FK -> `User`), `following_id` (FK -> `User`), UniqueConstraint `(follower_id, following_id)`, CheckConstraint `follower != following` | `(follower_id)`, `(following_id)` |
| `Story` | `stories_story` | `id` (UUID PK), `author_id` (FK -> `User`), `media_file`, `media_type` (`image`/`video`), `caption`, `expires_at` (24h TTL), `views_count` | `(author_id, expires_at)` |
| `Conversation` | `chat_conversation` | `id` (UUID PK), `participant_one_id` (FK -> `User`), `participant_two_id` (FK -> `User`), `last_message_at`, UniqueConstraint `(participant_one, participant_two)` (ordered IDs) | `(-last_message_at)` |
| `Message` | `chat_message` | `id` (UUID PK), `conversation_id` (FK -> `Conversation`), `sender_id` (FK -> `User`), `content`, `is_read` | `(conversation_id, created_at)` |
| `Notification` | `notifications_notification` | `id` (UUID PK), `recipient_id` (FK -> `User`), `actor_id` (FK -> `User`), `notification_type` (`like`/`comment`/`follow`/`message`/`share`), `post_id` (nullable FK), `message`, `is_read` | `(recipient_id, is_read, -created_at)` |

---

## 5. Local Development (Kind / Docker Compose) vs. Production Differences

| Aspect | Local (Docker Compose / Kind) | Production Kubernetes |
| --- | --- | --- |
| **Ingress / TLS** | `connectx.local` via `/etc/hosts` & Kind port-mapping (`80/443`), self-signed or HTTP | Real DNS domain with cert-manager + Let's Encrypt TLS |
| **Replicas & HPA** | 1 replica per service, relaxed CPU/RAM requests | Multi-replica Deployments, HPA (2–10 pods), PodDisruptionBudgets |
| **Object Storage** | Local MinIO container or shared media volume | Managed S3 / GCS / MinIO distributed cluster |
| **PostgreSQL** | Single-pod StatefulSet with `standard` StorageClass (`local-path`) | Managed RDS/CloudSQL or HA StatefulSet with fast SSD StorageClass & automated backups |
| **Secrets** | `.env` locally; sample/sealed template in Git (never real creds) | External Secrets Operator / Sealed Secrets / Vault injected at runtime |
| **Monitoring** | NodePort / `kubectl port-forward` with Grafana auth enabled | Internal Ingress with SSO/Auth + Alertmanager webhooks |
