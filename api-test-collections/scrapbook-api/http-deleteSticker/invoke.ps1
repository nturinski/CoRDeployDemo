# DELETE /api/stickers/{id}
# 🔒 Requires authentication — pass a JWT token and sticker ID as arguments
# Usage: .\invoke.ps1 <token> <stickerId>
param(
  [Parameter(Mandatory)][string]$Token,
  [Parameter(Mandatory)][string]$StickerId
)

$baseUrl = "http://localhost:7071/api"

Write-Host "DELETE $baseUrl/stickers/$StickerId" -ForegroundColor Cyan
$response = Invoke-WebRequest -Uri "$baseUrl/stickers/$StickerId" `
  -Method DELETE `
  -Headers @{ Authorization = "Bearer $Token" } `
  -UseBasicParsing

Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
if ($response.Content) {
  $response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 5
}
