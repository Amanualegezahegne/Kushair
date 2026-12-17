# Docker Startup Checklist - After All Fixes Applied

**Purpose**: Verify that all fixes (database auth + port config) are working correctly

**Estimated Time**: 3-5 minutes

---

## Pre-Startup Checklist

Before starting Docker, verify all fixed files are in place:

- [ ] `postgres-init.sql` exists (NEW file for database user setup)
- [ ] `docker-compose.yml` updated (postgres init scripts, correct port mappings)
- [ ] `admin-side/frontend/Dockerfile.dev` updated (explicit port 3001)
- [ ] `public-side/frontend/Dockerfile.dev` updated (explicit port 3000)
- [ ] `admin-side/frontend/vite.config.ts` updated (host: 0.0.0.0)
- [ ] `.env` file exists or `.env.example` available

**Verification**:
```bash
# Check files exist
ls -la postgres-init.sql
ls -la docker-compose.yml
ls -la admin-side/frontend/Dockerfile.dev
ls -la public-side/frontend/Dockerfile.dev
ls -la admin-side/frontend/vite.config.ts
```

---

## Step 1: Clean Previous Containers (If Needed)

```bash
# Stop all running containers
docker-compose down

# Remove all containers and volumes (clean slate)
docker-compose down -v

# Verify nothing is running
docker-compose ps
# Should show: No services
```

**Expected Output**: No services or empty list

---

## Step 2: Start Docker Stack

```bash
# Start all services
docker-compose up -d

# Monitor initialization in real-time
docker-compose logs -f postgres
```

**What to Look For**:
```
# Initial output:
postgres_1  | 2026-12-17T13:00:00.000000Z 0 [Note] [MY-000000] [Server] ready for connections

# Then:
postgres_1  | executing /docker-entrypoint-initdb.d/01-setup.sql
postgres_1  | executing /docker-entrypoint-initdb.d/02-schema.sql

# Finally:
postgres_1  | ready to accept connections
```

**When to Stop**: Press Ctrl+C after seeing "ready to accept connections"

---

## Step 3: Verify Database Initialization

### 3.1 Check PostgreSQL Status
```bash
# Should show postgres with "healthy" status
docker-compose ps postgres

# Expected output:
# NAME                 STATUS
# kushair_postgres     Up (healthy)
```

### 3.2 Test Database Connection
```bash
# Connect to database as kushair_user
docker exec -it kushair_postgres psql -U kushair_user -d kushair_db

# In psql prompt, run:
\dt
# Should list tables: users, flights, bookings, passengers, seats, etc.

# Exit
\q
```

**Expected Output**: Tables listed (users, flights, bookings, etc.)

### 3.3 Verify Connection Pool
```bash
# Test from outside container
curl http://localhost:5000/pool-stats

# Expected output:
# {"total":2,"idle":2,"inUse":0,"waiting":0,"max":10,"min":2}
```

---

## Step 4: Verify All Services Running

```bash
# Check all services
docker-compose ps

# Should show 6-7 services:
# - kushair_postgres (healthy)
# - kushair_redis (healthy)
# - kushair_public_backend (healthy)
# - kushair_admin_backend (healthy)
# - kushair_public_frontend (healthy)
# - kushair_admin_frontend (healthy)
# - kushair_pgadmin (healthy)
```

**Expected Output**:
```
NAME                      STATUS
kushair_postgres          Up (healthy)
kushair_redis             Up (healthy)
kushair_public_backend    Up (healthy)
kushair_admin_backend     Up (healthy)
kushair_public_frontend   Up (healthy)
kushair_admin_frontend    Up (healthy)
kushair_pgadmin           Up (healthy)
```

---

## Step 5: Verify Port Configuration

### 5.1 Check Port Mappings
```bash
# Should show correct port mappings
docker-compose ps

# Look for PORTS column:
# kushair_public_frontend:  3000->3000/tcp    ✓
# kushair_admin_frontend:   3001->3001/tcp    ✓
# kushair_public_backend:   5000->5000/tcp    ✓
# kushair_admin_backend:    5001->5001/tcp    ✓
```

### 5.2 Test Port Accessibility
```bash
# Public Website
curl -s http://localhost:3000 | head -20
# Should return HTML starting with <!DOCTYPE html>

# Admin Dashboard
curl -s http://localhost:3001 | head -20
# Should return HTML starting with <!DOCTYPE html>

# Public API
curl http://localhost:5000/health
# Should return: {"status":"healthy","timestamp":"...","service":"kushair-public-api","uptime":...}

# Admin API
curl http://localhost:5001/health
# Should return: {"status":"healthy","timestamp":"...","service":"kushair-admin-api","uptime":...}
```

---

## Step 6: Access Services in Browser

### Public Website
- **URL**: http://localhost:3000
- **Expected**: Airline booking website loads
- **Test**: Search for flights, page renders

### Admin Dashboard
- **URL**: http://localhost:3001
- **Expected**: Admin interface loads
- **Test**: Sidebar visible, dashboard shows

### Database Management
- **URL**: http://localhost:5050 (pgAdmin)
- **Email**: admin@kushair.com
- **Password**: admin_password_123
- **Expected**: pgAdmin login, can query kushair_db

---

## Step 7: Run Health Checks

