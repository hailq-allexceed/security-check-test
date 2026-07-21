#!/usr/bin/env bash
# Setup dependencies for this project (Linux/macOS)
set -e

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js is not installed. Install it from https://nodejs.org/ first." >&2
  exit 1
fi

echo "Node.js version: $(node -v)"

if ! command -v pnpm >/dev/null 2>&1; then
  echo "pnpm not found, enabling via corepack..."
  corepack enable
  corepack prepare pnpm@10.6.2 --activate
fi

echo "pnpm version: $(pnpm -v)"

echo "Installing project dependencies..."
pnpm install

echo "Done."
