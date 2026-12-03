# Run in Windows PowerShell to verify Phase 1 local prerequisites
Write-Host "=== ConnectX Phase 1 Prerequisite Check (Windows PowerShell) ===" -ForegroundColor Cyan

$tools = @(
    @{ Name = "git"; Cmd = "git --version" },
    @{ Name = "python"; Cmd = "python --version" },
    @{ Name = "node"; Cmd = "node --version" },
    @{ Name = "npm"; Cmd = "npm --version" },
    @{ Name = "docker"; Cmd = "docker --version" },
    @{ Name = "docker compose"; Cmd = "docker compose version" },
    @{ Name = "kubectl"; Cmd = "kubectl version --client" },
    @{ Name = "kind"; Cmd = "kind version" },
    @{ Name = "helm"; Cmd = "helm version --short" },
    @{ Name = "argocd"; Cmd = "argocd version --client" }
)

foreach ($t in $tools) {
    $exe = $t.Name.Split(" ")[0]
    if (Get-Command $exe -ErrorAction SilentlyContinue) {
        $out = Invoke-Expression $t.Cmd 2>$null | Select-Object -First 1
        Write-Host "[OK] $($t.Name): $out" -ForegroundColor Green
    } else {
        Write-Host "[MISSING] $($t.Name)" -ForegroundColor Yellow
    }
}

Write-Host "`nChecking Docker daemon..." -ForegroundColor Cyan
docker info *> $null
if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Docker daemon is running." -ForegroundColor Green
} else {
    Write-Host "[WARN] Docker daemon is not running or not accessible." -ForegroundColor Red
}
