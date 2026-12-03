# ConnectX GitOps Repository

This repository holds the declarative Kubernetes manifests, Kustomize overlays, and Argo CD configurations for **ConnectX**.

## Directory Structure

- `base/` — Core Kubernetes resources (Namespace, ConfigMap, Secret template, Deployments, StatefulSet, PVC, Services, Ingress, RBAC, NetworkPolicies, HPAs, ResourceQuota, LimitRange, PodDisruptionBudgets).
- `overlays/development/` — Kind / development configuration (1 replica, `DJANGO_DEBUG=True`, `dev-latest` tags).
- `overlays/production/` — Production HA configuration (3 replicas, TLS Ingress with `cert-manager`, `SESSION_COOKIE_SECURE=True`).
- `argocd/` — `AppProject` (`connectx-project`) and `Application` manifests (`connectx-dev`, `connectx-production`) with `automated.selfHeal: true` and `automated.prune: true`.

## Validate Locally

```bash
kubectl kustomize base/
kubectl kustomize overlays/development/
kubectl kustomize overlays/production/
```
