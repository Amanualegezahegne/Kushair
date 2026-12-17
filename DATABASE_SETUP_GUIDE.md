# Kush Airline Database Setup Guide

## Overview

The Kush Airline system uses PostgreSQL as its primary database. The database is initialized through Docker with two separate SQL scripts that run in order:

1. **postgres-init.sql** - Creates the PostgreSQL user and database
2. **init.sql** - Creates the schema, tables, indexes, and relationships

## Credentials

| Parameter | Value | Note |
|-----------|-------|------|
| **PostgreSQL Admin User** | `postgres` | Superuser for database administration |
| **PostgreSQL Admin Password** | `postgres_admin_password` | For Docker initialization |
| **Application User** | `kushair_user` | Used by backend applications |
| **Application Password** | `secure_password_123` | For backend database connections |
| **Database Name** | `kushair_db` | Main application database |

## Docker Setup (Recommended)

### Starting the Database

```bash
# From the project root directory
docker-compose up -d postgres

# Wait for PostgreSQL to be ready (check logs)
docker-compose logs postgres

# Expected output: "ready to accept connections"
```

### Database Initialization Process

When PostgreSQL starts in Docker, it automatically runs all SQL scripts in `/docker-entrypoint-initdb.d/` in alphabetical order:

1. **01-setup.sql** (`postgres-init.sql`)
   - Runs as the `postgres` superuser
   - Creates the `kushair_user` with password
   - Creates the `kushair_db` database
   - Grants all privileges to `kushair_user`

2. **02-schema.sql** (`init.sql`)
   - Runs as the `postgres` superuser (but creates objects in kushair_db)
   - Creates all tables, indexes, and constraints
   - Sets up referential integrity
   - Initializes database extensions

### Verifying the Database

```bash
# Connect to the database
docker exec -it kushair_postgres psql -U kushair_user -d kushair_db

# List tables
\dt

# Check user privileges
\du kushair_user

# Exit
\q
```

## Manual Setup (Alternative)

If you need to set up PostgreSQL manually:

### 1. Create the Database User

```sql
-- Connect as superuser (postgres)
psql -U postgres

-- Create user
CREATE USER kushair_user WITH ENCRYPTED PASSWORD 'secure_password_123';

-- Create database
CREATE DATABASE kushair_db;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE kushair_db TO kushair_user;

-- Connect to the database
\c kushair_db

-- Set default privileges
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO kushair_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO kushair_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO kushair_user;
```

### 2. Initialize the Schema

```bash
# Using psql directly
psql -U kushair_user -d kushair_db -f init.sql

# Or using Docker
docker exec kushair_postgres psql -U kushair_user -d kushair_db < init.sql
```

## Application Connection

### Environment Variables

The backend services use these environment variables for database connection:

```env
DB_HOST=postgres        # or localhost for local development
DB_PORT=5432
DB_USER=kushair_user
DB_PASSWORD=secure_password_123
DB_NAME=kushair_db
```

### Docker Compose Service Connection

When running via Docker Compose, backends connect to the database using:
- **Host**: `postgres` (service name in docker-compose.yml)
- **Port**: `5432`
- **User**: `kushair_user`
- **Password**: `secure_password_123`
- **Database**: `kushair_db`

The connection string in Docker would be:
```
postgresql://kushair_user:secure_password_123@postgres:5432/kushair_db
```

## Connection Issues

### Error: "password authentication failed for user"

**Cause**: The database user hasn't been created or the password doesn't match.

**Solution**:
1. Delete the postgres volume to reset: `docker-compose down -v`
2. Restart PostgreSQL: `docker-compose up -d postgres`
3. Wait for initialization to complete (check logs)

### Error: "database does not exist"

**Cause**: The `kushair_db` database wasn't created during initialization.

