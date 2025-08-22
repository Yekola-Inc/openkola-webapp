# 🎨 SPECS UI/UX - PLATEFORME OPENKOLA

---

## **DESIGN SYSTEM VERCEL-INSPIRED**

### **Philosophie de design**
- **Minimalisme** : Chaque élément a sa place et son utilité
- **Contraste** : Noir/blanc pour une lisibilité parfaite
- **Espacement** : Utilisation généreuse du whitespace
- **Modernité** : Interface épurée et professionnelle
- **Performance** : Animations fluides et légères

---

## **🎯 PALETTE DE COULEURS**

### **Couleurs principales**
```css
/* Mode clair (défaut) */
--background: #ffffff;
--foreground: #000000;
--muted: #fafafa;
--muted-foreground: #6b7280;
--border: #e5e7eb;
--input-border: #d1d5db;
--ring: #000000;

/* Accents */
--primary: #000000;
--primary-foreground: #ffffff;
--secondary: #f5f5f5;
--secondary-foreground: #171717;
--accent: #0070f3;
--accent-foreground: #ffffff;

/* États */
--success: #10b981;
--warning: #f59e0b;
--destructive: #ef4444;
--destructive-foreground: #ffffff;

/* Mode sombre */
.dark {
  --background: #000000;
  --foreground: #ffffff;
  --muted: #0a0a0a;
  --muted-foreground: #a3a3a3;
  --border: #262626;
  --input-border: #404040;
  --ring: #ffffff;
  
  --primary: #ffffff;
  --primary-foreground: #000000;
  --secondary: #171717;
  --secondary-foreground: #fafafa;
}
```

---

## **📐 ESPACEMENTS & TAILLES**

### **Système de spacing**
```css
/* Espacements (basé sur 0.25rem = 4px) */
--space-0: 0;
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
--space-24: 6rem;     /* 96px */
--space-32: 8rem;     /* 128px */
```

### **Breakpoints responsifs**
```css
/* Mobile first */
sm: 640px;   /* Petit tablet */
md: 768px;   /* Tablet */
lg: 1024px;  /* Desktop */
xl: 1280px;  /* Large desktop */
2xl: 1536px; /* Extra large */
```

---

## **🔤 TYPOGRAPHIE**

### **Familles de polices**
```css
/* Polices principales */
--font-sans: 'Inter', system-ui, -apple-system, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;

/* Poids */
--font-light: 300;
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### **Échelle typographique**
```css
/* Tailles (responsive) */
.text-xs   { font-size: 0.75rem; line-height: 1rem; }     /* 12px */
.text-sm   { font-size: 0.875rem; line-height: 1.25rem; } /* 14px */
.text-base { font-size: 1rem; line-height: 1.5rem; }      /* 16px */
.text-lg   { font-size: 1.125rem; line-height: 1.75rem; } /* 18px */
.text-xl   { font-size: 1.25rem; line-height: 1.75rem; }  /* 20px */
.text-2xl  { font-size: 1.5rem; line-height: 2rem; }      /* 24px */
.text-3xl  { font-size: 1.875rem; line-height: 2.25rem; } /* 30px */
.text-4xl  { font-size: 2.25rem; line-height: 2.5rem; }   /* 36px */
.text-5xl  { font-size: 3rem; line-height: 1; }           /* 48px */
.text-6xl  { font-size: 3.75rem; line-height: 1; }        /* 60px */
```

---

## **🧩 COMPOSANTS UI**

### **Button Component**
```tsx
// Variantes de style
primary    : bg-black text-white hover:bg-gray-900
secondary  : bg-gray-100 text-black hover:bg-gray-200
outline    : border border-black text-black hover:bg-black hover:text-white
ghost      : text-black hover:bg-gray-100
link       : text-blue-600 underline hover:text-blue-800

// Tailles
sm: px-3 py-1.5 text-sm
md: px-4 py-2 text-base (défaut)
lg: px-6 py-3 text-lg
xl: px-8 py-4 text-xl

// États
default, hover, focus, active, disabled
```

### **Card Component**
```tsx
// Style de base
border border-gray-200 bg-white rounded-lg shadow-sm

// Variantes
default  : border-gray-200
elevated : shadow-md
flat     : shadow-none border-0

// Sections
CardHeader   : p-6 pb-4
CardContent  : p-6 pt-0
CardFooter   : p-6 pt-4 border-t
```

### **Input Component**
```tsx
// Style de base
border border-gray-300 rounded-md px-3 py-2 text-base
focus:ring-2 focus:ring-black focus:border-black

// États
default  : border-gray-300
error    : border-red-500 focus:ring-red-500
success  : border-green-500 focus:ring-green-500
disabled : bg-gray-100 cursor-not-allowed

