# 🚀 TODO: Implémentation Plateforme OpenKola

**Statut**: En cours de développement  
**Stack**: Next.js 15 + Hero UI + TypeScript + Tailwind CSS  
**Architecture**: Modules-first + Clean Architecture + Ports/Adapters

---

## 📋 Vue d'ensemble du projet

**OpenKola** est une plateforme culturellement enracinée, axée sur l'enseignement, l'apprentissage et la préservation des langues et cultures africaines. .

## 🎯 Fonctionnalités Utilisateurs & Plateforme

### 🔐 Authentification & Compte (MVP)

- [ ] **Système de connexion** (email + mot de passe)
- [ ] **Inscription avec vérification OTP** (envoi OTP par email)
- [ ] **Vérification OTP** pour activation du compte
- [ ] **Mot de passe oublié** (envoi OTP par email)
- [ ] **Réinitialisation du mot de passe** (OTP + nouveau mot de passe)
- [ ] **Déconnexion, session persistante** via cookies sécurisés
- [ ] **Rate-limit des envois d'e-mails** OTP
- [ ] **Pages d'authentification** : /login, /register, /verify-otp, /forgot-password, /reset-password

#### Profil utilisateur

- [ ] **Voir/éditer son profil** : avatar, nom, bio, langues connues/en apprentissage, centres d'intérêt, localisation
- [ ] **Basculer en "Creator Mode"** (tout utilisateur peut devenir créateur)
- [ ] **Mon profil public** (liste de mes cours publiés) (P2)

### 🔍 Découverte & Catalogue (MVP)

- [ ] **Parcourir les cours** : liste paginée
- [ ] **Recherche texte + filtres** (Type : Langue/Culture/Autre, Langue enseignée, Niveau CEFR, Tags, Région)
- [ ] **Tri** (Récents, Mieux notés, Populaires)
- [ ] **Cartes cours** (image, badges type & accès, note moyenne, auteur)

#### Page Cours

- [ ] **Détails cours** : titre, description (Markdown), auteur(s), tags, syllabus (modules → leçons publiées)
- [ ] **Leçons en "preview"** visibles sans inscription
- [ ] **CTA S'inscrire** (idempotent) ou Continuer si déjà inscrit
- [ ] **Notes & avis** (moyenne + nombre)
- [ ] **Commentaires** (flux)

### 📚 Inscription & Progression (MVP)

- [ ] **Inscription au cours** (relation user×course ; idempotent)
- [ ] **Progression** : marquer une leçon "complète", % de progression cours
- [ ] **Mes cours** : liste des cours inscrits + % + CTA "Continuer"
- [ ] **Se désinscrire d'un cours** (P2)

### 📖 Lecture / Apprentissage (MVP)

- [ ] **Vue Leçon** : VIDEO / AUDIO / TEXT
- [ ] **Ressources attachées** (PDF, image, audio, lien, autre) téléchargeables
- [ ] **Marquer comme complétée** + navigation "leçon précédente / suivante"
- [ ] **Raccourcis clavier** (K/J/L/M pour média)
- [ ] **Sous-titres VTT** (si fournis), transcription

#### Quiz (par leçon)

- [ ] **Questions QCM / Vrai-Faux**
- [ ] **Barème + passScore optionnel** ; calcul du score et statut pass/fail
- [ ] **Si pass, marquer la leçon comme complétée** automatiquement
- [ ] **Historiser dernier score**

### 🎨 Création (Studio) (MVP)

- [ ] **Créer un cours brouillon**
- [ ] **Renseigner métadonnées** : type (Langue/Culture/Autre), langue enseignée, niveau CEFR, région/culture, tags, image, slug, description
- [ ] **Modules** (ordre par index) & **Leçons** (ordre)
- [ ] **Preview gating** (choisir les leçons gratuites / previews)
- [ ] **Ressources** : attacher des fichiers
- [ ] **Publier / Dépublier** avec checklist
- [ ] **Drag & Drop** pour réordonner modules/leçons
- [ ] **Duplication de cours/module/leçon** (P2)
- [ ] **Sauvegarde auto / brouillons multiples** (P2)

