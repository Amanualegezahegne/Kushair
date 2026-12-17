-- PostgreSQL User and Database Setup Script
-- Run this script as superuser (postgres) BEFORE running init.sql
-- This creates the kushair_user and kushair_db database

-- Check if user exists, create if not
DO
$do$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_user WHERE usename = 'kushair_user') THEN
    CREATE USER kushair_user WITH ENCRYPTED PASSWORD 'secure_password_123';
  END IF;
END
$do$;

-- Alter user password to ensure it's set correctly
ALTER USER kushair_user WITH ENCRYPTED PASSWORD 'secure_password_123';

-- Check if database exists, create if not
SELECT 'CREATE DATABASE kushair_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'kushair_db')\gexec

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE kushair_db TO kushair_user;

-- Connect to the database and set ownership
\c kushair_db;

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO kushair_user;

-- Set default privileges for future objects
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO kushair_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO kushair_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO kushair_user;
