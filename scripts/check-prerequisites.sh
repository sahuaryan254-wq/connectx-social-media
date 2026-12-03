#!/usr/bin/env bash
# Run in WSL Ubuntu / Linux to verify Phase 1 local prerequisites
set -u

echo "=== ConnectX Phase 1 Prerequisite Check (WSL Ubuntu / Linux) ==="

check_cmd() {
  local name="$1"
  local cmd="$2"
  if command -v "${name%% *}" >/dev/null 2>&1; then
    local out
    out=$(eval "$cmd" 2>/dev/null | head -n 1 || true)
    echo "[OK] $name: $out"
  else
    echo "[MISSING] $name"
  fi
}

check_cmd "git" "git --version"
check_cmd "python3" "python3 --version"
check_cmd "node" "node --version"
check_cmd "npm" "npm --version"
check_cmd "docker" "docker --version"
check_cmd "docker compose" "docker compose version"
check_cmd "kubectl" "kubectl version --client"
check_cmd "kind" "kind version"
check_cmd "kustomize" "kustomize version"
check_cmd "helm" "helm version --short"
check_cmd "argocd" "argocd version --client"
check_cmd "trivy" "trivy --version"

echo ""
echo "Checking Docker daemon..."
if docker info >/dev/null 2>&1; then
  echo "[OK] Docker daemon is running."
else
  echo "[WARN] Docker daemon is not running or current user lacks permissions."
fi
