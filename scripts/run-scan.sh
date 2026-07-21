#!/usr/bin/env bash
# Run ScanCode on the sample project and output results

OUTPUT_DIR="./scan-results"
mkdir -p "$OUTPUT_DIR"

echo "=== Running ScanCode license scan ==="

# Basic scan: licenses + copyrights, JSON output
scancode \
  --license \
  --copyright \
  --info \
  --json-pp "$OUTPUT_DIR/results.json" \
  --csv "$OUTPUT_DIR/results.csv" \
  --html "$OUTPUT_DIR/results.html" \
  --processes 2 \
  --timeout 120 \
  .

echo ""
echo "=== Scan complete! Results saved to: $OUTPUT_DIR/ ==="
echo "  - results.json  (full detail)"
echo "  - results.csv   (spreadsheet-friendly)"
echo "  - results.html  (browser view)"
