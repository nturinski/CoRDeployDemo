# POST /api/auth/register
# Anonymous — no authentication required
# Returns a JWT token for use with authenticated endpoints
$baseUrl = "http://localhost:7071/api"
$body = Get-Content "$PSScriptRoot/sample-data.json" -Raw

Write-Host "POST $baseUrl/auth/register" -ForegroundColor Cyan
$response = Invoke-WebRequest -Uri "$baseUrl/auth/register" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body `
  -UseBasicParsing

Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
$result = $response.Content | ConvertFrom-Json
$result | ConvertTo-Json -Depth 5

# Tip: Save the token for authenticated endpoint tests:
#   $token = ($result).token
#   Write-Host "Token: $token"
