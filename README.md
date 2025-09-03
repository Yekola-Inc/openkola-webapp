# 📚 OpenKola Platform

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748)](https://www.prisma.io/)
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com/Yekola-Inc/openkola-platform)

> A culturally rooted learning platform for African languages and cultures

## 🌍 Vision & Mission

OpenKola is dedicated to preserving and promoting African languages and cultures through innovative digital learning experiences. Our platform bridges traditional knowledge with modern technology, creating an immersive educational environment that celebrates Africa's rich linguistic diversity.

### Our Mission

- **Preserve** African languages and cultural heritage
- **Connect** learners with authentic cultural experiences
- **Empower** local educators and content creators
- **Build** a global community passionate about African cultures

## ✨ Features

### 🎓 **Learning Experience**

- **Multi-language Support**: Native content in French, English, Spanish, and Portuguese
- **Interactive Courses**: Video, audio, and multimedia lessons
- **Personalized Learning**: AI-powered recommendations and adaptive paths
- **Cultural Context**: Authentic materials rooted in African traditions
- **Progress Tracking**: Comprehensive analytics and achievement system

### 👨‍🏫 **Content Creation**

- **Studio Platform**: Professional course creation tools
- **Rich Media Support**: Video, audio, images, and interactive content
- **Collaborative Tools**: Multi-author course development
- **Publishing Workflow**: Draft, review, and publish pipeline

### 🏆 **Gamification & Certification**

- **Achievement System**: Badges, streaks, and milestones
- **Digital Certificates**: Verifiable completion credentials

### 🤖 **AI Integration**

- **Course Discovery**: Intelligent course recommendations
- **Learning Assistant**: 24/7 AI-powered help and guidance
- **Content Analysis**: Automated difficulty assessment
- **Personalization**: Adaptive learning paths based on performance

## 🛠️ Tech Stack

### **Frontend**

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **UI Library**: HeroUI v2
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **State Management**: React Context + Custom Hooks

### **Backend & Database**

- **API**: Next.js API Routes
- **ORM**: Prisma
- **Database**: PostgreSQL (AWS RDS)
- **Authentication**: Custom JWT implementation
- **File Storage**: AWS S3 + CloudFront CDN

### **Infrastructure & Services**

- **Hosting**: AWS Amplify
- **Email**: AWS SES
- **Media Processing**: AWS MediaConvert
- **Monitoring**: AWS CloudWatch
- **CDN**: AWS CloudFront

### **Internationalization**

- **i18n Framework**: next-intl
- **Supported Languages**: EN, FR, ES, PT
- **Localization**: Complete UI translation support

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- PostgreSQL database
- AWS account (for services)

### 1. Clone the Repository

```bash
git clone https://github.com/Yekola-Inc/openkola-webapp.git
cd openkola-webapp
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create `.env.local` file in the root directory:

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/openkola"

# Authentication
JWT_SECRET="your-super-secret-jwt-key"
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"

# AWS Services
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_S3_BUCKET="openkola-media"

# Email (AWS SES)
SMTP_HOST="email-smtp.us-east-1.amazonaws.com"
SMTP_PORT="587"
SMTP_USERNAME="your-smtp-username"
SMTP_PASSWORD="your-smtp-password"
FROM_EMAIL="noreply@openkola.com"

# Application
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="OpenKola"
```

### 4. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed
```

### 5. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

## 🏗️ Project Architecture

### Directory Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── courses/           # Course pages
│   ├── learn/             # Learning interface
│   ├── studio/            # Content creation
│   └── globals.css        # Global styles
├── components/            # Reusable components
│   ├── ui/               # Base UI components
│   ├── auth/             # Auth-specific components
│   ├── course/           # Course-related components
│   └── studio/           # Studio components
├── lib/                   # Utility libraries
│   ├── auth/             # Authentication logic
│   ├── db/               # Database utilities
│   └── services/         # Business logic services
├── messages/              # i18n translation files
│   ├── en.json           # English translations
│   ├── fr.json           # French translations
│   ├── es.json           # Spanish translations
│   └── pt.json           # Portuguese translations
├── prisma/               # Database schema and migrations
├── public/               # Static assets
└── types/                # TypeScript type definitions
```

### Key Architecture Patterns

- **Component-Based**: Modular, reusable React components
- **API-First**: RESTful API design with Next.js routes
- **Layered Architecture**: Clear separation of concerns
- **Responsive Design**: Mobile-first approach
- **Progressive Enhancement**: Works without JavaScript

## 🌐 Internationalization (i18n)

OpenKola supports multiple languages with complete UI localization:

### Supported Languages

- 🇺🇸 **English** (en) - Primary
- 🇫🇷 **French** (fr) - Secondary
- 🇪🇸 **Spanish** (es) - Regional
- 🇵🇹 **Portuguese** (pt) - Regional

### Adding New Languages

1. **Create translation file**: `messages/[locale].json`
2. **Update i18n config**: Add locale to `i18n.ts`
3. **Add language switcher**: Update `components/language-switcher.tsx`

### Translation Structure

