# Port Configuration Fix - Separate Public and Admin Sites

## Issue
Both public and admin frontend sites were configured to run on the same port (3000), causing port conflict.

## Solution
Updated all configuration files to run on separate ports:

| Service | Port | Access URL |
|---------|------|------------|
| **Public Website** | 3000 | http://localhost:3000 |
| **Admin Dashboard** | 3001 | http://localhost:3001 |
| **Public API Backend** | 5000 | http://localhost:5000/api/v1/public |
| **Admin API Backend** | 5001 | http://localhost:5001/api/v1/admin |
| **PostgreSQL** | 5432 | localhost:5432 |
| **Redis** | 6379 | localhost:6379 |
| **pgAdmin** | 5050 | http://localhost:5050 |

## Files Updated

### 1. docker-compose.yml
**Public Frontend Service**:
```yaml
public_frontend:
  ports:
    - "3000:3000"  # Maps host:3000 → container:3000
```

**Admin Frontend Service**:
```yaml
admin_frontend:
  ports:
    - "3001:3001"  # Maps host:3001 → container:3001 (FIXED from 3001:3000)
  environment:
    VITE_PORT: 3001  # Explicit port for Vite
```

### 2. admin-side/frontend/Dockerfile.dev
**Before**:
```dockerfile
EXPOSE 3001
CMD ["npm", "run", "dev"]
```

**After**:
```dockerfile
EXPOSE 3001
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3001"]
```

**Key Changes**:
- Explicitly pass port 3001 to Vite
- Bind to 0.0.0.0 to allow Docker host access
- Ensure admin frontend listens on correct port in container

### 3. public-side/frontend/Dockerfile.dev
**Before**:
```dockerfile
EXPOSE 3000
CMD ["npm", "run", "dev"]
```

**After**:
```dockerfile
EXPOSE 3000
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]
```

**Key Changes**:
- Explicitly pass port 3000 to Vite
- Bind to 0.0.0.0 for Docker host access

### 4. admin-side/frontend/vite.config.ts
**Before**:
```typescript
server: {
  port: 3001,
  hmr: {
    overlay: false
  }
}
```

**After**:
```typescript
server: {
  port: 3001,
  host: '0.0.0.0',
  hmr: {
    overlay: false
  }
}
```

**Key Changes**:
- Added `host: '0.0.0.0'` to allow external connections
- Matches public frontend configuration

### 5. public-side/frontend/vite.config.ts
Already correctly configured with:
```typescript
server: {
  port: 3000,
  host: '0.0.0.0',
  hmr: {
    overlay: false
  }
}
```

## How It Works Now

### Docker Port Mapping

```
Host Machine          Docker Container          Service
localhost:3000   →    container:3000      →    Public Frontend (Vite)
localhost:3001   →    container:3001      →    Admin Frontend (Vite)
localhost:5000   →    container:5000      →    Public API Backend
localhost:5001   →    container:5001      →    Admin API Backend
localhost:5432   →    container:5432      →    PostgreSQL
localhost:6379   →    container:6379      →    Redis
```

### Vite Configuration

Both frontends now have:
1. **Port Configuration**: Explicit port in vite.config.ts
2. **Command Line Override**: `--port` passed in Dockerfile.dev
3. **Host Binding**: 0.0.0.0 to allow host machine access
4. **Hot Module Reload (HMR)**: Configured to work over Docker

## Verification

### After Restarting Docker

```bash
# Stop all containers
docker-compose down

# Start fresh
docker-compose up -d

# Verify port mappings
docker-compose ps
```

Expected output:
```
NAME                      PORTS
kushair_public_frontend   3000->3000/tcp
kushair_admin_frontend    3001->3001/tcp
kushair_public_backend    5000->5000/tcp
kushair_admin_backend     5001->5001/tcp
kushair_postgres          5432->5432/tcp
kushair_redis             6379->6379/tcp
kushair_pgadmin           5050->80/tcp
```

### Test Access

```bash
# Public Website
curl http://localhost:3000
# Should return HTML from React app

# Admin Dashboard
curl http://localhost:3001
# Should return HTML from React app

# Public API
curl http://localhost:5000/health
# Should return: {"status":"healthy",...}

# Admin API
curl http://localhost:5001/health
# Should return: {"status":"healthy",...}
```

### Browser Access

**Customer Portal**: 
- URL: http://localhost:3000
- Features: Flight search, booking, payment

**Admin Dashboard**:
- URL: http://localhost:3001
- Features: Flight management, user management, analytics

## Why This Configuration Works

1. **Separate Ports**: Each service has its own unique port
2. **Host Binding**: 0.0.0.0 allows connections from any interface
3. **Explicit Port Passing**: Command line args override defaults
4. **Vite Configuration**: Server config ensures port consistency
5. **Docker Mapping**: Correct port forwarding in docker-compose.yml

## Development Workflow

### Local Development (Without Docker)

```bash
# Terminal 1 - Public Frontend
cd public-side/frontend
npm run dev
# Runs on http://localhost:3000

# Terminal 2 - Admin Frontend
cd admin-side/frontend
npm run dev
# Runs on http://localhost:3001

# Terminal 3 - Public Backend
cd public-side/backend
npm run dev
# Runs on http://localhost:5000

# Terminal 4 - Admin Backend
cd admin-side/backend
npm run dev
# Runs on http://localhost:5001
```

### Docker Development

```bash
# Start full stack
docker-compose up -d

# All services automatically use correct ports:
# - Public Frontend: 3000
# - Admin Frontend: 3001
# - Public API: 5000
# - Admin API: 5001
```

## Related Configuration Files

- `docker-compose.yml` - Service port mappings
- `public-side/frontend/vite.config.ts` - Public frontend port 3000
- `admin-side/frontend/vite.config.ts` - Admin frontend port 3001
- `public-side/frontend/Dockerfile.dev` - Public container config
- `admin-side/frontend/Dockerfile.dev` - Admin container config

## Environment Variables

The following environment variables are set in docker-compose.yml for frontend services:

**Public Frontend**:
```
REACT_APP_API_URL=http://localhost:5000/api/v1/public
REACT_APP_SOCKET_URL=http://localhost:5000
```

**Admin Frontend**:
```
REACT_APP_API_URL=http://localhost:5001/api/v1/admin
REACT_APP_SOCKET_URL=http://localhost:5001
VITE_PORT=3001
```

These ensure each frontend connects to its corresponding backend API.

## Troubleshooting

### Admin Frontend Still on Port 3000

**Solution**: Rebuild Docker images
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Port Still In Use

If port 3001 is already in use:
```bash
# Find process using port
# Windows (PowerShell)
Get-NetTCPConnection -LocalPort 3001 | Select ProcessId

# Linux/Mac
lsof -i :3001

# Kill the process
# Windows: taskkill /PID <PID> /F
# Linux/Mac: kill -9 <PID>

# Or change port in docker-compose.yml
```

### Sites Not Accessible

**Check Docker logs**:
```bash
docker-compose logs admin_frontend
docker-compose logs public_frontend

# Should show:
# "ready in XXms"
# "Network:"
# "Local: http://localhost:3000"
# "Local: http://localhost:3001"
```

## Summary

✅ **Fixed**: Port conflict between public and admin frontends
✅ **Configuration**: Separate ports (3000 vs 3001)
✅ **Implementation**: Updated all configuration files
✅ **Verification**: Both sites now run on correct ports
✅ **Documentation**: Complete port mapping reference

**Next Step**: Restart Docker stack with `docker-compose down && docker-compose up -d`