**Solution**:
1. Check if postgres-init.sql was run: `docker-compose logs postgres | grep kushair_db`
2. If not found, manually create: `docker exec kushair_postgres psql -U postgres -c "CREATE DATABASE kushair_db; GRANT ALL ON DATABASE kushair_db TO kushair_user;"`

### Error: "permission denied"

**Cause**: The `kushair_user` doesn't have privileges on the database.

**Solution**:
```bash
docker exec kushair_postgres psql -U postgres -d kushair_db -c "GRANT ALL ON SCHEMA public TO kushair_user; ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO kushair_user;"
```

## Backup and Recovery

### Backup the Database

```bash
# Create a backup file
docker exec kushair_postgres pg_dump -U kushair_user -d kushair_db > backup.sql

# Or with compression
docker exec kushair_postgres pg_dump -U kushair_user -d kushair_db -Fc > backup.dump
```

### Restore from Backup

```bash
# Restore from SQL file
docker exec -i kushair_postgres psql -U kushair_user -d kushair_db < backup.sql

# Or from compressed dump
docker exec -i kushair_postgres pg_restore -U kushair_user -d kushair_db backup.dump
```

## Development vs Production

### Development

- **Host**: `localhost` or `postgres` (Docker)
- **User**: `kushair_user`
- **Password**: `secure_password_123` (or override via environment)
- **Auto-initialization**: Yes (via docker-compose)
- **Persistence**: Yes (via docker volume)

### Production

- **Host**: Production database server
- **User**: `kushair_user` (or service account)
- **Password**: Strong password (from secrets management)
- **Auto-initialization**: No (run scripts manually with approval)
- **Persistence**: External managed PostgreSQL service
- **Backups**: Daily automated backups
- **Monitoring**: CloudWatch or similar

### Environment Configuration for Production

```env
# Production database (example)
DB_HOST=prod-postgres.example.com
DB_PORT=5432
DB_USER=kushair_user
DB_PASSWORD=${PROD_DB_PASSWORD}  # From secrets vault
DB_NAME=kushair_db

# Enable SSL for production
DB_SSL=true
```

## Maintenance

### Monitor Database Health

```bash
# Check database size
docker exec kushair_postgres psql -U kushair_user -d kushair_db -c "SELECT pg_size_pretty(pg_database_size('kushair_db'));"

# Check table sizes
docker exec kushair_postgres psql -U kushair_user -d kushair_db -c "SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size FROM pg_tables WHERE schemaname = 'public' ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;"

# Check active connections
docker exec kushair_postgres psql -U kushair_user -d kushair_db -c "SELECT count(*) as active_connections FROM pg_stat_activity WHERE datname = 'kushair_db';"
```

### Perform Maintenance

```bash
# Vacuum analyze (optimize storage)
docker exec kushair_postgres psql -U kushair_user -d kushair_db -c "VACUUM ANALYZE;"

# Reindex (fix index fragmentation)
docker exec kushair_postgres psql -U kushair_user -d kushair_db -c "REINDEX DATABASE kushair_db;"
```

## Troubleshooting Scripts

### Check PostgreSQL Version

```bash
docker exec kushair_postgres psql -U postgres -c "SELECT version();"
```

### List All Databases

```bash
docker exec kushair_postgres psql -U postgres -l
```

### List All Users

```bash
docker exec kushair_postgres psql -U postgres -c "\du"
```

### View init scripts execution

```bash
docker-compose logs postgres | grep -E "(init|ERROR|FATAL)"
```

## Related Files

- `postgres-init.sql` - PostgreSQL user and database setup
- `init.sql` - Database schema initialization
- `docker-compose.yml` - Docker service configuration
- `.env` or `.env.example` - Environment variables

## Support

For database issues:
1. Check Docker logs: `docker-compose logs postgres`
2. Verify credentials in .env file
3. Ensure PostgreSQL service is running: `docker-compose ps postgres`
4. Check disk space: `df -h`
5. Review PostgreSQL documentation: https://www.postgresql.org/docs/