// Tailles
sm: px-2 py-1 text-sm
md: px-3 py-2 text-base (défaut)
lg: px-4 py-3 text-lg
```

---

## **📱 LAYOUT & GRILLES**

### **Container principal**
```tsx
// Container responsive
max-w-7xl mx-auto px-4 sm:px-6 lg:px-8

// Sections
max-w-md   : formulaires, modales
max-w-2xl  : contenu textuel
max-w-4xl  : cartes, listes
max-w-6xl  : grilles de produits
max-w-7xl  : layout principal
```

### **Grilles de contenu**
```tsx
// Grille de cours (responsive)
grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6

// Grille de features
grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8

// Layout sidebar
grid grid-cols-1 lg:grid-cols-4 gap-8
// Sidebar: lg:col-span-1
// Main: lg:col-span-3
```

---

## **🎬 ANIMATIONS & TRANSITIONS**

### **Transitions de base**
```css
/* Transitions standard */
.transition-base {
  transition: all 0.2s ease-in-out;
}

.transition-colors {
  transition: color 0.15s ease-in-out, 
              background-color 0.15s ease-in-out, 
              border-color 0.15s ease-in-out;
}

.transition-transform {
  transition: transform 0.2s ease-in-out;
}
```

### **Animations Framer Motion**
```tsx
// Fade in
const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.3 }
}

// Slide up
const slideUp = {
  initial: { y: 20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.4, ease: "easeOut" }
}

// Scale
const scale = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { duration: 0.2 }
}
```

---

## **🎨 PAGES SPÉCIFIQUES**

### **Page d'accueil**
```tsx
// Hero Section
- Fond blanc avec texte noir
- Titre en text-5xl md:text-6xl font-bold
- Sous-titre en text-xl text-gray-600
- CTA button primary large
- Image/illustration minimaliste

// Features Section
- Grille 3 colonnes sur desktop
- Icônes Heroicons en 24x24
- Titres en text-xl font-semibold
- Descriptions en text-gray-600

// Course Preview
- Cartes avec image, titre, auteur
- Badges pour type/niveau
- Hover effect subtle
```

### **Pages d'authentification**
```tsx
// Layout centré
- max-w-md mx-auto
- Card avec shadow-lg
- Titre en text-2xl font-bold text-center
- Formulaire avec espacement généreux
- Liens en text-sm text-gray-600

// Formulaire
- Inputs full width
- Labels en text-sm font-medium
- Messages d'erreur en text-sm text-red-600
- Button submit full width
```

### **Catalogue de cours**
```tsx
// Sidebar filtres (desktop)
- Position sticky
- Sections collapsibles
- Checkboxes et selects stylés
- Bouton "Effacer les filtres"

// Grille de cours
- Cards responsive
- Image aspect-ratio 16:9
- Titre, auteur, rating
- Prix et badges
- Hover effects
```

### **Lecteur de leçons**
```tsx
// Layout
- Sidebar navigation (modules/leçons)
- Zone de contenu principale
- Barre de progression en haut
- Contrôles de navigation

// Player vidéo/audio
- Contrôles personnalisés noirs
- Barre de progression minimaliste
- Boutons avec Heroicons
- Shortcuts clavier
```

---

## **🎯 COMPOSANTS HERO UI**

### **Utilisation exclusive**
```tsx
// Toujours utiliser Hero UI pour :
import {
  Button,
  Card, CardBody, CardHeader, CardFooter,
  Input, Textarea, Select,
  Modal, ModalContent, ModalHeader, ModalBody,
  Navbar, NavbarBrand, NavbarContent,
  Avatar, User,
  Chip, Badge,
  Progress,
  Pagination,
  Tabs, Tab,
  Dropdown, DropdownTrigger, DropdownMenu,
  // etc.
} from "@heroui/react";
```

### **Configuration des thèmes Hero UI**
```tsx
// Provider de thème
<HeroUIProvider theme={{
  colors: {
    primary: {
      50: "#fafafa",
      500: "#000000",
      900: "#000000",
      foreground: "#ffffff",
    },
    secondary: {
      50: "#f5f5f5",
      500: "#6b7280",
      foreground: "#000000",
    }
  }
}}>
```

---

## **📐 RÈGLES DE DESIGN**

### **Espacements**
1. **Marges externes** : Toujours multiples de 4 (4, 8, 12, 16, 24, 32)
2. **Padding des conteneurs** : 16px mobile, 24px tablet, 32px desktop
3. **Gaps dans les grilles** : 16px minimum, 24px recommandé
4. **Espacement vertical** : 32px entre sections

### **Hiérarchie visuelle**
1. **Titres** : font-bold, couleur primaire
2. **Sous-titres** : font-semibold, taille -1
3. **Corps de texte** : font-normal, text-gray-700
4. **Métadonnées** : text-sm, text-gray-500

### **États interactifs**
1. **Hover** : Changement subtil (background, scale)
2. **Focus** : Ring visible pour l'accessibilité
3. **Active** : Feedback visuel immédiat
4. **Disabled** : Opacité réduite, cursor-not-allowed

---

## **🌙 MODE SOMBRE**

### **Implémentation**
```tsx
// Utiliser next-themes
import { ThemeProvider } from 'next-themes'