### 📤 Uploads (MVP)

- [ ] **Upload direct via S3 presigned PUT** (ou FS en dev)
- [ ] **Validation mimetype/taille** + barre de progression

### 💬 Communauté (MVP)

- [ ] **Commentaires par cours**, pagination, anti-spam via rate-limit
- [ ] **Avis/Reviews** : 1 par utilisateur×cours, éditable ; note 1–5 + commentaire

### 🏠 Accueil / Home (MVP)

- [ ] **Continue Learning** (résumé des cours inscrits avec progression)
- [ ] **Explore Courses** (sélection récente/populaire)
- [ ] **Si l'utilisateur est créateur et a des cours** → section "Mes cours créés"

---

## ⚙️ Fonctionnalités Plateforme / Système

### 🔌 API & Contrats (MVP)

- [ ] **API module-préfixée** : `/api/<module>/...`
- [ ] **Validation Zod en entrée** ; enveloppe d'erreur uniforme `{ error, details? }`
- [ ] **Idempotence** (inscription, progression, review) via contraintes uniques

### 🏗️ Architecture & Performances (MVP)

- [ ] **Modules-first** (UI → Service → Repository → Prisma)
- [ ] **Caching lectures publiques** + `revalidateTag('course:<id>')` après publish/unpublish/edit
- [ ] **Requêtes personnalisées** `no-store`

### 🔒 AuthN/AuthZ (MVP)

- [ ] **Système JWT personnalisé** avec OTP par email
- [ ] **Rôles / droits côté service** : propriétaire/creator/admin
- [ ] **Tokens sécurisés** (JWT + refresh tokens, rotation automatique)
- [ ] **Gestion des sessions** via Redis pour la révocabilité

### 🎨 Marque & Thème (MVP)

- [ ] **openkola.config.ts** : source unique (nom, logos, liens, couleurs light/dark, tokens, toggles, i18n)
- [ ] **Injection CSS variables** (root/.dark) + Tailwind mappé à `var(--*)`
- [ ] **Mode noir** : light ≈ blackish, dark = true black

### 🌐 i18n & A11y (MVP)

- [ ] **Internationalisation EN/FR** (UI & formats)
- [ ] **Accessibilité AA** : focus visible, navigation clavier, ARIA ; sous-titres/transcripts

### 🛡️ Modération & Admin (MVP)

- [ ] **Masquer des commentaires**
- [ ] **Dépublier un cours**
- [ ] **Tags (CRUD basique)**
- [ ] **Gestion utilisateurs** (ban limité, rôle) (P2)

### 🚨 Sécurité & Anti-abus (MVP)

- [ ] **Rate-limits** : auth e-mail, commentaires, actions sensibles
- [ ] **Sanitization Markdown** / contenu texte
- [ ] **CSP stricte** (S3/minio, images) (P2)

### 📊 Observabilité & Opérations (MVP)

- [ ] **Logs structurés** (requête/erreur), redaction PII
- [ ] **CloudWatch (App Runner)**, métriques de base (P2)

### 🚀 Déploiement & Infra (MVP)

- [ ] **AWS App Runner** (app Next.js), **RDS Postgres**, **S3** (uploads), **SES SMTP** (e-mail)
- [ ] **Environnements** : develop, staging (bêta), prod
- [ ] **CI/CD minimal** : PR→develop (lint/build), push→staging (deploy), tag vX.Y.Z sur main (release)

### 📖 Open-source (projet) (MVP)

