-- ========================================
-- Script d'initialisation PostgreSQL pour OpenKola
-- ========================================

-- Créer les extensions nécessaires
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- Message de confirmation
DO $$
BEGIN
    RAISE NOTICE 'Base de données OpenKola initialisée avec succès!';
    RAISE NOTICE 'Extensions créées: uuid-ossp, pg_trgm, unaccent';
END
$$;