```bash
# Public Backend Health
curl -v http://localhost:5000/health

# Public Backend Ready
curl -v http://localhost:5000/ready

# Public Backend Pool Stats
curl http://localhost:5000/pool-stats

# Admin Backend Health
curl -v http://localhost:5001/health

# Admin Backend Ready
curl -v http://localhost:5001/ready

# Admin Backend Pool Stats
curl http://localhost:5001/pool-stats
```

**Expected Responses**:
- Health: `{"status":"healthy",...}`
- Ready: `{"status":"ready","database":"connected",...}`
- Pool Stats: `{"total":2,"idle":2,"inUse":0,...,"max":10,"min":2}`

---

## Step 8: Check Logs for Errors

```bash
# Check for any errors in startup
docker-compose logs | grep -i error

# Should return: (empty - no errors)

# Check specific services
docker-compose logs postgres | grep -E "(ERROR|FATAL)"    # Should be empty
docker-compose logs public_backend | grep -E "error"      # Should be empty
docker-compose logs admin_backend | grep -E "error"       # Should be empty
docker-compose logs public_frontend | grep -E "error"     # Should be empty
docker-compose logs admin_frontend | grep -E "error"      # Should be empty
```

**Expected**: No error messages

---

## Step 9: Verify Database Schema

```bash
# Connect to database
docker exec -it kushair_postgres psql -U kushair_user -d kushair_db

# List all tables
\dt

# Show table count
SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public';
# Should show: 11-13 tables

# Exit
\q
```

**Expected Tables**:
- users
- flights
- bookings
- passengers
- seats
- airports
- aircraft
- airlines
- payments
- reviews
- notifications
- audit_logs

---

## Step 10: Test Frontend Hot-Reload (Optional)

```bash
# Edit a file in public frontend
nano public-side/frontend/src/App.tsx
# Make a small visible change

# Save and check browser
# http://localhost:3000 should auto-refresh with change

# Revert change
git checkout public-side/frontend/src/App.tsx
```

---

## ✅ All Checks Completed

If all steps passed, the system is ready to use:

```
✅ Database initialized
✅ All services running
✅ Ports correctly configured
✅ Websites accessible
✅ APIs responding
✅ Health checks passing
✅ No errors in logs
✅ Schema created
```

---

## 🚨 If Any Check Fails

### Database Connection Fails
```bash
# Error: "password authentication failed"
# Solution: Reset and reinitialize
docker-compose down -v
docker-compose up -d postgres
# Wait for initialization
docker-compose logs postgres | tail -20
```

### Port Already in Use
```bash
# Error: "bind: address already in use"
# Windows (PowerShell):
Get-NetTCPConnection -LocalPort 3001 | Select ProcessId
taskkill /PID <PID> /F

# Linux/Mac:
lsof -i :3001
kill -9 <PID>

# Then restart:
docker-compose restart
```

### Services Not Healthy
```bash
# Check detailed logs
docker-compose logs admin_frontend | tail -50
docker-compose logs public_backend | tail -50

# Restart service
docker-compose restart admin_frontend

# Full restart if needed
docker-compose down
docker-compose up -d
```

### Website Won't Load
```bash
# Check container is running
docker ps | grep public_frontend

# Check logs
docker-compose logs public_frontend | tail -20

# Rebuild if needed
docker-compose build --no-cache public_frontend
docker-compose up -d public_frontend
```

---

## Troubleshooting Commands

### View All Logs
```bash
docker-compose logs -f
# Press Ctrl+C to stop
```

### View Specific Service Logs
```bash
docker-compose logs -f public_frontend
docker-compose logs -f admin_backend
docker-compose logs postgres
```

### Restart All Services
```bash
docker-compose restart
```

### Restart Specific Service
```bash
docker-compose restart public_backend
docker-compose restart admin_frontend
```

### Full Stack Restart (Clean)
```bash
docker-compose down -v
docker-compose up -d
```

### Check Resource Usage
```bash
docker stats
```

### Remove All Docker Data
```bash
# WARNING: This deletes all data
docker system prune -a --volumes
docker-compose up -d
```

---

## Quick Reference URLs

After successful startup:

| Service | URL |
|---------|-----|
| Public Website | http://localhost:3000 |
| Admin Dashboard | http://localhost:3001 |
| Public API | http://localhost:5000/api/v1/public |
| Admin API | http://localhost:5001/api/v1/admin |
| Public Health | http://localhost:5000/health |
| Admin Health | http://localhost:5001/health |
| Public Ready | http://localhost:5000/ready |
| Admin Ready | http://localhost:5001/ready |
| Pool Stats | http://localhost:5000/pool-stats |
| pgAdmin | http://localhost:5050 |

---

## Credentials

| Service | User | Password |
|---------|------|----------|
| PostgreSQL Admin | postgres | postgres_admin_password |
| Application DB | kushair_user | secure_password_123 |
| pgAdmin | admin@kushair.com | admin_password_123 |

---

## Success!

If you've completed all steps and everything passed, the Docker stack is running correctly with all fixes applied.

**Next Steps**:
1. Access the applications
2. Verify frontend functionality
3. Test API endpoints
4. Proceed to Phase 2 (Authentication)

---

**Documentation**: See `QUICK_START.md`, `DATABASE_SETUP_GUIDE.md`, `CURRENT_STATUS.md`

**Last Updated**: December 17, 2026