```json
{
  "common": {
    "loading": "Loading...",
    "error": "Error",
    "save": "Save"
  },
  "navigation": {
    "home": "Home",
    "courses": "Courses"
  },
  "course": {
    "enroll": "Enroll",
    "continue": "Continue"
  }
}
```

## 📱 API Documentation

### Authentication Endpoints

```
POST /api/auth/register     # User registration
POST /api/auth/login        # User login
POST /api/auth/logout       # User logout
GET  /api/auth/me           # Get current user
POST /api/auth/verify       # Verify email
```

### Course Management

```
GET    /api/courses           # List courses
GET    /api/courses/[id]      # Get course details
POST   /api/courses           # Create course (auth)
PUT    /api/courses/[id]      # Update course (auth)
DELETE /api/courses/[id]      # Delete course (auth)
POST   /api/courses/[id]/enroll # Enroll in course
```

### Learning Progress

```
GET  /api/learn/progress      # Get user progress
POST /api/learn/lesson/complete # Mark lesson complete
GET  /api/certificates        # Get user certificates
```

### Example API Usage

```javascript
// Enroll in a course
const response = await fetch("/api/courses/123/enroll", {
  method: "POST",
  headers: {
    Authorization: "Bearer " + token,
    "Content-Type": "application/json",
  },
});

const result = await response.json();
```

## 🔐 Security & Authentication

### Authentication Flow

1. **Registration**: Email verification required
2. **Login**: JWT token with refresh mechanism
3. **Authorization**: Role-based access control
4. **Session Management**: Secure token storage

### Security Measures

- **Password Hashing**: bcrypt with salt
- **JWT Tokens**: Signed and encrypted
- **Rate Limiting**: API endpoint protection
- **Input Validation**: Server-side validation
- **CORS Configuration**: Secure cross-origin requests
- **HTTPS Enforcement**: SSL/TLS encryption

### Data Protection

- **GDPR Compliant**: User data export/deletion
- **Privacy Controls**: Granular permission settings
- **Data Encryption**: At rest and in transit
- **Audit Logging**: Activity tracking

## ☁️ Deployment

### Production Deployment (AWS Amplify)

1. **Connect Repository**: Link GitHub repository
2. **Configure Build Settings**:

   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - npm install
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: .next
       files:
         - "**/*"
     cache:
       paths:
         - node_modules/**/*
   ```

3. **Environment Variables**: Set in Amplify console
4. **Domain Configuration**: Custom domain setup
5. **Deploy**: Automatic deployment on git push

### Environment Management

- **Development**: Local development
- **Staging**: Feature testing and QA
- **Production**: Live application

### Monitoring & Analytics

- **Error Tracking**: AWS CloudWatch
- **Performance**: Core Web Vitals monitoring
- **Usage Analytics**: Custom event tracking
- **Uptime Monitoring**: Health check endpoints

## 🧪 Testing

### Testing Strategy

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Test coverage
npm run test:coverage
```

### Testing Framework

- **Unit Testing**: Jest + React Testing Library
- **Integration Testing**: Supertest for API
- **E2E Testing**: Playwright
- **Mocking**: MSW (Mock Service Worker)

## 👥 Contributing

We welcome contributions from the community! Here's how to get started:

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes**: Follow our coding standards
4. **Write tests**: Ensure good test coverage
5. **Commit changes**: Use conventional commits
6. **Push to branch**: `git push origin feature/amazing-feature`
7. **Create Pull Request**: Describe your changes

### Coding Standards

- **TypeScript**: Strict mode enabled
- **ESLint**: Airbnb configuration
- **Prettier**: Code formatting
- **Conventional Commits**: Standardized commit messages
- **Component Structure**: Consistent file organization

### Pull Request Guidelines

- Clear description of changes
- Tests for new features
- Documentation updates
- Screenshots for UI changes
- Backward compatibility considerations

## 📊 Performance

### Core Web Vitals

- **LCP**: < 2.5s (Largest Contentful Paint)
- **FID**: < 100ms (First Input Delay)
- **CLS**: < 0.1 (Cumulative Layout Shift)

### Optimization Techniques

- **Code Splitting**: Dynamic imports
- **Image Optimization**: Next.js Image component
- **Caching**: Static and dynamic content
- **CDN**: Global content delivery
- **Lazy Loading**: On-demand resource loading

## 📄 License

This project is licensed under the GNU General Public License v3.0 - see the [LICENSE](LICENSE) file for details.

### Why GPL v3?

OpenKola Platform is committed to keeping education open and accessible. The GPL v3 license ensures that:
- All improvements and modifications remain open source
- Educational institutions can freely use and adapt the platform
- The African language preservation mission stays community-driven
- Commercial derivatives must also be open source

## 🙏 Acknowledgments

- **African Language Communities**: For sharing knowledge and culture
- **Open Source Contributors**: For tools and libraries
- **Beta Testers**: For feedback and suggestions
- **Cultural Consultants**: For authentic content guidance

**Made with ❤️ for African language preservation and cultural education**

_OpenKola - Connecting cultures through language learning_
