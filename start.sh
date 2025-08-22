#!/bin/sh

echo "🚀 Starting OpenKola Platform..."

# Vérifier que les variables d'environnement essentielles sont définies
if [ -z "$DATABASE_URL" ]; then
  echo "❌ ERROR: DATABASE_URL is not set"
  exit 1
fi

if [ -z "$JWT_SECRET" ]; then
  echo "❌ ERROR: JWT_SECRET is not set"
  exit 1
fi

echo "✅ Environment variables validated"

# Exécuter les migrations Prisma
echo "🔄 Running database migrations..."
npx prisma migrate deploy

if [ $? -eq 0 ]; then
  echo "✅ Database migrations completed successfully"
else
  echo "❌ ERROR: Database migrations failed"
  exit 1
fi

# Générer le client Prisma (au cas où)
echo "🔄 Generating Prisma client..."
npx prisma generate

echo "🌟 Starting Next.js application..."

# Démarrer l'application
exec node server.js