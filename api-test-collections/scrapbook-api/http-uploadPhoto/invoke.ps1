# POST /api/photos/upload
# 🔒 Requires authentication — pass a JWT token and path to an image file
# Usage: .\invoke.ps1 <token> <pathToImage>
# Supported formats: JPEG, PNG, WebP, GIF (max 10 MB)
param(
  [Parameter(Mandatory)][string]$Token,
  [Parameter(Mandatory)][string]$FilePath
)

$baseUrl = "http://localhost:7071/api"

if (-not (Test-Path $FilePath)) {
  Write-Host "File not found: $FilePath" -ForegroundColor Red
  exit 1
}

Write-Host "POST $baseUrl/photos/upload (file: $FilePath)" -ForegroundColor Cyan
$form = @{
  file    = Get-Item $FilePath
  caption = "Test photo upload"
}
$response = Invoke-WebRequest -Uri "$baseUrl/photos/upload" `
  -Method POST `
  -Form $form `
  -Headers @{ Authorization = "Bearer $Token" } `
  -UseBasicParsing

Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
$response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 5
