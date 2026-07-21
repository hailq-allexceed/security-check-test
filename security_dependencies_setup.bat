@echo off
REM Setup dependencies for this project (Windows)
setlocal

where node >nul 2>nul
if errorlevel 1 (
  echo Error: Node.js is not installed. Install it from https://nodejs.org/ first.
  exit /b 1
)

for /f "delims=" %%v in ('node -v') do echo Node.js version: %%v

where pnpm >nul 2>nul
if errorlevel 1 (
  echo pnpm not found, enabling via corepack...
  call corepack enable
  call corepack prepare pnpm@10.6.2 --activate
)

for /f "delims=" %%v in ('pnpm -v') do echo pnpm version: %%v

echo Installing project dependencies...
call pnpm install
if errorlevel 1 exit /b 1

echo Done.
