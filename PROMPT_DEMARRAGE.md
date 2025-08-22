# 🚀 PROMPT DE DÉMARRAGE - PLATEFORME OPENKOLA

---

## **CONTEXTE & OBJECTIF**

Je veux développer la plateforme OpenKola, une plateforme d'apprentissage culturellement enracinée pour les langues et cultures africaines. L'objectif est de créer un MVP complet aujourd'hui avec une architecture modulaire et scalable.

---

## **STACK TECHNIQUE**

- **Frontend** : Next.js 15 + React + TypeScript + Tailwind CSS + Hero UI
- **Backend** : Next.js API Routes + Prisma + PostgreSQL + Redis
- **Authentification** : JWT personnalisé + OTP par email + bcryptjs
- **Email** : Nodemailer + AWS SES + Templates EJS
- **Storage** : AWS S3 + Uploads presigned
- **Architecture** : Modules-first + Clean Architecture + Hexagonal (Ports/Adapters)

---

## **🎨 DESIGN SYSTEM & STYLE**

### **Inspiration Vercel**

- **Style** : Design professionnel et moderne inspiré de [Vercel](https://vercel.com/home)
- **Palette** : Noir et blanc minimaliste avec des accents subtils
- **Typographie** : Clean et lisible, hiérarchie claire
- **Espacement** : Generous whitespace, layout aéré

### **Composants Hero UI**

- **Bibliothèque** : Hero UI pour tous les composants primitifs
- **Thème** : Adaptation du design system Vercel avec Hero UI
- **Cohérence** : Composants uniformes et accessibles
- **Personnalisation** : Props de style via Tailwind CSS
- **Icons** : @heroicons/react pour une cohérence visuelle parfaite
- **Animations** : framer-motion pour des micro-interactions fluides
- **Thème** : next-themes pour le switch light/dark automatique

### **Principes de Design**

- **Minimalisme** : Focus sur le contenu, pas de distractions
- **Contraste** : Noir/blanc pour une excellente lisibilité
- **Modernité** : Interface épurée et professionnelle
- **Responsive** : Design mobile-first avec Hero UI

---

## **FONCTIONNALITÉS MVP À IMPLÉMENTER**

### 🔐 **Authentification & Compte**

- Système de connexion (email + mot de passe)
- Inscription avec vérification OTP par email
- Vérification OTP pour activation du compte
- Mot de passe oublié (envoi OTP)
- Réinitialisation du mot de passe (OTP + nouveau mot de passe)
- Gestion des rôles (utilisateur, créateur, admin)
- Sessions JWT avec refresh tokens

### 🔍 **Découverte & Catalogue**

- Parcourir les cours (liste paginée)
- Recherche texte + filtres (Type, Langue, Niveau CEFR, Tags, Région)
- Tri (Récents, Mieux notés, Populaires)
- Cartes cours (image, badges, note moyenne, auteur)
- Page détail cours (Markdown, syllabus, preview leçons)

### 📚 **Inscription & Progression**

- Inscription aux cours (idempotent)
- Suivi de progression (% complétion)
- Marquage des leçons comme complétées
- Navigation dans le syllabus

### 📖 **Lecture & Apprentissage**

- Lecteur de leçons (VIDEO/AUDIO/TEXT)
- Ressources attachées téléchargeables
- Navigation entre leçons
- Raccourcis clavier (K/J/L/M)
- Quiz par leçon (QCM, Vrai-Faux, scoring)

### 🎨 **Studio Créateur**

- Création de cours brouillon
- Métadonnées (type, langue, niveau, tags, image)
- Modules et leçons avec ordre
- Preview gating (leçons gratuites)
- Upload de ressources
- Publication/dépublication
- Drag & Drop pour réordonner

### 💬 **Communauté**

- Commentaires par cours (pagination, anti-spam)
- Avis/Reviews (1 par utilisateur×cours, 1-5 étoiles)
- Modération de contenu

### 🏠 **Accueil & Navigation**

- Continue Learning (cours inscrits + progression)
- Explore Courses (sélection récente/populaire)
- Section créateur (si applicable)

---

## **ARCHITECTURE REQUISE**

### 📁 **Structure des dossiers**

```
src/
├── core/           # Services partagés, auth, middleware
├── modules/        # Modules métier
│   ├── auth/      # Authentification
│   ├── courses/   # Gestion des cours
│   ├── learning/  # Apprentissage
│   ├── studio/    # Création de contenu
│   └── community/ # Commentaires, avis
├── shared/        # Composants, utilitaires, types
├── lib/           # Configurations (Prisma, Redis, Email)
└── app/           # Pages Next.js App Router
```

### 🏗️ **Patterns architecturaux**

- **Modules-first** : Chaque module = domaine métier complet
- **Clean Architecture** : Domain → Application → Infrastructure → Presentation
- **Hexagonale** : Ports (interfaces) + Adapters (implémentations)
- **Base Classes** : `BaseEntity`, `BaseRepository`, `BaseService`
- **Decorators** : `@Injectable()`, `@Inject()`, `@RequireRole()`
- **Interceptors** : Logging, Caching, Validation

---

## **CONFIGURATION INITIALE REQUISE**

### 🔧 **Environnement**

```bash
# Base de données
DATABASE_URL="postgresql://..."
REDIS_URL="redis://localhost:6379"

# JWT & Sécurité
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-here"
JWT_ACCESS_EXPIRES_IN="7d"

# Email (AWS SES)
SMTP_HOST="email-smtp.eu-west-1.amazonaws.com"
SMTP_PORT="587"
SMTP_USER="your-ses-user"
SMTP_PASS="your-ses-password"
SMTP_FROM="noreply@openkola.com"

# AWS S3
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_REGION="eu-west-1"
AWS_S3_BUCKET="openkola-uploads"
```

### 📦 **Dépendances à installer**

```bash
npm install prisma @prisma/client
npm install jsonwebtoken bcryptjs
npm install zod react-hook-form @hookform/resolvers
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
npm install nodemailer ejs
npm install redis ioredis
npm install rate-limiter-flexible
npm install pino pino-pretty
npm install class-validator class-transformer
npm install @nestjs/common @nestjs/core
npm install @heroicons/react
npm install framer-motion
npm install next-themes
```

### 🎨 **Configuration Tailwind (Style Vercel)**

```javascript
// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Palette Vercel-inspired
        primary: {
          50: "#fafafa",
          100: "#f5f5f5",
          200: "#e5e5e5",
          300: "#d4d4d4",
          400: "#a3a3a3",
          500: "#737373",
          600: "#525252",
          700: "#404040",
          800: "#262626",
          900: "#171717",
          950: "#0a0a0a",
        },
        accent: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      spacing: {
        18: "4.5rem",
        88: "22rem",
        128: "32rem",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
    },
  },
  plugins: [],
};
```

---

## **DÉMARRAGE IMMÉDIAT**

### 1️⃣ **Setup de base**

- Configuration Prisma + première migration (User, Course, Module, Lesson)
- Configuration Redis pour sessions et rate limiting
- Setup JWT + bcryptjs pour l'authentification
- Configuration Nodemailer + templates EJS
- Configuration Tailwind CSS avec palette Vercel-inspired
- Setup Hero UI + Heroicons + framer-motion + next-themes
- Design system noir/blanc avec composants Hero UI

### 2️⃣ **Module Authentification**

- Service AuthService (register, login, verifyOTP, forgotPassword, resetPassword)
- Middleware d'authentification JWT
- Pages d'authentification (login, register, verify-otp, etc.)
- Gestion des rôles et permissions

### 3️⃣ **Module Catalogue**

- Modèles de données Course/Module/Lesson
- API de recherche et filtrage
- Interface de catalogue responsive
- Système de tags et catégorisation

### 4️⃣ **Module Apprentissage**

- Lecteur de leçons (vidéo/audio/texte)
- Navigation dans le syllabus
- Marquage des leçons complétées
- Système de quiz basique

### 5️⃣ **Module Studio**

- Interface de création de cours
- Gestion des modules et leçons
- Upload de ressources via S3
- Workflow de publication

---

## **PRIORITÉS DE DÉVELOPPEMENT**

1. **Infrastructure** : Prisma, Redis, JWT, Nodemailer
2. **Auth** : Système complet avec OTP
3. **Catalogue** : Recherche, filtres, affichage
4. **Apprentissage** : Lecteur, progression, quiz
5. **Création** : Studio, uploads, publication
6. **Communauté** : Commentaires, avis, modération

---

## **OBJECTIF FINAL**

Créer une plateforme d'apprentissage complète et fonctionnelle en une journée, avec une architecture modulaire qui permet une évolution future facile et une maintenance simplifiée.

---

## **🎯 COMMENCEZ PAR**

Setup Prisma + première migration + service d'authentification de base

## **🚀 APPROCHE**

Développement en parallèle des modules avec une architecture hexagonale pour la réutilisabilité maximale

---

_Ce prompt contient tout ce qu'il faut pour démarrer le développement de la plateforme OpenKola de manière structurée et efficace !_
