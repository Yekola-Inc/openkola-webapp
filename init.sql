-- ========================================
-- Script d'initialisation PostgreSQL pour OpenKola
-- Simple et efficace
-- ========================================

-- Créer les extensions nécessaires
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- Créer un utilisateur applicatif
CREATE USER openkola WITH PASSWORD 'openkola_password';
ALTER USER openkola CREATEDB;

-- Accorder les permissions
GRANT ALL PRIVILEGES ON DATABASE openkola_dev TO openkola;
GRANT ALL ON SCHEMA public TO openkola;
GRANT ALL ON ALL TABLES IN SCHEMA public TO openkola;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO openkola;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO openkola;

-- Permissions par défaut pour les futurs objets
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO openkola;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO openkola;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO openkola;