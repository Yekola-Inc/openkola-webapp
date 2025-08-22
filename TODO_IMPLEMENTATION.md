# 🚀 TODO: Implémentation Plateforme OpenKola

**Statut**: En cours de développement  
**Stack**: Next.js 15 + Hero UI + TypeScript + Tailwind CSS + PostgreSQL  
**Architecture**: Modules-first + Clean Architecture + Ports/Adapters  
**Design**: Style Vercel (noir/blanc minimaliste)  
**Infrastructure**: Docker Compose + PostgreSQL + Redis + MinIO + Mailhog

---

## 📋 Vue d'ensemble du projet

**OpenKola** est une plateforme culturellement enracinée pour l'enseignement et l'apprentissage des langues et cultures africaines. Inspirée du design minimaliste de Vercel, elle offre une expérience moderne et professionnelle.

---

## 🐳 Infrastructure Docker

### ✅ Configuration Docker Compose (COMPLÉTÉ)
- [x] **PostgreSQL 16** - Base de données principale
- [x] **Redis 7** - Cache et sessions
- [x] **MinIO** - Stockage S3-compatible pour développement
- [x] **Mailhog** - Test d'emails en développement
- [x] **Adminer** - Interface web pour PostgreSQL
- [x] **Redis Commander** - Interface web pour Redis

### 🚀 Commandes Docker
```bash
# Démarrer tous les services
docker-compose up -d

# Démarrer uniquement PostgreSQL et Redis (développement rapide)
docker-compose -f docker-compose.dev.yml up -d

# Voir les logs
docker-compose logs -f [service_name]

# Arrêter tous les services
docker-compose down

# Arrêter et supprimer les volumes
docker-compose down -v
```

### 📍 URLs des services
- **Application**: http://localhost:3000
- **Adminer** (DB UI): http://localhost:8080
- **Redis Commander**: http://localhost:8081
- **MinIO Console**: http://localhost:9001
- **Mailhog**: http://localhost:8025

---

## 🏗️ Infrastructure & Configuration

### ✅ Base de Données & ORM (COMPLÉTÉ)
- [x] Prisma configuré avec PostgreSQL
- [x] Schéma de données complet (User, Course, Module, Lesson, Resource, Quiz, etc.)
- [x] Script d'initialisation SQL avec indexes et fonctions
- [x] Client Prisma configuré avec logging en développement
- [x] Types TypeScript générés automatiquement
- [x] Support de la recherche full-text PostgreSQL

### ✅ Configuration & Environnement (COMPLÉTÉ)
- [x] Variables d'environnement configurées (JWT, SMTP, AWS, etc.)
- [x] Fichier .env.example complet
- [x] Configuration Tailwind avec Hero UI
- [x] Système i18n non-URL avec contexte React
- [ ] Design system noir/blanc inspiré de Vercel - **À AMÉLIORER**

---

## 🔐 Module Authentification (MVP)

### Backend & Services
- [x] **AuthService complet** avec toutes les méthodes
- [x] **Routes API** `/api/auth/register` et `/api/auth/login`
- [x] **Gestion JWT** + OTP + bcrypt + cookies sécurisés
- [x] **Validation Zod** pour toutes les entrées
- [ ] **Rate limiting** pour les OTP - À implémenter
- [ ] **Gestion des sessions** Redis - À implémenter
- [ ] **Email service** avec Nodemailer + templates EJS - À configurer

### Frontend & UI
- [ ] **Page de connexion** `/auth/login` avec design Vercel
- [ ] **Page d'inscription** `/auth/register` avec validation en temps réel
- [ ] **Page de vérification OTP** `/auth/verify-otp`
- [ ] **Page mot de passe oublié** `/auth/forgot-password`
- [ ] **Page réinitialisation** `/auth/reset-password`
- [ ] **Composant AuthGuard** pour protéger les routes

---

## 🔍 Module Catalogue (MVP)

### Backend & Services
- [x] **CatalogService** avec recherche et filtres
- [x] **Route API** `/api/catalog/search` avec pagination
- [x] **Route API** `/api/catalog/popular` pour cours populaires
- [x] **Tri et filtrage** (type, langue, niveau, tags, région)

### Frontend & UI
- [ ] **Page catalogue** `/courses` avec grille responsive
- [ ] **Composant CourseCard** style Vercel
- [ ] **Barre de recherche** avec suggestions
- [ ] **Filtres latéraux** (Type, Langue, Niveau, Tags)
- [ ] **Pagination** avec Hero UI
- [ ] **Skeleton loading** pour l'expérience utilisateur

