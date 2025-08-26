#!/bin/bash

# Script pour supprimer les variables d'environnement au niveau de l'application
# et ne garder que celles au niveau de la branche

APP_ID="d3usl659fjay0m"

echo "🧹 Suppression des variables d'environnement au niveau de l'application..."
echo "📍 Application ID: $APP_ID"
echo ""

# Seule variable à garder au niveau app (optionnel)
MINIMAL_APP_VARS='{"NEXT_TELEMETRY_DISABLED":"1"}'

echo "🔧 Mise à jour des variables au niveau de l'application..."
echo "   Variables à conserver: $MINIMAL_APP_VARS"

aws amplify update-app \
    --app-id "$APP_ID" \
    --environment-variables "$MINIMAL_APP_VARS" \
    --no-cli-pager

echo ""
echo "✅ Variables au niveau de l'application nettoyées"
echo ""
echo "🔍 Vérification..."

# Vérifier les variables restantes au niveau app
echo "Variables au niveau APP:"
aws amplify get-app --app-id "$APP_ID" --query 'app.environmentVariables' --output json | jq 'keys | length' | xargs -I {} echo "  Total: {} variables"

echo ""
echo "Variables au niveau BRANCHE (staging):"
aws amplify get-branch --app-id "$APP_ID" --branch-name staging --query 'branch.environmentVariables' --output json | jq 'keys | length' | xargs -I {} echo "  Total: {} variables"

echo ""
echo "✨ Les doublons ont été supprimés. Les variables sont maintenant uniquement au niveau de la branche."