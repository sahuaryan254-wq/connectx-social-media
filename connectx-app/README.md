# ConnectX — Full-Stack Social Media Platform & DevOps/GitOps Guide

ConnectX is a production-style social media web application (inspired by Instagram and Facebook) built with **React + Vite + Tailwind CSS**, **Django + DRF + Channels + Celery**, **PostgreSQL**, **Redis**, **Docker**, **Jenkins CI**, **Kubernetes (Kind)**, **Argo CD GitOps**, and **Prometheus + Grafana + Loki** observability.

---

## 1. Architecture Diagram

```mermaid
flowchart LR
    Client["Web / Mobile Browser"] -->|HTTP / WS| Ingress["Nginx Ingress Controller"]
    Ingress -->|/ (React SPA)| Frontend["Frontend Pods (Nginx Unprivileged)"]
    Ingress -->|/api, /admin, /media| Backend["Backend Pods (Django + Daphne ASGI)"]
    Ingress -->|/ws/chat, /ws/notifications| Backend
    Backend -->|TCP 5432| Postgres[("PostgreSQL StatefulSet + PVC")]
    Backend -->|TCP 6379| Redis[("Redis Cache / Channels / Broker")]
    Celery["Celery Worker + Beat"] -->|TCP 6379| Redis
    Celery -->|TCP 5432| Postgres
    Prometheus["Prometheus"] -->|Scrape /metrics| Backend
    Promtail["Promtail / Grafana Alloy"] -->|Push Logs| Loki["Loki"]
    Grafana["Grafana (Authenticated)"] --> Prometheus
    Grafana --> Loki
```

---

## 2. Deployment Workflow Diagram

```mermaid
flowchart TD
    Dev["Developer pushes code"] --> AppRepo["GitHub: connectx-app"]
    AppRepo --> Jenkins["Jenkins CI Pipeline (13 Stages)"]
    Jenkins --> Tests["Frontend & Backend Tests + Lint"]
    Tests --> Docker["Multi-Stage Docker Build + Trivy Scan"]
    Docker --> DockerHub["Push Immutable SHA Tags to Docker Hub"]
    DockerHub --> GitOps["Update & Push connectx-gitops Overlay"]
    GitOps --> ArgoCD["Argo CD Auto-Sync (selfHeal + prune)"]
    ArgoCD --> K8s["Kubernetes Cluster Updated"]
```

---

## 3. Technology Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS, Axios (JWT refresh interceptor), React Router v6, WebSocket client, Lucide Icons, Vitest.
- **Backend:** Python 3.12, Django 5.1, Django REST Framework, SimpleJWT (with token blacklist), Django Channels + Daphne (ASGI), Celery + Beat, `drf-spectacular` (Swagger/OpenAPI), `django-prometheus`.
- **Database & Storage:** PostgreSQL 16, Redis 7, local filesystem or S3/MinIO object storage (`django-storages`).
- **DevOps & GitOps:** Docker, Docker Compose, Nginx, Jenkins, Trivy, Kind, Kubernetes, Kustomize, Argo CD.
- **Observability:** Prometheus, Grafana, Loki, Promtail.

---

## 4. Repository Structure

Two separate GitHub repositories are provided under this workspace:

1. **`connectx-app/`** — Backend, Frontend, Nginx proxy, `docker-compose.yml`, `Jenkinsfile`, `.env.example`, and `monitoring/`.
2. **`connectx-gitops/`** — Kustomize `base/` (25 manifests), `overlays/development/`, `overlays/production/`, and `argocd/` (`AppProject`, `Application` for dev & prod).

---

## 5. Prerequisites

Run the prerequisite check script from `d:\connectx-social-media`:

- **Windows PowerShell:** `.\scripts\check-prerequisites.ps1`
- **WSL Ubuntu:** `bash scripts/check-prerequisites.sh`

Required tools: `git`, `python` (3.12+), `node` (20+), `npm`, `docker`, `docker compose`, `kubectl`, `kind`, `helm`, `argocd`, and optionally `trivy`.

