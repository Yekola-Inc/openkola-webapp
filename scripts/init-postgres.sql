-- ========================================
-- Script d'initialisation PostgreSQL pour OpenKola
-- Bonnes pratiques de sécurité et performance
-- ========================================

-- Créer les extensions nécessaires
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";    -- Pour la recherche fuzzy
CREATE EXTENSION IF NOT EXISTS "unaccent";  -- Pour ignorer les accents

-- ========================================
-- CRÉATION DE L'UTILISATEUR APPLICATIF
-- ========================================

-- Créer l'utilisateur applicatif avec les bonnes pratiques
DO $$
BEGIN
    -- Créer l'utilisateur s'il n'existe pas
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'openkola') THEN
        CREATE ROLE openkola WITH 
            LOGIN 
            PASSWORD 'openkola_password'
            NOSUPERUSER 
            CREATEDB 
            NOCREATEROLE 
            INHERIT 
            NOREPLICATION 
            CONNECTION LIMIT -1;
        
        RAISE NOTICE 'Utilisateur openkola créé avec succès';
    ELSE
        RAISE NOTICE 'Utilisateur openkola existe déjà';
    END IF;
END
$$;

-- Accorder les permissions sur la base de données
GRANT CONNECT ON DATABASE openkola_dev TO openkola;
GRANT USAGE ON SCHEMA public TO openkola;
GRANT CREATE ON SCHEMA public TO openkola;

-- Accorder les permissions sur les tables futures
ALTER DEFAULT PRIVILEGES IN SCHEMA public 
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO openkola;

-- Accorder les permissions sur les séquences futures  
ALTER DEFAULT PRIVILEGES IN SCHEMA public 
    GRANT USAGE, SELECT ON SEQUENCES TO openkola;

-- ========================================
-- CONFIGURATION DE PERFORMANCE
-- ========================================

-- Optimisations pour le développement
ALTER DATABASE openkola_dev SET log_statement = 'all';
ALTER DATABASE openkola_dev SET log_min_duration_statement = 100;
ALTER DATABASE openkola_dev SET shared_preload_libraries = 'pg_stat_statements';

-- ========================================
-- FONCTIONS UTILITAIRES
-- ========================================

-- Fonction pour normaliser le texte pour la recherche
CREATE OR REPLACE FUNCTION normalize_search_text(text_input TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN LOWER(unaccent(text_input));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Fonction pour générer un slug
CREATE OR REPLACE FUNCTION generate_slug(title TEXT)
RETURNS TEXT AS $$
DECLARE
    slug TEXT;
BEGIN
    -- Normaliser et créer le slug
    slug := LOWER(unaccent(title));
    slug := REGEXP_REPLACE(slug, '[^a-z0-9\s-]', '', 'g');
    slug := REGEXP_REPLACE(slug, '\s+', '-', 'g');
    slug := REGEXP_REPLACE(slug, '-+', '-', 'g');
    slug := TRIM(BOTH '-' FROM slug);
    
    RETURN slug;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ========================================
-- TRIGGER POUR UPDATED_AT AUTOMATIQUE
-- ========================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Message de confirmation
DO $$
BEGIN
    RAISE NOTICE '===========================================';
    RAISE NOTICE 'Base de données OpenKola initialisée !';
    RAISE NOTICE 'Extensions: uuid-ossp, pg_trgm, unaccent';
    RAISE NOTICE 'Utilisateur applicatif: openkola';
    RAISE NOTICE 'Fonctions utilitaires créées';
    RAISE NOTICE '===========================================';
END
$$;