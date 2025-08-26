#!/bin/bash

# Script pour mettre à jour les variables d'environnement AWS Amplify
# ATTENTION: Ce script contient des valeurs sensibles - à utiliser avec précaution

echo "🔐 Mise à jour des variables d'environnement AWS Amplify..."
echo ""

APP_ID="d3usl659fjay0m"
BRANCH_NAME="staging"

# Lecture des variables depuis le fichier .env
source .env

echo "📍 Application ID: $APP_ID"
echo "🌿 Branche: $BRANCH_NAME"
echo ""

# Fonction pour mettre à jour une variable d'environnement
update_env_var() {
    local key=$1
    local value=$2
    echo "  → Mise à jour: $key"
    aws amplify update-branch \
        --app-id "$APP_ID" \
        --branch-name "$BRANCH_NAME" \
        --environment-variables "$key=$value" \
        --no-cli-pager 2>/dev/null || echo "    ⚠️ Erreur lors de la mise à jour de $key"
}

echo "🔧 Mise à jour des variables d'environnement..."

# Variables de base de données
update_env_var "DATABASE_URL" "$DATABASE_URL"
update_env_var "REDIS_URL" "$REDIS_URL"

# Variables JWT
update_env_var "JWT_SECRET" "$JWT_SECRET"
update_env_var "JWT_REFRESH_SECRET" "$JWT_REFRESH_SECRET"
update_env_var "JWT_ACCESS_EXPIRES_IN" "$JWT_ACCESS_EXPIRES_IN"
update_env_var "JWT_REFRESH_EXPIRES_IN" "$JWT_REFRESH_EXPIRES_IN"

# Variables SMTP
update_env_var "SMTP_HOST" "$SMTP_HOST"
update_env_var "SMTP_PORT" "$SMTP_PORT"
update_env_var "SMTP_SECURE" "$SMTP_SECURE"
update_env_var "SMTP_USERNAME" "$SMTP_USERNAME"
update_env_var "SMTP_PASSWORD" "$SMTP_PASSWORD"
update_env_var "SMTP_FROM_EMAIL" "$SMTP_FROM_EMAIL"
update_env_var "SMTP_FROM_NAME" "$SMTP_FROM_NAME"

# Variables S3
update_env_var "S3_ENDPOINT" "$S3_ENDPOINT"
update_env_var "S3_REGION" "$S3_REGION"
update_env_var "S3_ACCESS_KEY_ID" "$S3_ACCESS_KEY_ID"
update_env_var "S3_SECRET_ACCESS_KEY" "$S3_SECRET_ACCESS_KEY"
update_env_var "S3_BUCKET" "$S3_BUCKET"
update_env_var "S3_USE_PATH_STYLE" "$S3_USE_PATH_STYLE"

# Variables Application
update_env_var "NODE_ENV" "production"
update_env_var "APP_URL" "https://staging.openkola.com"
update_env_var "NEXTAUTH_URL" "https://staging.openkola.com"
update_env_var "NEXTAUTH_SECRET" "$NEXTAUTH_SECRET"

# Variables Rate Limiting
update_env_var "RATE_LIMIT_WINDOW_MS" "$RATE_LIMIT_WINDOW_MS"
update_env_var "RATE_LIMIT_MAX_REQUESTS" "$RATE_LIMIT_MAX_REQUESTS"
update_env_var "RATE_LIMIT_OTP_MAX_ATTEMPTS" "$RATE_LIMIT_OTP_MAX_ATTEMPTS"
update_env_var "RATE_LIMIT_LOGIN_MAX_ATTEMPTS" "$RATE_LIMIT_LOGIN_MAX_ATTEMPTS"

echo ""
echo "✅ Mise à jour des variables d'environnement terminée!"
echo ""
echo "🔍 Vérification des variables actuelles..."
aws amplify get-branch \
    --app-id "$APP_ID" \
    --branch-name "$BRANCH_NAME" \
    --query 'branch.environmentVariables' \
    --output json | jq '.'

echo ""
echo "🚀 Pour déclencher un nouveau déploiement :"
echo "   aws amplify start-job --app-id $APP_ID --branch-name $BRANCH_NAME --job-type RELEASE"