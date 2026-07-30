# GET /api/health
# Anonymous — no authentication required
$baseUrl = "http://localhost:7071/api"

Write-Host "GET $baseUrl/health" -ForegroundColor Cyan
$response = Invoke-WebRequest -Uri "$baseUrl/health" -UseBasicParsing
Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
$response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 5