---

## 6. Local Installation (Without Docker)

### Backend (Windows PowerShell or WSL)
```powershell
cd connectx-app\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1   # WSL: source .venv/bin/activate
pip install -r requirements.txt
$env:USE_SQLITE="True"         # WSL: export USE_SQLITE=True
python manage.py migrate --settings=config.settings.dev
python manage.py createsuperuser --settings=config.settings.dev
pytest
daphne -b 0.0.0.0 -p 8000 config.asgi:application
```

### Frontend (Windows PowerShell or WSL)
```powershell
cd connectx-app\frontend
npm ci
npm test
npm run build
npm run dev
```

API docs are available at `http://localhost:8000/api/docs/` and `http://localhost:8000/api/redoc/`.

---

## 7. Docker Compose Setup

Run in **Windows PowerShell** or **WSL Ubuntu** from `connectx-app/`:

```bash
cp .env.example .env
# Edit .env to set strong DJANGO_SECRET_KEY and POSTGRES_PASSWORD
docker compose up -d --build
docker compose ps
```

Verify:
- App UI: `http://localhost`
- API Health: `http://localhost/api/v1/health/`
- API Readiness: `http://localhost/api/v1/ready/`
- API Docs: `http://localhost/api/docs/`

Create an admin user inside the running container:
```bash
docker compose exec backend python manage.py createsuperuser
```

---

## 8. Docker Hub Configuration

1. Create repositories `<your-dockerhub-username>/connectx-frontend` and `<your-dockerhub-username>/connectx-backend` on Docker Hub.
2. Replace `your-dockerhub-username` in `connectx-gitops/base/*.yaml` and `connectx-gitops/overlays/*/kustomization.yaml`.
3. Add Jenkins credentials (`dockerhub-creds`) using a Docker Hub Access Token (never your raw account password).

---

## 9. Kubernetes Deployment (Kind Local Cluster)

Run in **WSL Ubuntu** (or **Windows PowerShell**):

```bash
# 1. Create Kind cluster with Ingress port mappings (80/443)
kind create cluster --config scripts/kind-config.yaml

# 2. Install NGINX Ingress Controller for Kind
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/kind/deploy.yaml
kubectl wait --namespace ingress-nginx --for=condition=ready pod --selector=app.kubernetes.io/component=controller --timeout=180s

# 3. Validate Kustomize manifests locally
kubectl kustomize connectx-gitops/overlays/development > /dev/null

# 4. (If testing local images in Kind without pushing to Docker Hub)
docker build -t your-dockerhub-username/connectx-frontend:dev-latest connectx-app/frontend
docker build -t your-dockerhub-username/connectx-backend:dev-latest connectx-app/backend
kind load docker-image your-dockerhub-username/connectx-frontend:dev-latest --name connectx-cluster
kind load docker-image your-dockerhub-username/connectx-backend:dev-latest --name connectx-cluster

# 5. Apply development overlay (or let Argo CD deploy it in Section 10)
kubectl apply -k connectx-gitops/overlays/development
```

Add `127.0.0.1 connectx.local` to `C:\Windows\System32\drivers\etc\hosts` (Windows) or `/etc/hosts` (WSL) and open `http://connectx.local`.

---

## 10. Argo CD GitOps Installation

Run in **WSL Ubuntu / Kubernetes**:

```bash
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
kubectl wait --namespace argocd --for=condition=ready pod --all --timeout=240s

# Update repoURL in connectx-gitops/argocd/*.yaml to your GitHub connectx-gitops URL, then apply:
kubectl apply -f connectx-gitops/argocd/app-project.yaml
kubectl apply -f connectx-gitops/argocd/application.yaml

# Access Argo CD UI safely via port-forward
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d; echo
kubectl port-forward svc/argocd-server -n argocd 8081:443
```

Open `https://localhost:8081`, log in as `admin`, and verify `connectx-dev` reaches **Synced** & **Healthy**.

---

## 11. Jenkins Configuration

