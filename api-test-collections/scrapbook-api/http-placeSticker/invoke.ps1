# POST /api/pages/{id}/stickers
# 🔒 Requires authentication — pass a JWT token and page ID as arguments
# Usage: .\invoke.ps1 <token> <pageId>
# Note: Update sample-data.json with a valid photoId before running
param(
  [Parameter(Mandatory)][string]$Token,
  [Parameter(Mandatory)][string]$PageId
)

$baseUrl = "http://localhost:7071/api"
$body = Get-Content "$PSScriptRoot/sample-data.json" -Raw

Write-Host "POST $baseUrl/pages/$PageId/stickers" -ForegroundColor Cyan
$response = Invoke-WebRequest -Uri "$baseUrl/pages/$PageId/stickers" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body `
  -Headers @{ Authorization = "Bearer $Token" } `
  -UseBasicParsing

Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
$response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 5
