# GET /api/couples/me
# 🔒 Requires authentication — pass a JWT token as the first argument
# Usage: .\invoke.ps1 <token>
param([Parameter(Mandatory)][string]$Token)

$baseUrl = "http://localhost:7071/api"

Write-Host "GET $baseUrl/couples/me" -ForegroundColor Cyan
$response = Invoke-WebRequest -Uri "$baseUrl/couples/me" `
  -Headers @{ Authorization = "Bearer $Token" } `
  -UseBasicParsing

Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
$response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 5