1. Create these **Jenkins Credentials** (Manage Jenkins -> Credentials -> System -> Global):
   - `dockerhub-creds` (Username with password: Docker Hub username + Access Token)
   - `github-gitops-token` (Username with password: GitHub username + Personal Access Token with `repo` write access to `connectx-gitops`)
   - `argocd-auth-token` (Secret text: Argo CD API token for sync verification)
2. Create a **Pipeline** job pointing to your `connectx-app` GitHub repository and `Jenkinsfile`.
3. Configure a GitHub Webhook (`http://<jenkins-host>/github-webhook/`) or SCM polling.

---

## 12. Monitoring & Logging Setup (Prometheus, Grafana, Loki)

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

kubectl create namespace monitoring

# Create Grafana admin secret (never expose Grafana without auth)
kubectl -n monitoring create secret generic grafana-admin-credentials \
  --from-literal=admin-user=admin \
  --from-literal=admin-password='StrongGrafanaPassword123!'

# Install Prometheus + Grafana
helm upgrade --install monitoring prometheus-community/kube-prometheus-stack \
  -n monitoring -f connectx-app/monitoring/prometheus/prometheus-values.yaml

# Apply ServiceMonitor for ConnectX Backend /metrics
kubectl apply -f connectx-app/monitoring/prometheus/connectx-servicemonitor.yaml

# Install Loki + Promtail
helm upgrade --install loki grafana/loki -n monitoring -f connectx-app/monitoring/loki/loki-values.yaml
helm upgrade --install promtail grafana/promtail -n monitoring \
  --set "config.clients[0].url=http://loki-gateway.monitoring.svc.cluster.local/loki/api/v1/push"

# Port-forward Grafana securely
kubectl port-forward -n monitoring svc/monitoring-grafana 3000:80
```

Import `connectx-app/monitoring/grafana/connectx-dashboard.json` in Grafana (`http://localhost:3000`).

---

## 13. Environment Variables Reference

See [`connectx-app/.env.example`](connectx-app/.env.example) for the complete list (`DJANGO_SECRET_KEY`, `POSTGRES_*`, `REDIS_URL`, `CELERY_*`, `JWT_*`, `CORS_ALLOWED_ORIGINS`, `USE_S3_STORAGE`, `VITE_API_BASE_URL`).

---

## 14. Security Considerations

- **Never commit real secrets** to Git; `connectx-gitops/base/secret.yaml` contains placeholder values only (use Sealed Secrets, External Secrets Operator, or Vault in production).
- **Non-root containers:** Both backend (`connectx` user) and frontend (`nginx-unprivileged` UID 101) run as non-root.
- **Database & Cache isolation:** PostgreSQL and Redis have ClusterIP services only and `NetworkPolicy` rules restricting ingress exclusively to `backend` and `celery` pods.
- **RBAC:** Dedicated `connectx-app-sa` ServiceAccount with least-privilege `Role` and `automountServiceAccountToken: false`.
- **Rate limiting & validation:** DRF `AnonRateThrottle`, `UserRateThrottle`, and `ScopedRateThrottle` (`auth` scope), JWT refresh token rotation & blacklisting, and file extension validation.

---

## 15. Troubleshooting

- **Backend pod stuck in `Init` or `CrashLoopBackOff`:** Check `kubectl -n connectx logs deploy/connectx-backend` — verify `connectx-postgres` is Ready and `POSTGRES_PASSWORD` matches in `connectx-secrets`.
- **WebSockets fail with 4001/403:** Ensure Ingress annotations include `websocket-services: "connectx-backend"` and `CSRF_TRUSTED_ORIGINS`/`CORS_ALLOWED_ORIGINS` include your host.
- **Argo CD `OutOfSync`:** Check `argocd app diff connectx-dev` and confirm `app-project.yaml` `sourceRepos` matches your exact `connectx-gitops` URL.

---

## 16. Validation Script

Run `bash scripts/validate-all.sh` (WSL Ubuntu) to validate backend tests, frontend tests/build, Docker Compose config, and Kustomize manifest rendering on your machine.
