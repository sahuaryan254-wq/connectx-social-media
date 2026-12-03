# ConnectX — Full-Stack Social Media Platform with DevOps, Kubernetes & Argo CD GitOps

This workspace holds the two-repository ConnectX architecture:

- **`connectx-app/`** — Application repository (React + Vite + Tailwind frontend, Django + DRF + Channels + Celery backend, Dockerfiles, Docker Compose, Jenkinsfile, monitoring configs).
- **`connectx-gitops/`** — GitOps repository (Kustomize base manifests, development & production overlays, Argo CD AppProject & Applications).
- **`docs/`** — Architecture & design documentation.
- **`scripts/`** — Environment & validation helper scripts.

## Phase Implementation Plan

1. **Phase 1 (Current):** Architecture, repository structure, environment template, and infrastructure prerequisites.
2. **Phase 2:** Django backend (`core`, `accounts`, `profiles`, `posts`, `media`, `likes`, `comments`, `followers`, `stories`, `chat`, `notifications`), migrations, OpenAPI docs, and automated pytest/Django tests.
3. **Phase 3:** React + Vite + Tailwind CSS frontend (all 14 pages, real-time WebSocket chat & notifications, media previews) and production build validation.
4. **Phase 4:** Multi-stage Dockerfiles, `.dockerignore`, Nginx reverse proxy, and `docker-compose.yml` end-to-end validation.
5. **Phase 5:** Complete `Jenkinsfile` CI pipeline (tests, code quality, Trivy scan, Docker Hub push, GitOps repo update).
6. **Phase 6:** Complete `connectx-gitops` Kubernetes manifests, Kustomize overlays (`development` / `production`), Kind cluster setup, and Argo CD GitOps deployment.
7. **Phase 7:** Monitoring & logging stack (Prometheus, Grafana dashboards, Loki, Grafana Alloy/Promtail).
8. **Phase 8:** Final README, troubleshooting guide, and full validation checklist.

## Documentation & Validation

- Complete platform & DevOps guide: [`connectx-app/README.md`](connectx-app/README.md)
- GitOps manifests guide: [`connectx-gitops/README.md`](connectx-gitops/README.md)
- System architecture & schema: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Full validation runner (WSL Ubuntu): `bash scripts/validate-all.sh`
