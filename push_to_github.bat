@echo off
echo ===================================================
echo   Pushing Cafe Manager Project to GitHub
echo ===================================================
echo.

:: Initialize Git repository if not already done
if not exist .git (
  echo [1/5] Initializing Git repository...
  git init
) else (
  echo [1/5] Git repository already initialized.
)

echo.
echo [2/5] Staging files...
git add .

echo.
echo [3/5] Committing files...
:: Check if there's anything staged to commit
git diff --cached --quiet
if errorlevel 1 (
  git commit -m "Initial commit"
) else (
  echo No changes to commit or already committed.
)

echo.
echo [4/5] Setting up remote origin...
:: Remove origin if it exists to avoid conflicts, then add the new URL
git remote remove origin >nul 2>&1
git remote add origin https://github.com/shubham-patill/CafeManager.git

echo.
echo [5/5] Pushing to GitHub (main branch)...
git branch -M main
git push -u origin main

echo.
echo ===================================================
echo   Process Completed!
echo ===================================================
pause
