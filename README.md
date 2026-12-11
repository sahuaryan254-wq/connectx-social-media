<p align="center">
  <img src="docs/banner.svg" alt="ConnectX Platform Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Django-5.1-092E20?style=for-the-badge&logo=django&logoColor=white" alt="Django" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Docker-arya51090-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/Jenkins-CI-D24939?style=for-the-badge&logo=jenkins&logoColor=white" alt="Jenkins" />
  <img src="https://img.shields.io/badge/Kubernetes-Kind%20%2F%20Prod-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white" alt="Kubernetes" />
  <img src="https://img.shields.io/badge/Argo%20CD-GitOps-EF7B4D?style=for-the-badge&logo=argo&logoColor=white" alt="Argo CD" />
</p>

<p align="center">
  <strong>ConnectX</strong> · Production-Style Social Media Platform with Complete DevOps, Jenkins CI &amp; Argo CD GitOps
</p>

---

## What is ConnectX

**ConnectX** is an Instagram-inspired full-stack social media web platform with real-time WebSocket chat, 24-hour expiring stories, personalized feeds, bookmarks, trending hashtags, full settings controls, and end-to-end Kubernetes GitOps automation.

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS, Axios (JWT Refresh), React Router, WebSockets |
| **Backend** | Python 3.12, Django 5.1, DRF, SimpleJWT, Django Channels (Daphne), Celery + Beat |
| **Database** | PostgreSQL 16 (Primary), Redis 7 (Cache / Channels / Celery), SQLite (Local Dev) |
| **CI / CD** | Jenkins (13-Stage Pipeline), Trivy Scan, Docker Hub (`arya51090`), Argo CD |
| **Infra & Monitoring** | Docker Compose, Kubernetes (Kustomize), Prometheus, Grafana, Loki, Promtail |

---

## Repository Structure

```text
connectx-social-media/
├── connectx-app/                 # Application Code, Docker, Jenkins CI & Monitoring
│   ├── backend/                  # 11 Django Apps, Migrations, Tests & ASGI/Celery
│   ├── frontend/                 # 14 React Pages, Instagram UI & Vitest Tests
│   ├── monitoring/               # Prometheus, Grafana Dashboards & Loki Configs
│   ├── nginx/                    # Reverse Proxy (SPA + API + WebSockets)
│   ├── docker-compose.yml
│   └── Jenkinsfile               # Complete Jenkins CI Pipeline -> Argo CD
├── connectx-gitops/              # Declarative Kubernetes & Argo CD GitOps
│   ├── base/                     # 25 Kubernetes Manifests (Deployments, StatefulSet, RBAC, NetworkPolicy)
│   ├── overlays/                 # development & production Kustomize Overlays
│   └── argocd/                   # AppProject & Argo CD Applications
├── docs/                         # Architecture Diagrams & Project Reports (HTML/TXT/MD)
└── scripts/                      # Prerequisite Checks, Kind Config & Validation Scripts
```

---

## Quick Start

- **Docker Compose (Full Stack):**
  ```bash
  cd connectx-app
  cp .env.example .env
  docker compose up -d --build
  ```
- **Full Documentation:** [`connectx-app/README.md`](connectx-app/README.md) · [`connectx-gitops/README.md`](connectx-gitops/README.md) · [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
