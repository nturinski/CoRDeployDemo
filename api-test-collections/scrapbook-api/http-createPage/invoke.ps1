# POST /api/pages
# 🔒 Requires authentication — pass a JWT token as the first argument
# Usage: .\invoke.ps1 <token>
param([Parameter(Mandatory)][string]$Token)

$baseUrl = "http://localhost:7071/api"
$body = Get-Content "$PSScriptRoot/sample-data.json" -Raw

Write-Host "POST $baseUrl/pages" -ForegroundColor Cyan
$response = Invoke-WebRequest -Uri "$baseUrl/pages" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body `
  -Headers @{ Authorization = "Bearer $Token" } `
  -UseBasicParsing

Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
$result = $response.Content | ConvertFrom-Json
$result | ConvertTo-Json -Depth 5

# Tip: Save the page ID for subsequent tests:
#   $pageId = $result.id