---

## 📚 Module Inscription & Progression (MVP)

### Backend & Services
- [ ] **EnrollmentService** pour gérer les inscriptions
- [ ] **ProgressService** pour suivre la progression
- [ ] **Route API** `/api/enrollments/enroll`
- [ ] **Route API** `/api/progress/update`
- [ ] **Route API** `/api/user/courses` pour mes cours

### Frontend & UI
- [ ] **Page mes cours** `/my-courses` avec progression
- [ ] **Composant ProgressBar** animé
- [ ] **Bouton CTA** "S'inscrire" / "Continuer"
- [ ] **Dashboard apprenant** avec statistiques

---

## 📖 Module Apprentissage (MVP)

### Backend & Services
- [ ] **LearningService** pour gérer les leçons
- [ ] **QuizService** pour les évaluations
- [ ] **Route API** `/api/lessons/:id`
- [ ] **Route API** `/api/quiz/submit`

### Frontend & UI
- [ ] **Lecteur de leçons** `/learn/[courseSlug]/[lessonId]`
- [ ] **Player vidéo/audio** avec contrôles personnalisés
- [ ] **Lecteur Markdown** pour contenu texte
- [ ] **Navigation syllabus** latérale
- [ ] **Interface quiz** interactive
- [ ] **Raccourcis clavier** (K/J/L/M)

---

## 🎨 Module Studio Créateur (MVP)

### Backend & Services
- [ ] **StudioService** pour la création de cours
- [ ] **UploadService** avec MinIO/S3 presigned URLs
- [ ] **Route API** `/api/studio/courses`
- [ ] **Route API** `/api/studio/upload`
- [ ] **Route API** `/api/studio/publish`

### Frontend & UI
- [ ] **Dashboard studio** `/studio`
- [ ] **Éditeur de cours** `/studio/courses/[id]/edit`
- [ ] **Gestionnaire de modules** avec drag & drop
- [ ] **Éditeur de leçons** avec preview
- [ ] **Upload de ressources** avec barre de progression
- [ ] **Workflow de publication** avec checklist

---

## 💬 Module Communauté (MVP)

### Backend & Services
- [ ] **CommentService** pour les commentaires
- [ ] **ReviewService** pour les avis
- [ ] **Route API** `/api/comments`
- [ ] **Route API** `/api/reviews`
- [ ] **Modération** et anti-spam

### Frontend & UI
- [ ] **Section commentaires** sur page cours
- [ ] **Composant Review** avec étoiles
- [ ] **Formulaire de commentaire** avec Markdown
- [ ] **Pagination** des commentaires
- [ ] **Signalement** de contenu inapproprié

---

## 🏠 Pages principales (MVP)

### Page d'accueil
- [ ] **Hero section** style Vercel
- [ ] **Continue Learning** pour utilisateurs connectés
- [ ] **Explore Courses** avec sélection populaire
- [ ] **Témoignages** et statistiques
- [ ] **CTA inscription** flottant

### Page cours
- [ ] **En-tête** avec image, titre, auteur
- [ ] **Onglets** Description, Syllabus, Avis
- [ ] **Syllabus interactif** avec preview
- [ ] **Section avis** avec moyenne
- [ ] **CTA sticky** "S'inscrire au cours"

### Navigation & Layout
- [ ] **Navbar** responsive avec menu utilisateur
- [ ] **Footer** avec liens et réseaux sociaux
- [ ] **Breadcrumbs** pour la navigation
- [ ] **Mode sombre** avec next-themes

---

## 🎨 Design System Vercel-inspired

### Composants UI
- [ ] **Buttons** : Primary, Secondary, Ghost, Outline
- [ ] **Cards** : Course, Lesson, Review, Stats
- [ ] **Forms** : Input, Textarea, Select, Checkbox
- [ ] **Feedback** : Toast, Alert, Modal, Skeleton
- [ ] **Navigation** : Tabs, Breadcrumb, Pagination
- [ ] **Data** : Table, List, Grid, Timeline

### Tokens de design
```css
/* Couleurs */
--primary: #000000;
--secondary: #666666;
--accent: #0070f3;
--background: #ffffff;
--surface: #fafafa;
--border: #eaeaea;

/* Espacements */
--space-xs: 0.5rem;
--space-sm: 1rem;
--space-md: 1.5rem;
--space-lg: 2rem;
--space-xl: 3rem;

/* Typographie */
--font-sans: Inter, system-ui;
--font-mono: JetBrains Mono;
```

