# 🔐 Déploiement Sécurisé - OpenKola Platform

## ⚠️ IMPORTANT: Gestion des Variables Sensibles

Les variables d'environnement sensibles **NE DOIVENT JAMAIS** être stockées dans les fichiers de configuration versionnés (apprunner.yaml, Dockerfile, etc.).

## 📁 Structure de Sécurité

### Fichiers PUBLICS (versionnés)
- `apprunner.yaml` : Contient UNIQUEMENT les variables non-sensibles
- `Dockerfile` : Configuration de build sans secrets
- `next.config.js` : Configuration publique

### Fichiers PRIVÉS (NON versionnés)
- `.env` : Variables sensibles (dans .gitignore)
- `scripts/configure-env-variables.sh` : Script de configuration

## 🚀 Procédure de Déploiement Sécurisée

### 1. Configuration Locale
```bash
# Copier le fichier .env avec les vraies valeurs
cp .env.example .env
# Éditer .env avec les valeurs réelles
nano .env
```

### 2. Configuration AWS App Runner
```bash
# Exécuter le script de configuration sécurisée
./scripts/configure-env-variables.sh
```

### 3. Vérification
```bash
# Vérifier que le service utilise les bonnes variables
aws apprunner describe-service --service-arn [SERVICE_ARN]
```

## 🔒 Variables Sensibles

Ces variables DOIVENT être configurées via AWS CLI uniquement :

- `DATABASE_URL` : Connexion base de données
- `REDIS_URL` : Connexion Redis  
- `JWT_SECRET` : Secret JWT principal
- `JWT_REFRESH_SECRET` : Secret JWT refresh
- `NEXTAUTH_SECRET` : Secret NextAuth
- `SMTP_USERNAME` : Utilisateur SMTP
- `SMTP_PASSWORD` : Mot de passe SMTP
- `S3_ACCESS_KEY_ID` : Clé d'accès S3
- `S3_SECRET_ACCESS_KEY` : Clé secrète S3

## ✅ Variables Publiques (apprunner.yaml)

Ces variables peuvent être dans apprunner.yaml :

- URLs publiques (APP_URL, NEXTAUTH_URL)
- Configuration ports et timeouts
- Noms de domaines et buckets
- Paramètres de rate limiting
- Configuration CORS

## 🚨 En cas d'Exposition Accidentelle

1. Changer immédiatement tous les secrets exposés
2. Révoquer les clés d'accès AWS
3. Générer de nouveaux secrets JWT
4. Mettre à jour les credentials SMTP
5. Nettoyer l'historique Git si nécessaire