// Toggle theme
const { theme, setTheme } = useTheme()

// Classes conditionnelles
className={`
  bg-white dark:bg-black 
  text-black dark:text-white
  border-gray-200 dark:border-gray-800
`}
```

### **Couleurs adaptées**
- **Backgrounds** : white → black, gray-50 → gray-900
- **Textes** : black → white, gray-600 → gray-400
- **Bordures** : gray-200 → gray-800
- **Accents** : Garder la lisibilité

---

## **♿ ACCESSIBILITÉ**

### **Contraste**
- **AA minimum** : 4.5:1 pour texte normal
- **AAA recommandé** : 7:1 pour texte normal
- **Liens** : Soulignés ou très contrastés

### **Navigation clavier**
- **Tab order** logique
- **Focus visible** sur tous les éléments interactifs
- **Skip links** pour navigation rapide
- **ARIA labels** sur icônes/boutons

### **Lecteurs d'écran**
- **Alt text** descriptif sur images
- **Headings** hiérarchiques (h1 → h2 → h3)
- **Form labels** associés aux inputs
- **Live regions** pour feedback dynamique

---

## **📱 RESPONSIVE DESIGN**

### **Mobile First**
```tsx
// Approche mobile-first
className="
  text-base           /* Mobile */
  md:text-lg          /* Tablet */
  lg:text-xl          /* Desktop */
"

// Grilles responsive
className="
  grid-cols-1         /* Mobile */
  md:grid-cols-2      /* Tablet */
  lg:grid-cols-3      /* Desktop */
  xl:grid-cols-4      /* Large */
"
```

### **Breakpoints personnalisés**
```css
/* Navigation mobile */
@media (max-width: 768px) {
  .mobile-menu { display: block; }
  .desktop-menu { display: none; }
}

/* Sidebar desktop */
@media (min-width: 1024px) {
  .sidebar { position: sticky; top: 20px; }
}
```

---

## **🎭 MICRO-INTERACTIONS**

### **Boutons**
- **Hover** : Léger changement de couleur (100ms)
- **Active** : Scale légèrement réduit (0.98)
- **Loading** : Spinner ou skeleton

### **Cartes**
- **Hover** : Élévation shadow (200ms)
- **Click** : Transition vers détail

### **Navigation**
- **Link hover** : Soulignement progressif
- **Page transition** : Fade entre pages

---

## **🎨 EXEMPLES CONCRETS**

### **Card Course**
```tsx
<Card className="group hover:shadow-lg transition-shadow duration-200">
  <CardBody className="p-0">
    <div className="aspect-video relative overflow-hidden rounded-t-lg">
      <Image 
        src={course.image} 
        alt={course.title}
        className="group-hover:scale-105 transition-transform duration-300"
        fill
      />
    </div>
    <div className="p-6">
      <h3 className="text-lg font-semibold text-black mb-2">
        {course.title}
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        {course.description}
      </p>
      <div className="flex items-center justify-between">
        <User
          name={course.author.name}
          avatarProps={{ size: "sm" }}
          className="text-sm"
        />
        <Chip size="sm" variant="flat">
          {course.level}
        </Chip>
      </div>
    </div>
  </CardBody>
</Card>
```

### **Form Login**
```tsx
<Card className="max-w-md mx-auto shadow-lg">
  <CardHeader className="text-center">
    <h1 className="text-2xl font-bold">Se connecter</h1>
    <p className="text-gray-600">Accédez à votre compte OpenKola</p>
  </CardHeader>
  <CardBody className="space-y-4">
    <Input
      type="email"
      label="Email"
      placeholder="votre@email.com"
      isRequired
      classNames={{
        input: "text-base",
        inputWrapper: "border-gray-300 focus-within:border-black"
      }}
    />
    <Input
      type="password"
      label="Mot de passe"
      placeholder="••••••••"
      isRequired
    />
    <Button 
      color="primary" 
      size="lg" 
      className="w-full bg-black text-white"
    >
      Se connecter
    </Button>
  </CardBody>
</Card>
```

---

_Ces spécifications doivent être suivies rigoureusement pour maintenir la cohérence du design system Vercel-inspired d'OpenKola._