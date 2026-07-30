# POST /api/couples/invite
# 🔒 Requires authentication — pass a JWT token as the first argument
# Usage: .\invoke.ps1 <token>
param([Parameter(Mandatory)][string]$Token)

$baseUrl = "http://localhost:7071/api"
$body = Get-Content "$PSScriptRoot/sample-data.json" -Raw

Write-Host "POST $baseUrl/couples/invite" -ForegroundColor Cyan
$response = Invoke-WebRequest -Uri "$baseUrl/couples/invite" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body `
  -Headers @{ Authorization = "Bearer $Token" } `
  -UseBasicParsing

Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
$response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 5