---

## 🚀 Configuration de développement

### Étape 1: Copier le fichier d'environnement
```bash
cp .env.example .env
```

### Étape 2: Démarrer les services Docker
```bash
# Pour tous les services (développement complet)
docker-compose up -d

# OU pour PostgreSQL et Redis uniquement (développement rapide)
docker-compose -f docker-compose.dev.yml up -d
```

### Étape 3: Initialiser la base de données
```bash
# Générer le client Prisma
npx prisma generate

# Exécuter les migrations
npx prisma migrate dev --name init

# (Optionnel) Seed la base de données
npm run db:seed
```

### Étape 4: Démarrer l'application
```bash
npm run dev
```

---

## 🧪 Tests & Qualité

### Tests unitaires
- [ ] Services d'authentification
- [ ] Services de catalogue
- [ ] Utilitaires et helpers
- [ ] Composants React isolés

### Tests d'intégration
- [ ] Routes API
- [ ] Workflows utilisateur
- [ ] Gestion des erreurs

### Tests E2E
- [ ] Parcours inscription/connexion
- [ ] Parcours inscription cours
- [ ] Parcours création cours
- [ ] Parcours apprentissage

---

## 📊 État actuel du développement

### ✅ COMPLÉTÉ (22 Décembre 2024)
1. **Infrastructure Docker**
   - Docker Compose avec tous les services
   - PostgreSQL 16 + Redis 7
   - MinIO (S3) + Mailhog (Email)
   - Scripts d'initialisation SQL

2. **Configuration de base**
   - Prisma avec PostgreSQL
   - Variables d'environnement
   - Structure modulaire

3. **Backend authentification**
   - AuthService complet
   - Routes API login/register
   - JWT + OTP + cookies

4. **Backend catalogue**
   - CatalogService avec recherche
   - Routes API catalog
   - Pagination et filtres

### 🔄 EN COURS
- Design system Vercel-inspired
- Pages d'authentification UI
- Page catalogue avec filtres
- Configuration email service

### 📋 PROCHAINES ÉTAPES PRIORITAIRES
1. **UI Authentification** avec design Vercel
2. **Page catalogue** responsive
3. **Système d'inscription** aux cours
4. **Lecteur de leçons** basique
5. **Studio créateur** MVP

---

## 🎯 Objectifs de la journée

### Matin (4h)
- [ ] Finaliser design system Vercel
- [ ] Créer pages auth (login, register, verify)
- [ ] Implémenter page catalogue avec filtres
- [ ] Configurer service email avec Mailhog

### Après-midi (4h)
- [ ] Créer système d'inscription cours
- [ ] Développer lecteur de leçons basique
- [ ] Implémenter progression utilisateur
- [ ] Créer dashboard apprenant

### Soir (2h)
- [ ] Studio créateur MVP
- [ ] Upload de ressources avec MinIO
- [ ] Tests et debugging
- [ ] Documentation

---

## 📝 Notes de développement

### Conventions de code
- Utiliser les composants Hero UI exclusivement
- Suivre le style Vercel pour les couleurs
- Animations avec framer-motion
- Validation avec Zod + react-hook-form
- Gestion d'état avec Context API

### Performance
- Lazy loading des composants lourds
- Optimisation des images avec next/image
- Mise en cache avec React Query
- SSR pour les pages publiques
- ISR pour le catalogue

### Sécurité
- Validation côté serveur obligatoire
- Sanitisation des entrées utilisateur
- Rate limiting sur toutes les API
- CORS configuré correctement
- CSP headers stricts

---

## 🔧 Dépannage

### Problème de connexion à PostgreSQL
```bash
# Vérifier que le conteneur est en cours d'exécution
docker ps

# Vérifier les logs
docker-compose logs postgres

# Tester la connexion
docker exec -it openkola-postgres psql -U openkola -d openkola_dev
```

### Problème avec Prisma
```bash
# Réinitialiser Prisma
npx prisma migrate reset

# Régénérer le client
npx prisma generate

# Vérifier le schéma
npx prisma validate
```

### Problème avec Redis
```bash
# Tester la connexion
docker exec -it openkola-redis redis-cli ping

# Avec mot de passe (si configuré)
docker exec -it openkola-redis redis-cli -a openkola_redis_password ping
```

---

_Ce TODO sera mis à jour en temps réel pendant le développement._