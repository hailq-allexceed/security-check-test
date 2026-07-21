# Run ScanCode on the sample project and output results

$OutputDir = ".\scan-results"
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

Write-Host "=== Running ScanCode license scan ===" -ForegroundColor Cyan

# Basic scan: licenses + copyrights, JSON output
scancode `
  --license `
  --copyright `
  --info `
  --json-pp "$OutputDir\results.json" `
  --csv "$OutputDir\results.csv" `
  --html "$OutputDir\results.html" `
  --processes 2 `
  --timeout 120 `
  .

Write-Host ""
Write-Host "=== Scan complete! Results saved to: $OutputDir\ ===" -ForegroundColor Green
Write-Host "  - results.json  (full detail)"
Write-Host "  - results.csv   (spreadsheet-friendly)"
Write-Host "  - results.html  (browser view)"
