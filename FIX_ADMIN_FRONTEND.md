# Fix Admin Frontend White Page Error

## Problem
The admin dashboard (http://localhost:3001) shows a white page with error:
```
The requested module "/src/pages/ReportsPage.tsx" does not provide an export named "default"
```

## Root Cause
This is a **Vite cache issue** - the module wasn't properly compiled or cached incorrectly.

## Solution

### Option 1: Quick Fix (Recommended)

**Step 1**: Stop the admin frontend dev server
```bash
# Press Ctrl+C in the terminal running npm run dev
```

**Step 2**: Clear Vite cache
```bash
# Navigate to admin frontend
cd admin-side/frontend

# Clear cache folders
# On Windows (PowerShell)
Remove-Item -Recurse -Force node_modules\.vite -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force dist -ErrorAction SilentlyContinue

# On Linux/Mac
rm -rf node_modules/.vite dist
```

**Step 3**: Restart dev server
```bash
npm run dev
# Should show: VITE v5.x.x ready in xxx ms
```

**Step 4**: Clear browser cache
1. Open browser DevTools (F12)
2. Go to Application tab
3. Click "Clear site data"
4. Hard refresh the page (Ctrl+Shift+R or Cmd+Shift+R)

### Option 2: Full Reset

```bash
# Navigate to admin frontend
cd admin-side/frontend

# Remove everything
rm -rf node_modules dist .vite package-lock.json

# Reinstall
npm install

# Start
npm run dev
```

### Option 3: If Still Broken

**Verify ReportsPage.tsx has default export:**
```bash
# Check the file
head -20 src/pages/ReportsPage.tsx
# Should show: export default function ReportsPage() {
```

**Verify App.tsx imports it correctly:**
```bash
grep -n "ReportsPage" src/App.tsx
# Should show: import ReportsPage from './pages/ReportsPage'
```

**Check for syntax errors:**
```bash
npm run lint
# Should show no errors
```

**Nuke everything and restart:**
```bash
# Stop dev server
# Delete entire project folder for admin frontend
# Re-clone or reinstall from scratch
```

## Expected Result

After fix, visiting http://localhost:3001 should show:
- ✅ Kush Air Admin Dashboard with logo
- ✅ Login page (if not authenticated)
- ✅ Dashboard with all animations
- ✅ No console errors

## Verification

```bash
# Check if dev server is running
curl http://localhost:3001

# Check if files exist
ls -la src/pages/ReportsPage.tsx
ls -la src/pages/SettingsPage.tsx

# Check npm packages
npm list react react-router-dom
```

## If Still Broken

**Nuclear option** - rebuild from Docker:

```bash
# Stop all containers
docker-compose down

# Remove volume to reset everything
docker-compose down -v

# Restart
docker-compose up -d admin_frontend

# Check logs
docker-compose logs admin_frontend -f
```

The Docker version automatically handles caching and should work correctly.