- [ ] **README, Quickstart, .docs/** (spécs), **PULL_REQUEST_TEMPLATE**, conventions de commit (Conventional Commits)
- [ ] **Licence OSS, Code of Conduct, Issue templates** (P2)

---

## 🛠️ Stack technique à implémenter

### Backend & Base de données

```bash
# Dépendances à ajouter
npm install prisma @prisma/client
npm install jsonwebtoken bcryptjs
npm install zod react-hook-form @hookform/resolvers
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
npm install nodemailer ejs
npm install redis ioredis
npm install rate-limiter-flexible
npm install pino pino-pretty
npm install class-validator class-transformer
npm install @nestjs/common @nestjs/core # Pour l'architecture modulaire
```

### Frontend & UI

```bash
# Dépendances déjà installées ✅
# @heroui/* - Composants UI
# framer-motion - Animations
# next-themes - Gestion des thèmes
# intl-messageformat - Internationalisation
```

### Configuration Tailwind

```javascript
// tailwind.config.js - À mettre à jour
module.exports = {
  theme: {
    extend: {
      colors: {
        // Design system noir/blanc
        bg: "var(--bg)",
        fg: "var(--fg)",
        muted: "var(--muted)",
        primary: "var(--primary)",
        accent: "var(--accent)",
        border: "var(--border)",
        ring: "var(--ring)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui"],
      },
    },
  },
};
```

---

## 🏗️ Architecture Modulaire & Scalable

### Structure des dossiers optimisée

```
src/
├── core/                    # Infrastructure partagée
│   ├── config/             # Configuration centralisée
│   ├── decorators/         # Décorateurs pour injection de dépendances
│   ├── interceptors/       # Intercepteurs pour logging, caching, validation
│   ├── guards/             # Guards pour autorisation et validation
│   ├── pipes/              # Pipes pour transformation et validation
│   └── exceptions/         # Gestion centralisée des erreurs
├── modules/                 # Modules métier (Domain-Driven Design)
│   ├── auth/               # Module d'authentification
│   │   ├── domain/         # Entités, value objects, domain services
│   │   ├── infrastructure/ # Implémentations concrètes (DB, email, etc.)
│   │   ├── application/    # Cas d'usage et services applicatifs
│   │   └── presentation/   # Contrôleurs, DTOs, validation
│   ├── catalog/            # Module catalogue
│   ├── courses/            # Module cours
│   ├── enrollments/        # Module inscriptions
│   ├── learn/              # Module apprentissage
│   ├── studio/             # Module création
│   ├── community/          # Module communauté
│   └── admin/              # Module administration
├── shared/                  # Ressources partagées
│   ├── ui/                 # Composants UI primitifs
│   ├── lib/                # Utilitaires et helpers
│   ├── hooks/              # Hooks React réutilisables
│   └── types/              # Types et interfaces partagés
└── app/                     # Routes Next.js organisées par module
    ├── (auth)/             # Routes d'authentification
    ├── (catalog)/          # Routes du catalogue
    ├── (learn)/            # Routes d'apprentissage
    ├── (studio)/           # Routes du studio
    └── (admin)/            # Routes d'administration
```

### Architecture Hexagonale (Ports & Adapters)

```
Module Auth
├── Domain (Business Logic)
│   ├── Entities: User, Session, Role
│   ├── Value Objects: Email, Password, Token
│   └── Domain Services: AuthenticationService
├── Application (Use Cases)
│   ├── Commands: LoginCommand, RegisterCommand
│   ├── Queries: GetUserQuery, ValidateTokenQuery
│   └── Application Services: AuthApplicationService
├── Infrastructure (Adapters)
│   ├── Database: PrismaUserRepository
│   ├── Email: NodemailerEmailService
│   ├── Cache: RedisTokenStore
│   └── Security: JwtTokenService
└── Presentation (Ports)
    ├── Controllers: AuthController
    ├── DTOs: LoginDto, RegisterDto
    └── Middleware: AuthMiddleware
```

### 🚀 Patterns pour la Scalabilité & Réutilisabilité

#### 1. **Base Classes & Mixins**

```typescript
// src/core/base/BaseEntity.ts
export abstract class BaseEntity {
  constructor(
    public readonly id: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  abstract validate(): boolean;
}

// src/core/base/BaseRepository.ts
export abstract class BaseRepository<T extends BaseEntity> {
  abstract findById(id: string): Promise<T | null>;
  abstract save(entity: T): Promise<T>;
  abstract delete(id: string): Promise<void>;

  // Méthodes communes implémentées
  async exists(id: string): Promise<boolean> {
    return (await this.findById(id)) !== null;
  }
}
```

#### 2. **Decorators pour l'Injection de Dépendances**

```typescript
// src/core/decorators/Injectable.ts
export function Injectable() {
  return function (target: any) {
    Reflect.defineMetadata("injectable", true, target);
  };
}

// src/core/decorators/Inject.ts
export function Inject(token: string) {
  return function (
    target: any,
    propertyKey: string | symbol,
    parameterIndex: number
  ) {
    Reflect.defineMetadata("inject", token, target, propertyKey);
  };
}
```

#### 3. **Intercepteurs pour Cross-Cutting Concerns**

```typescript
// src/core/interceptors/LoggingInterceptor.ts
export class LoggingInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();
    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - start;
        console.log(`Request completed in ${duration}ms`);
      })
    );
  }
}

// src/core/interceptors/CachingInterceptor.ts
export class CachingInterceptor {
  constructor(private cacheService: CacheService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const cacheKey = this.generateCacheKey(request);

    const cached = this.cacheService.get(cacheKey);
    if (cached) return of(cached);

    return next
      .handle()
      .pipe(tap((response) => this.cacheService.set(cacheKey, response)));
  }
}
```

#### 4. **Guards pour l'Autorisation**

```typescript
// src/core/guards/AuthGuard.ts
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    return this.authService.validateToken(token);
  }
}

// src/core/guards/RoleGuard.ts
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>(
      "roles",
      context.getHandler()
    );
    if (!requiredRoles) return true;

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.roles.includes(role));
  }
}
```

#### 5. **Pipes pour la Validation & Transformation**

```typescript
// src/core/pipes/ValidationPipe.ts
export class ValidationPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    const schema = metadata.metatype;
    if (schema && typeof schema === "function") {
      const result = schema.safeParse(value);
      if (!result.success) {
        throw new ValidationException(result.error);
      }
      return result.data;
    }
    return value;
  }
}

// src/core/pipes/TransformPipe.ts
export class TransformPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    // Transformation automatique des données
    return this.transformValue(value);
  }
}
```

#### 6. **Event Bus pour la Communication Inter-Modules**

```typescript
// src/core/events/EventBus.ts
export class EventBus {
  private handlers = new Map<string, Function[]>();

  subscribe(event: string, handler: Function) {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, []);
    }
    this.handlers.get(event)!.push(handler);
  }

  publish(event: string, data: any) {
    const handlers = this.handlers.get(event) || [];
    handlers.forEach((handler) => handler(data));
  }
}

// Utilisation
@Injectable()
export class CourseService {
  constructor(private eventBus: EventBus) {}

  async publishCourse(course: Course) {
    // ... logique métier
    this.eventBus.publish("course.published", { courseId: course.id });
  }
}
```

---

## 🔐 Authentification & Sécurité

### Système d'authentification personnalisé avec OTP

```typescript
// src/core/auth/auth-service.ts
import { prisma } from "@/src/lib/prisma";
import { hash, compare } from "bcryptjs";
import { sign, verify } from "jsonwebtoken";
import { sendOTPEmail } from "@/src/lib/email";

export class AuthService {
  // Inscription avec envoi OTP
  async register(email: string, password: string, name: string) {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error("User already exists");
    }

    const hashedPassword = await hash(password, 12);
    const otp = this.generateOTP();

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        isVerified: false,
        otp: otp,
        otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });

    // Envoyer OTP par email
    await sendOTPEmail(email, otp);

    return { message: "OTP sent to your email" };
  }

  // Vérification OTP
  async verifyOTP(email: string, otp: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.otp !== otp || user.otpExpiresAt < new Date()) {
      throw new Error("Invalid or expired OTP");
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true, otp: null, otpExpiresAt: null },
    });

    return { message: "Account verified successfully" };
  }

  // Connexion
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isVerified) {
      throw new Error("Invalid credentials or unverified account");
    }

    const isValidPassword = await compare(password, user.password);
    if (!isValidPassword) {
      throw new Error("Invalid credentials");
    }

    const token = sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  // Mot de passe oublié
  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { message: "If user exists, OTP will be sent" };
    }

    const otp = this.generateOTP();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        otp: otp,
        otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    await sendOTPEmail(email, otp);
    return { message: "OTP sent to your email" };
  }

  // Réinitialisation du mot de passe
  async resetPassword(email: string, otp: string, newPassword: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.otp !== otp || user.otpExpiresAt < new Date()) {
      throw new Error("Invalid or expired OTP");
    }

    const hashedPassword = await hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        otp: null,
        otpExpiresAt: null,
      },
    });

    return { message: "Password reset successfully" };
  }

  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
```

### Gestion des rôles et permissions

```typescript
// src/core/auth/guards/RoleGuard.ts
export class RoleGuard {
  static requireRole(role: UserRole) {
    return function (
      target: any,
      propertyKey: string,
      descriptor: PropertyDescriptor
    ) {
      const originalMethod = descriptor.value;

      descriptor.value = async function (...args: any[]) {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== role) {
          throw new ForbiddenException("Insufficient permissions");
        }
        return originalMethod.apply(this, args);
      };

      return descriptor;
    };
  }
}
```

### Middleware de sécurité

```typescript
// src/middleware.ts
export function middleware(request: NextRequest) {
  // Headers de sécurité
  // Rate limiting
  // Validation des sessions
}
```

---

## 📊 Base de données

### Schéma Prisma

```prisma
// prisma/schema.prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  profile   UserProfile?
  enrollments Enrollment[]
  // ... autres relations
}

model Course {
  id        String   @id @default(cuid())
  slug      String   @unique
  title     String
  kind      CourseKind
  access    CourseAccess @default(ENROLLED)
  // ... autres champs
}

// ... autres modèles
```

---

## 🌐 Internationalisation

### Configuration i18n

```typescript
// src/core/i18n/index.ts
export const i18n = {
  defaultLocale: "en",
  locales: ["en", "fr"],
  // Dictionnaires par module
};
```

### Utilisation dans les composants

```typescript
// src/modules/catalog/ui/CourseCard.tsx
import { useTranslation } from '@/src/hooks/useTranslation';

export function CourseCard({ course }: CourseCardProps) {
  const { t } = useTranslation('catalog');

  return (
    <div>
      <h3>{course.title}</h3>
      <p>{t('course.level', { level: course.level })}</p>
    </div>
  );
}
```

---

## 🧪 Tests & Qualité

### Configuration des tests

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom
npm install -D @playwright/test
npm install -D msw # Mock Service Worker
```

### Structure des tests

```
tests/
├── unit/           # Tests unitaires
├── integration/    # Tests d'intégration
├── e2e/           # Tests end-to-end
└── fixtures/      # Données de test
```

---

## 🚀 Déploiement & CI/CD

### Scripts package.json

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate deploy",
    "db:studio": "prisma studio",
    "test": "vitest",
    "test:e2e": "playwright test",
    "lint": "eslint . --fix",
    "type-check": "tsc --noEmit"
  }
}
```

### Variables d'environnement

```bash
# .env.local
# Base de données
DATABASE_URL="postgresql://..."
REDIS_URL="redis://localhost:6379"

# JWT & Sécurité
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-here"
JWT_ACCESS_EXPIRES_IN="7d"

# Email (Nodemailer)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="noreply@openkola.org"

# AWS S3
S3_BUCKET="..."
S3_REGION="..."
S3_ACCESS_KEY_ID="..."
S3_SECRET_ACCESS_KEY="..."

# Application
APP_URL="http://localhost:3000"
NODE_ENV="development"
```

---

## 📱 Pages principales à implémenter

### Routes publiques

- [ ] `/` - Page d'accueil avec hero et cours populaires
- [ ] `/courses` - Catalogue des cours avec filtres
- [ ] `/courses/[slug]` - Détail d'un cours
- [ ] `/about` - À propos de la plateforme
- [ ] `/pricing` - Tarifs (si applicable)

### Routes authentifiées

- [ ] `/learn/[courseSlug]/[lessonId]` - Lecteur de leçon
- [ ] `/me/courses` - Mes cours inscrits
- [ ] `/me/profile` - Mon profil utilisateur
- [ ] `/studio` - Studio de création (créateurs)

### Routes d'administration

- [ ] `/admin` - Dashboard administrateur
- [ ] `/admin/users` - Gestion des utilisateurs
- [ ] `/admin/courses` - Modération des cours

---

## 🔄 Workflows utilisateur

### Parcours Apprenant

1. **Découverte** → Page d'accueil, catalogue
2. **Prévisualisation** → Détail du cours, leçons d'essai
3. **Inscription** → Processus d'inscription
4. **Apprentissage** → Lecteur de leçons, suivi des progrès

### Parcours Créateur

1. **Activation** → Toggle Creator Mode
2. **Création** → Studio de création de cours
3. **Publication** → Workflow de validation et publication

---

## 📈 Métriques de succès

### Performance

- [ ] TTFB < 300ms pour les pages publiques
- [ ] LCP < 2.5s
- [ ] FID < 100ms

### Fonctionnalité

- [ ] Taux de succès d'inscription > 98%
- [ ] Précision du suivi des progrès = 100%
- [ ] Conformité WCAG AA

---

## 🚨 Points d'attention

### Sécurité

- [ ] Validation Zod sur toutes les entrées
- [ ] Protection CSRF
- [ ] Rate limiting sur les endpoints sensibles
- [ ] Sanitisation des contenus utilisateur

### Accessibilité

- [ ] Navigation au clavier complète
- [ ] Support des lecteurs d'écran
- [ ] Contrastes suffisants (noir/blanc)
- [ ] Sous-titres pour le contenu audio/vidéo

### Performance

- [ ] Lazy loading des composants
- [ ] Optimisation des images
- [ ] Mise en cache intelligente
- [ ] Code splitting par module

---

## 📚 Ressources & Documentation

### Documentation technique

- [ ] **Architecture**: `.docs/Architecture & Code Style — OpenKola (Declarative).md`
- [ ] **UI/UX**: `.docs/UX & UI Spec — OpenKola (MVP).md`
- [ ] **API**: `.docs/API_DOCUMENTATION.md`
- [ ] **Migration UI**: `.docs/UI_LIBRARY_MIGRATION.md`

### Liens externes

- [ ] **Hero UI**: https://heroui.com
- [ ] **Next.js**: https://nextjs.org/docs
- [ ] **Prisma**: https://www.prisma.io/docs
- [ ] **JWT**: https://jwt.io/
- [ ] **Redis**: https://redis.io/documentation
- [ ] **bcryptjs**: https://github.com/dcodeIO/bcrypt.js/
- [ ] **Nodemailer**: https://nodemailer.com/
- [ ] **AWS SES**: https://aws.amazon.com/ses/

---

## ✅ Checklist de validation

### Premier commit

- [ ] Configuration Prisma + première migration
- [ ] Authentification personnalisée avec JWT fonctionnelle
- [ ] Design system noir/blanc appliqué
- [ ] Structure des dossiers modules-first
- [ ] Tests unitaires de base

### Première démo

- [ ] Catalogue de cours fonctionnel
- [ ] Inscription à un cours
- [ ] Lecteur de leçon basique
- [ ] Interface de création de cours
- [ ] Tests d'intégration

### MVP

- [ ] Tous les modules core implémentés
- [ ] Tests E2E complets
- [ ] Documentation utilisateur
- [ ] Déploiement en staging
- [ ] Tests de charge basiques

---

## 🎯 Prochaines étapes

1. **Setup Prisma** + première migration
2. **Authentification personnalisée** avec JWT
3. **Module catalogue** de base
4. **Première leçon** jouable

---

---

## 🔐 Patterns d'Authentification OTP

### 1. **Service d'envoi d'emails OTP**

```typescript
// src/lib/email.ts
import nodemailer from "nodemailer";
import { renderFile } from "ejs";

export async function sendOTPEmail(email: string, otp: string) {
  const transporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT!),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const html = await renderFile("src/templates/otp-email.ejs", {
    otp,
    platform: "OpenKola",
    expiryMinutes: 10,
  });

  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Votre code de vérification OpenKola",
    html,
  };

  await transporter.sendMail(mailOptions);
}
```

### 2. **Gestion des sessions JWT et rôles**

```typescript
// src/core/auth/session.ts
export interface UserSession {
  id: string;
  email: string;
  role: UserRole;
  isCreator: boolean;
  name?: string;
  image?: string;
}

// src/core/auth/middleware.ts
export function withAuth(handler: NextApiHandler) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const decoded = verify(token, process.env.JWT_SECRET!) as any;
      req.user = decoded;
      return handler(req, res);
    } catch (error) {
      return res.status(401).json({ error: "Invalid token" });
    }
  };
}
```

### 3. **Rate Limiting & Sécurité OTP**

```typescript
// src/core/guards/RateLimitGuard.ts
export class RateLimitGuard {
  static create(limit: number, windowMs: number) {
    return rateLimit({
      windowMs,
      max: limit,
      message: "Too many requests from this IP",
      standardHeaders: true,
      legacyHeaders: false,
    });
  }
}

// src/core/auth/security.ts
export class AuthSecurityService {
  constructor(private redisService: RedisService) {}

  async trackOTPAttempt(email: string): Promise<boolean> {
    const key = `otp_attempts:${email}`;
    const attempts = await this.redisService.incr(key);

    if (attempts === 1) {
      await this.redisService.expire(key, 60 * 60); // 1 heure
    }

    return attempts <= 3; // Max 3 tentatives OTP par heure
  }

  async trackLoginAttempt(email: string): Promise<boolean> {
    const key = `login_attempts:${email}`;
    const attempts = await this.redisService.incr(key);

    if (attempts === 1) {
      await this.redisService.expire(key, 15 * 60); // 15 minutes
    }

    if (attempts >= 5) {
      // Verrouiller le compte temporairement
      await this.lockAccount(email, 30 * 60); // 30 minutes
      return false;
    }

    return true;
  }

  private async lockAccount(email: string, duration: number): Promise<void> {
    const lockKey = `account_locked:${email}`;
    await this.redisService.set(lockKey, true, duration);
  }
}
```

---

## 🚀 Développement Immédiat

**Objectif**: Développer toute la plateforme OpenKola aujourd'hui avec l'architecture modulaire et scalable définie.

**Approche**:

- Développement en parallèle des modules
- Architecture hexagonale pour la réutilisabilité
- Patterns de scalabilité dès le début
- Tests intégrés dans le développement

**Priorités de développement**:

1. **Infrastructure & Auth** : JWT + OTP + SES SMTP, Prisma + PostgreSQL, S3
2. **Modules Core** : Catalogue, cours, inscriptions, progression
3. **Expérience Apprenant** : Lecteur de leçons, quiz, navigation
4. **Studio Créateur** : Création de cours, uploads, publication
5. **Communauté & Admin** : Commentaires, avis, modération
6. **Plateforme** : API, sécurité, i18n, déploiement AWS

---

_Ce TODO sera mis à jour au fur et à mesure de l'avancement du projet._
