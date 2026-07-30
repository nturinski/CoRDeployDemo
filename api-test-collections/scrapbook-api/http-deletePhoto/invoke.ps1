# DELETE /api/photos/{id}
# 🔒 Requires authentication — pass a JWT token and photo ID as arguments
# Usage: .\invoke.ps1 <token> <photoId>
param(
  [Parameter(Mandatory)][string]$Token,
  [Parameter(Mandatory)][string]$PhotoId
)

$baseUrl = "http://localhost:7071/api"

Write-Host "DELETE $baseUrl/photos/$PhotoId" -ForegroundColor Cyan
$response = Invoke-WebRequest -Uri "$baseUrl/photos/$PhotoId" `
  -Method DELETE `
  -Headers @{ Authorization = "Bearer $Token" } `
  -UseBasicParsing

Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
if ($response.Content) {
  $response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 5
}
