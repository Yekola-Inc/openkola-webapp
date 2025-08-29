import { PrismaClient } from "@prisma/client";
import bcryptjs from "bcryptjs";

const prisma = new PrismaClient();

// ========================================
// DONNÉES DE SEED
// ========================================

const USERS_DATA = [
  {
    firstName: "Amara",
    lastName: "Diallo",
    email: "amara.diallo@openkola.com",
    password: "OpenKola2025!",
    role: "CREATOR" as const,
    bio: "Passionnée de langues mandingues, j'enseigne le bambara et le dioula depuis 15 ans. Originaire du Mali, je souhaite partager la richesse de ma culture with the monde entier.",
    country: "Mali",
    city: "Bamako",
    timezone: "GMT",
    languagesKnown: ["fr", "bm", "dyu", "en"],
    languagesLearning: ["wo", "ha"],
  },
  {
    firstName: "Kofi",
    lastName: "Asante",
    email: "kofi.asante@openkola.com", 
    password: "OpenKola2025!",
    role: "CREATOR" as const,
    bio: "Linguiste et professeur d'université spécialisé in thes langues kwa. J'ai développé plusieurs méthodes d'apprentissage du twi et de l'ewe pour les débutants.",
    country: "Ghana",
    city: "Accra",
    timezone: "GMT",
    languagesKnown: ["en", "tw", "ee", "fr"],
    languagesLearning: ["yo", "ig"],
  },
];

const COURSES_DATA = [
  // Cours d'Amara Diallo
  {
    title: "Bambara pour Débutants - Les Fondamentaux",
    slug: "bambara-debutants-fondamentaux",
    description: `# Découvrez le Bambara - La Langue du Cœur du Mali

Le bambara (bamanankan) est parlé par plus de 6 millions de personnes en Afrique de l'Ouest. Cette langue véhiculaire du Mali vous ouvre les portes d'une culture riche et millénaire.

## Ce que vous allez apprendre :
- 🗣️ **Salutations et politesse** - Les bases sociales essentielles
- 📝 **Alphabet et prononciation** - Maîtriser les sons du bambara  
- 🏠 **Vocabulaire de base** - Famille, maison, nourriture
- ⏰ **Expressions temporelles** - Jours, mois, heures
- 💬 **Conversations simples** - Présentations et échanges quotidiens

## Pourquoi apprendre le bambara ?
- **Langue véhiculaire** dans 6 pays d'Afrique de l'Ouest
- **Culture vivante** avec une tradition orale exceptionnelle
- **Opportunités professionnelles** au Mali, Burkina Faso, Côte d'Ivoire
- **Connexion authentique** avec 15+ millions de locuteurs

*Hakili ka di !* (La sagesse est douce !)`,
    shortDescription: "Apprenez les bases du bambara, langue véhiculaire du Mali, avec une approche culturelle authentique.",
    type: "LANGUAGE" as const,
    languageTaught: "bm",
    level: "BEGINNER" as const,
    region: "Afrique de l'Ouest",
    tags: JSON.stringify(["bambara", "mali", "debutant", "oral", "culture"]),
    creatorIndex: 0,
    modules: [
      {
        title: "Se saluer et se présenter",
        description: "Maîtrisez l'art des salutations bambara - fondement de toute interaction sociale",
        order: 0,
        lessons: [
          {
            title: "Les salutations de base",
            description: "I ni ce, i ni tile - Découvrez les salutations essentielles du bambara",
            content: `# Les Salutations en Bambara

## Salutations de Base

### Bonjour - I ni ce
- **I ni ce** (ee-nee-cheh) = Bonjour (général)
- **I ni sɔgɔma** = Bonjour (matin)  
- **I ni tile** = Bonjour (après-midi)
- **I ni su** = Bonsoir

### Réponses Standards
- **N ni ce** = Moi aussi bonjour (réponse standard)
- **Here mana** = Il n'y a pas de problème

## Formules de Politesse

### Comment allez-vous ?
- **Somɔgɔw ka kɛnɛ wa?** = Comment vont les gens de la maison ?
- **I ka kɛnɛ wa?** = Comment allez-vous ?

### Réponses Positives
- **Tɔrɔ si te** = Il n'y a pas de problème
- **A ka nyi** = Ça va bien
- **An bɛ here la** = Nous sommes en paix

## Exercices Pratiques

1. **Écoutez et répétez** chaque salutation
2. **Pratiquez avec un partenaire** les échanges complets
3. **Mémorisez** les réponses appropriées

> 💡 **Conseil culturel :** Au Mali, on ne dit jamais juste "bonjour". Une vraie salutation bambara inclut toujours des questions sur la famille, la santé et le travail !`,
            type: "TEXT" as const,
            order: 0,
            isPreview: true,
          },
          {
            title: "Se présenter - Tɔgɔ",
            description: "Apprenez à dire votre nom et à vous présenter en bambara",
            content: `# Se Présenter en Bambara

## Dire Son Nom

### Formules de Base
- **N tɔgɔ ye... ye** = Mon nom est...
- **N tɔgɔ mu... ye** = Je m'appelle...
- **I tɔgɔ ye mun ye?** = Comment vous appelez-vous ?

### Exemples Pratiques
- **N tɔgɔ ye Amara ye** = Je m'appelle Amara
- **N tɔgɔ ye Sekou ye** = Je m'appelle Sekou

## Parler de Soi

### Origine
- **N bɔra...** = Je viens de...
- **N bɛ baara kɛ...** = Je travaille à...
- **N ye... ye** = Je suis... (profession)

### Exemples
- **N bɔra Bamako** = Je viens de Bamako
- **N ye karamɔgɔ ye** = Je suis enseignant
- **N bɛ baara kɛ sikoro la** = Je travaille à l'école

## Expressions Utiles

- **N ye tubabumu ye** = Je suis européen/blanc
- **N ye farafin ye** = Je suis africain/noir  
- **N b'a dɔn diya** = Je l'apprends un peu
- **N tɛ bambara fɔ ka ɲi** = Je ne parle pas bien bambara

## Mini-Dialogue

**A:** I ni ce!  
**B:** N ni ce! I tɔgɔ ye mun ye?  
**A:** N tɔgɔ ye Marie ye. I tɔgɔ ye mun ye?  
**B:** N tɔgɔ ye Moussa ye. I bɔra min na?  
**A:** N bɔra Faransi. Nka n bɛ Bamako sisan.  

## Exercices

1. **Présentez-vous** en bambara
2. **Créez un dialogue** with thes formules apprises
3. **Entraînez la prononciation** des tons`,
            type: "TEXT" as const,
            order: 1,
          },
        ],
      },
      {
        title: "Famille et Relations",
        description: "Vocabulaire essentiel pour parler de sa famille et des relations sociales",
        order: 1,
        lessons: [
          {
            title: "Les membres de la famille",
            description: "Parents, enfants, frères et sœurs en bambara",
            content: `# La Famille en Bambara - Somɔgɔw

## Famille Proche

### Parents
- **Fa** = Père
- **Ba** = Mère  
- **Banbara** = Parents (les deux)
- **Farafin** = Beaux-parents

### Enfants
- **Den** = Enfant (général)
- **Cɛmisɛn** = Enfant mâle, garçon
- **Mousokoro** = Enfant femelle, fille

## Fratrie

### Frères et Sœurs
- **Kɔrɔba** = Frère/sœur aîné(e)
- **Dɔgɔba** = Frère/sœur cadet(te)
- **Bada** = Frère (d'un homme)
- **Baya** = Sœur (d'une femme)

### Termes Spécifiques
- **Barakɛba** = Frère de même père et mère
- **Bakeeba** = Demi-frère/sœur

## Famille Élargie

### Grands-parents
- **Mamabara** = Grand-père paternel
- **Bababara** = Grand-mère paternelle
- **Mamaden** = Grand-père maternel
- **Babaden** = Grand-mère maternelle

### Oncles et Tantes
- **Fabara** = Oncle paternel
- **Bamuso** = Tante paternelle
- **Teriya** = Oncle maternel
- **Bamuso** = Tante maternelle

## Expressions Familiales

### Parler de Sa Famille
- **An somɔgɔw ka ɲi** = Notre famille va bien
- **N bɛ n fa ni n ba ɲini** = Je cherche mon père et ma mère
- **N fa bɛ baara la** = Mon père est au travail

### Questions Sur la Famille
- **I fa bɛ yen wa?** = Ton père est-il là ?
- **I somɔgɔw ka kɛnɛ wa?** = Comment va ta famille ?
- **Den joli bɛ i bolo?** = Combien d'enfants as-tu ?

## Exercices Pratiques

1. **Dessinez votre arbre généalogique** en bambara
2. **Présentez votre famille** en 5 phrases
3. **Posez des questions** sur la famille de quelqu'un

> 🏠 **Note culturelle :** En culture bambara, la famille élargie est très importante. On considère souvent les cousins comme des frères et sœurs !`,
            type: "TEXT" as const,
            order: 0,
          },
        ],
      },
    ],
  },
  {
    title: "Dioula Commercial - Parlez Affaires en Afrique de l'Ouest",
    slug: "dioula-commercial-affaires",
    description: `# Maîtrisez le Dioula Commercial

Le dioula est LA langue du commerce en Afrique de l'Ouest. Parlée par plus de 12 millions de personnes, elle vous ouvre les portes des marchés de Côte d'Ivoire, Burkina Faso, Mali et Ghana.

## Programme Intensif :
- 💰 **Négociation et prix** - Marchandage et transactions
- 🏪 **Vocabulaire commercial** - Produits, services, quantities
- 🤝 **Relations d'affaires** - Salutations formelles, respect
- 📱 **Commerce moderne** - Termes digitaux et bancaires
- 🎯 **Situations réelles** - Marchés, boutiques, entreprises

## Avantages Concrets :
- **Négociez directement** sans intermédiaire
- **Comprenez les codes culturels** du commerce ouest-africain  
- **Développez votre réseau** avec 12M+ de locuteurs
- **Accédez aux opportunités** dans 4 pays clés

*An ka baara kɛ ɲɔgɔn fɛ !* (Travaillons ensemble !)`,
    shortDescription: "Langue commerciale essentielle pour faire des affaires en Afrique de l'Ouest. Négociation, prix, relations.",
    type: "LANGUAGE" as const,
    languageTaught: "dyu",
    level: "INTERMEDIATE" as const,
    region: "Afrique de l'Ouest",
    tags: JSON.stringify(["dioula", "commerce", "business", "nego", "marche"]),
    creatorIndex: 0,
    modules: [
      {
        title: "Négociation et Prix",
        description: "Maîtrisez l'art de la négociation commerciale en dioula",
        order: 0,
        lessons: [
          {
            title: "Demander et donner les prix",
            description: "Vocabulaire essentiel pour parler d'argent et négocier",
            content: `# Les Prix en Dioula Commercial

## Demander le Prix

### Formules de Base
- **A sɔngɔ ye joli ye?** = Ça coûte combien ?
- **I ka nin feerebɔ sɔngɔ ye joli ye?** = Combien coûte cette marchandise ?
- **Sɔngɔ ye joli ye?** = C'est combien ?

### Expressions Formelles
- **N b'a ɲini ka a sɔngɔ dɔn** = Je voudrais connaître le prix
- **Wariko ye joli ye?** = C'est quel prix ?

## Donner le Prix

### Réponses Directes
- **A ye... ye** = C'est... (prix)
- **N ka a di i ye... ye** = Je te le donne à...
- **A sɔngɔ ye... ye** = Le prix est de...

### Négociation
- **Sɔngɔ in ye gelen** = Ce prix est cher
- **I ka dɔ i ka sɔngɔ in dɔgɔya** = Peux-tu baisser le prix ?
- **Last price yɛrɛ ye joli ye?** = C'est quoi ton dernier prix ?

## Vocabulaire Monétaire

### Monnaies Courantes
- **Francs CFA** = Francs CFA
- **Cedi** = Cedi (Ghana)
- **Wariko** = Argent (général)
- **Kɛnɛma** = Billet

### Quantités
- **Kɛmɛ kelen** = 100 francs
- **Wa kelen** = 1000 francs  
- **Million kelen** = Un million
- **Mugan** = Beaucoup (d'argent)

## Expressions de Négociation

### Marchandage
- **A ka gelen kosɛbɛ** = C'est trop cher
- **N tɛ se ka san nin ye** = Je ne peux pas acheter à ce prix
- **I ka dɔ ka ... la kɛ** = Peux-tu faire... ?

### Accord/Désaccord
- **Fɔlɔ!** = D'accord !
- **A ka ɲi** = C'est bon
- **Nba!** = Non ! (catégorique)
- **N tɛ sɔn** = Je ne suis pas d'accord

## Dialogue Type au Marché

**Vendeur:** I ni ce! I b'a fɛ mun ɲini?  
**Acheteur:** N ni ce! N b'ataya ɲini.  
**V:** Ataya ɲuman bɛ yan. A sɔngɔ ye 500 francs ye.  
**A:** 500? A ka gelen! N ka 300 di.  
**V:** Nba, n tɛ se. 450 dɔrɔn.  
**A:** 400, last price.  
**V:** Fɔlɔ, i ye a ta 400 francs la.  

## Exercices Pratiques

1. **Simulez une négociation** avec différents produits
2. **Pratiquez les chiffres** de 1 à 1,000,000
3. **Mémorisez les expressions** clés du marchandage`,
            type: "TEXT" as const,
            order: 0,
            isPreview: true,
          },
        ],
      },
    ],
  },

  // Cours de Kofi Asante
  {
    title: "Twi pour Tous - Découvrez la Langue du Ghana",
    slug: "twi-ghana-decouverte",
    description: `# Akwaaba ! Bienvenue in the Monde du Twi

Le twi (ou akan) est la langue la plus parlée du Ghana avec plus de 9 millions de locuteurs natifs. Langue de la culture ashanti, elle vous connecte au cœur vibrant de l'Afrique de l'Ouest.

## Votre Parcours d'Apprentissage :
- 👋 **Salutations ghanéennes** - Akwaaba et politesse akan
- 🏛️ **Culture Ashanti** - Proverbes, traditions, sagesse
- 🏙️ **Vie quotidienne** - Famille, travail, loisirs à Accra
- 🎵 **Expression artistique** - Musique, danse, célébrations  
- 💼 **Twi professionnel** - Business et opportunités

## Pourquoi Apprendre le Twi ?
- **Langue majoritaire** du Ghana (50%+ de la population)
- **Porte d'entrée** vers la culture akan et ashanti
- **Opportunités économiques** dans l'économie ghanéenne
- **Connexion authentique** avec l'hospitalité ghanéenne
- **Base solide** pour apprendre d'autres langues akan

*Nkyerɛ me kwan!* (Montrez-moi le chemin !)`,
    shortDescription: "Découvrez le twi, langue principale du Ghana. Culture ashanti, vie quotidienne et opportunités professionnelles.",
    type: "LANGUAGE" as const,
    languageTaught: "tw", 
    level: "BEGINNER" as const,
    region: "Afrique de l'Ouest",
    tags: JSON.stringify(["twi", "akan", "ghana", "ashanti", "culture"]),
    creatorIndex: 1,
    modules: [
      {
        title: "Premiers Pas en Twi",
        description: "Akwaaba ! Découvrez les bases essentielles de la langue twi",
        order: 0,
        lessons: [
          {
            title: "Akwaaba - Les salutations",
            description: "Maîtrisez l'art des salutations ghanéennes en twi",
            content: `# Akwaaba - Bienvenue aux Salutations Twi !

## Salutations de Base

### Bonjour selon l'Heure
- **Mema wo akye** = Bonjour (matin)
- **Mema wo aha** = Bonjour (après-midi) 
- **Mema wo adwo** = Bonsoir
- **Mema wo anadwo** = Bonne nuit

### Salutation Universelle
- **Akwaaba** = Bienvenue ! (très important au Ghana)
- **Wo ho te sɛn?** = Comment allez-vous ?
- **Me ho yɛ** = Je vais bien

## Réponses Courantes

### Réponses Positives
- **Yɛ frɛ Nyame** = Nous remercions Dieu
- **Ampa** = Vraiment, exactement
- **Eye** = C'est bon, d'accord

### Politesses Essentielles
- **Meda wo ase** = Merci
- **Bɔkra yɛn ahinya** = Pardonnez-nous
- **Nkyɛn** = Excusez-moi

## Questions de Politesse

### S'enquérir de la Famille
- **Wo fie fo te sɛn?** = Comment va ta famille ?
- **Mo nyinaa ho te sɛn?** = Comment allez-vous tous ?
- **Adwuma yɛ dɛn?** = Comment va le travail ?

### Réponses Appropriées  
- **Wo nua, yɛn nyinaa ho yɛ** = Mon frère/ma sœur, nous allons tous bien
- **Nyame adom mu, biribiara ye yiye** = Par la grâce de Dieu, tout va bien
- **Yɛda Awurade ase** = Nous remercions le Seigneur

## Salutations par Âge et Statut

### Respect aux Aînés
- **Nana** = Grand-père/Grand-mère (titre de respect)
- **Agya** = Père (respectueux)
- **Ɛna** = Mère (respectueux)

### Entre Égaux
- **Me nua** = Mon frère/ma sœur (amical)
- **Adamfo** = Ami
- **Me fɛ** = Mon compagnon

## Dialogue Complet

**A:** Mema wo akye!  
**B:** Akye! Wo ho te sɛn?  
**A:** Me ho yɛ. Meda Nyame ase. Wo fie fo te sɛn?  
**B:** Yɛ frɛ Nyame, biribiara ye yiye.  
**A:** Eye! Adwuma nso yɛ dɛn?  
**B:** Ɛyɛ yiye. Meda wo ase!  

## Conseils Culturels

> 🇬🇭 **Important :** Au Ghana, on ne se contente jamais d'un simple "bonjour". Demandez toujours des nouvelles de la famille, du travail et remerciez Dieu !

## Exercices Pratiques

1. **Pratiquez** les salutations selon différents moments
2. **Mémorisez** les réponses de politesse
3. **Créez des dialogues** avec des personnes d'âges différents`,
            type: "TEXT" as const,
            order: 0,
            isPreview: true,
          },
          {
            title: "Se présenter en twi",
            description: "Présentations personnelles et professionnelles en twi",
            content: `# Se Présenter en Twi

## Dire Son Nom

### Formules de Base
- **Me din de...** = Mon nom est...
- **Wofrɛ me...** = On m'appelle...
- **Wobɛfrɛ wo sɛn?** = Comment t'appelle-t-on ?

### Exemples Pratiques
- **Me din de Kofi** = Je m'appelle Kofi
- **Wofrɛ me Akosua** = On m'appelle Akosua
- **Wobɛfrɛ wo sɛn?** = Quel est ton nom ?

## Parler de Ses Origines

### Lieu de Naissance
- **Mefiri...** = Je viens de...
- **Wowooo me wɔ...** = Je suis né(e) à...
- **Me kurom ye...** = Ma ville natale est...

### Exemples Géographiques
- **Mefiri Accra** = Je viens d'Accra
- **Wowooo me wɔ Kumasi** = Je suis né à Kumasi
- **Me kurom ye Cape Coast** = Ma ville est Cape Coast

## Profession et Activités

### Parler de Son Travail
- **Me yɛ...** = Je suis... (profession)
- **Me yɛ adwuma wɔ...** = Je travaille à/dans...
- **Adwuma a meyɛ ne...** = Mon travail c'est...

### Professions Courantes
- **Oyɔkyerɛfo** = Enseignant(e)
- **Odokota** = Docteur/Médecin
- **Odwumayɛfo** = Employé(e)
- **Oguadi** = Commerçant(e)

## Parler de Sa Famille

### État Civil
- **Maware** = Je suis marié(e)
- **Menware** = Je ne suis pas marié(e)
- **Mewɔ mma...** = J'ai... enfants

### Famille
- **Me fie mufo yɛ...** = Les gens de ma maison sont...
- **Mewɔ nuanom...** = J'ai des frères/sœurs...

## Âge et Études

### Parler d'Âge (Poliment)
- **Madi mfe...** = J'ai... ans
- **Me yɛ aberante** = Je suis jeune homme
- **Me yɛ ababaa** = Je suis jeune femme

### Éducation
- **Misua wɔ...** = J'étudie à...
- **Mifirii sukuu** = J'ai terminé l'école
- **Meresuaa...** = J'apprends...

## Dialogue de Présentation

**A:** Akwaaba! Me din de Kwame.  
**B:** Meda wo ase! Wofrɛ me Ama. Wobɛfrɛ wo sɛn?  
**A:** Wofrɛ me Kwame Asante. Mefiri Tamale.  
**B:** Eye! Me nso mefiri Accra. Adwuma a woyɛ ne dɛn?  
**A:** Me yɛ oyɔkyerɛfo. Meyɔkyerɛ Twi wɔ sukuu mu.  
**B:** Ɛyɛ adwuma pa! Me nso, me yɛ odokota.  

## Expressions Utiles

- **Ɛyɛ anigye sɛ mahyia wo** = Je suis content(e) de te rencontrer
- **Mepɛ sɛ mihyia wo bio** = J'aimerais te revoir
- **Wo nwuma yɛ fɛ** = Ton travail est intéressant

## Exercices

1. **Présentez-vous complètement** en 5 phrases
2. **Posez des questions** sur l'origine de quelqu'un
3. **Pratiquez avec différentes professions**`,
            type: "TEXT" as const,
            order: 1,
          },
        ],
      },
    ],
  },
  {
    title: "Ewe Traditionnel - Langue et Culture du Peuple Ewe",
    slug: "ewe-traditionnel-culture",
    description: `# Woezɔ! Entrez dans l'Univers Ewe

L'ewe est parlé par plus de 6 millions de personnes au Ghana, Togo et Bénin. Langue tonale riche en proverbes et traditions, elle vous ouvre les portes d'une culture ancestrale fascinante.

## Immersion Culturelle Complète :
- 🥁 **Traditions sacrées** - Rituels, cérémonies, spiritualité ewe
- 🎭 **Arts et artisanat** - Kente, sculpture, poterie traditionnelle
- 📚 **Littérature orale** - Contes, proverbes, sagesse ancestrale
- 🌾 **Mode de vie** - Agriculture, pêche, communauté
- 🎶 **Musique sacrée** - Chants rituels, percussion, danse

## Spécificités Linguistiques :
- **Système tonal complexe** - 3 tons principaux
- **Grammaire agglutinante** - Richesse des constructions
- **Vocabulaire spécialisé** - Termes culturels uniques
- **Dialectes régionaux** - Variations Ghana/Togo/Bénin

*Miawo ame nyui!* (Vous êtes de bonnes personnes !)`,
    shortDescription: "Langue et culture du peuple ewe (Ghana/Togo/Bénin). Traditions, arts, littérature orale et spiritualité.",
    type: "CULTURE" as const,
    languageTaught: "ee",
    level: "INTERMEDIATE" as const,
    region: "Afrique de l'Ouest",
    tags: JSON.stringify(["ewe", "tradition", "culture", "togo", "ghana", "spiritualite"]),
    creatorIndex: 1,
    modules: [
      {
        title: "Fondements Culturels Ewe",
        description: "Plongez dans l'univers culturel et linguistique du peuple ewe",
        order: 0,
        lessons: [
          {
            title: "Salutations et codes sociaux",
            description: "Les salutations ewe et leur importance culturelle profonde",
            content: `# Les Salutations Ewe - Porte d'Entrée Culturelle

## Salutations Selon le Moment

### Matin (Ŋdi)
- **Ŋdi na mi** = Bonjour (littéralement: "jour à vous")
- **Aleke** = Bonjour (informel)
- **Ŋdi ma na mi** = Très bon bonjour (poli)

### Après-midi (Ŋdɔ)
- **Ŋdɔ na mi** = Bon après-midi
- **Fiẽ na mi** = Bonsoir (début de soirée)

### Soir/Nuit (Zã)
- **Fiẽ na mi** = Bonsoir
- **Dɔ alɔ̃ nyuie** = Bonne nuit (au coucher)

## Réponses Traditionnelles

### Réponses Standards
- **Ŋdi na wò hã** = Bonjour à toi aussi
- **Míawo de** = Nous aussi (réponse commune)
- **Aleke** = Salut (entre jeunes)

### Formules de Politesse
- **Wò le afe nu?** = Comment allez-vous ?
- **Nu ka wò le dɔdɔm?** = Que faites-vous ?
- **Afe ka wò lé?** = Comment ça va ?

## Hiérarchie Sociale in thes Salutations

### Respect aux Aînés
- **Tɔgbe** = Grand-père (titre respectueux)
- **Mama** = Grand-mère
- **Tɔ** = Père (formel)
- **Da** = Mère (formel)

### Entre Égaux
- **Nɔvia** = Frère/sœur (affectueux)
- **Xɔ̃nye** = Ami(e)
- **Havi** = Compagnon/compagne

## Questions de Courtoisie

### Enquêtes Familiales
- **Aƒe meto ka wò le?** = Comment va ta famille ?
- **Wò srɔ̃wo le afe nu?** = Comment vont tes enfants ?
- **Dɔ vevi ka míenɔ?** = A-t-on bien dormi ?

### Réponses Appropriées
- **Míele afe nyuie me** = Nous allons bien
- **Mawu ƒe amenuveve me** = Par la grâce de Dieu
- **Nu sia yɔ nyuie** = Tout va bien

## Salutations Rituelles

### Contextes Sacrés
- **Mɔ le afe nu le Trɔ̃xɔ̃ me?** = Comment allez-vous in the shrine ?
- **Togbuiwo le afe nu?** = Comment vont les ancêtres ?

### Festivals et Cérémonies
- **Ŋkeke nyui na mi** = Bonne fête à vous
- **Dzidzɔkpɔkpɔ na mi** = Joie à vous
- **Nusɔsrɔ̃ nyui na mi** = Bonnes célébrations

## Dialogue Traditionnel Complet

**Aîné :** Ŋdi na mi, vi nye!  
**Jeune :** Ŋdi na mi, tɔgbe! Wò le afe nu?  
**Aîné :** Míele afe nyuie me, Mawu ƒe amenuveve me. Wò de nɛ?  
**Jeune :** Míele afe ke, tɔgbe. Aƒe meto ka wò le?  
**Aîné :** Wo katã le afe nyuie me. Mawu nayrã mi.  

## Significations Culturelles Profondes

### Salutations = Reconnaissance Sociale
- Les salutations ewe établissent le **statut social**
- Elles **honorent les ancêtres** et la continuité culturelle
- Elles **créent l'harmonie** dans la communauté

### Protocole Strict
- **Age avant jeunesse** - Toujours saluer les aînés en premier
- **Statut social** - Utiliser les titres appropriés
- **Temps accordé** - Ne jamais être pressé in thes salutations

## Exercices Culturels

1. **Pratiquez les salutations** selon votre âge et celui de votre interlocuteur
2. **Mémorisez les titres de respect** et leur utilisation
3. **Apprenez les réponses** aux questions de courtoisie

> 🎭 **Sagesse Ewe :** "Gbe ɖeka metsona dzo o" - Une seule bûche ne fait pas de feu. Les salutations construisent la communauté !`,
            type: "TEXT" as const,
            order: 0,
            isPreview: true,
          },
        ],
      },
    ],
  },
];

// ========================================
// FONCTIONS UTILITAIRES
// ========================================

async function createSlug(title: string): Promise<string> {
  const baseSlug = title
    .toLowerCase()
    .replace(/[àáâãäå]/g, 'a')
    .replace(/[èéêë]/g, 'e')
    .replace(/[ìíîï]/g, 'i')
    .replace(/[òóôõö]/g, 'o')
    .replace(/[ùúûü]/g, 'u')
    .replace(/[ñ]/g, 'n')
    .replace(/[ç]/g, 'c')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

  // Check l'unicité
  let slug = baseSlug;
  let counter = 1;
  
  while (await prisma.course.findFirst({ where: { slug } })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  
  return slug;
}

function generateCoverImage(courseName: string): string {
  const colors = ['blue', 'green', 'purple', 'orange', 'red'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  
  return `https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=400&fit=crop&q=80&ixlib=rb-4.0.3&auto=format&fm=webp`;
}

// ========================================
// FONCTION PRINCIPALE DE SEED
// ========================================

async function main() {
  console.log("🌱 Démarrage du seed des cours...");

  try {
    // 1. Nettoyer les données existantes
    console.log("🧹 Nettoyage des données existantes...");
    await prisma.review.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.courseBookmark.deleteMany();
    await prisma.certificate.deleteMany();
    await prisma.lessonProgress.deleteMany();
    await prisma.enrollment.deleteMany();
    await prisma.mediaFile.deleteMany();
    await prisma.quizQuestion.deleteMany();
    await prisma.quiz.deleteMany();
    await prisma.lesson.deleteMany();
    await prisma.module.deleteMany();
    await prisma.course.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.user.deleteMany({ where: { role: 'CREATOR' } });

    // 2. Create les utilisateurs créateurs
    console.log("👥 Création des utilisateurs créateurs...");
    const createdUsers = [];
    
    for (const userData of USERS_DATA) {
      const hashedPassword = await bcryptjs.hash(userData.password, 10);
      
      const user = await prisma.user.create({
        data: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          password: hashedPassword,
          role: userData.role,
          status: "ACTIVE",
          bio: userData.bio,
          country: userData.country,
          city: userData.city,
          timezone: userData.timezone,
          languagesKnown: userData.languagesKnown,
          languagesLearning: userData.languagesLearning,
          emailVerified: true,
        },
      });
      
      createdUsers.push(user);
      console.log(`✅ Créé: ${user.firstName} ${user.lastName} (${user.email})`);
    }

    // 3. Create les cours avec modules et lessons
    console.log("📚 Création des cours...");
    
    for (const courseData of COURSES_DATA) {
      const creator = createdUsers[courseData.creatorIndex];
      const slug = await createSlug(courseData.title);
      
      const course = await prisma.course.create({
        data: {
          title: courseData.title,
          slug: slug,
          description: courseData.description,
          shortDescription: courseData.shortDescription,
          type: courseData.type,
          languageTaught: courseData.languageTaught,
          level: courseData.level,
          region: courseData.region,
          tags: courseData.tags,
          coverImage: generateCoverImage(courseData.title),
          status: "PUBLISHED",
          isPublic: true,
          isFree: true,
          rating: parseFloat((3.5 + Math.random() * 1.5).toFixed(1)),
          totalRatings: Math.floor(Math.random() * 50) + 10,
          enrollmentsCount: Math.floor(Math.random() * 200) + 50,
          creatorId: creator.id,
        },
      });

      console.log(`📖 Créé cours: ${course.title} (${course.slug})`);

      // Create les modules pour ce cours
      for (const moduleData of courseData.modules) {
        const module = await prisma.module.create({
          data: {
            title: moduleData.title,
            description: moduleData.description,
            order: moduleData.order,
            courseId: course.id,
          },
        });

        console.log(`  📁 Module: ${module.title}`);

        // Create les lessons pour ce module
        for (const lessonData of moduleData.lessons) {
          const lesson = await prisma.lesson.create({
            data: {
              title: lessonData.title,
              description: lessonData.description,
              content: lessonData.content,
              type: lessonData.type,
              order: lessonData.order,
              duration: Math.floor(Math.random() * 20) + 5, // 5-25 minutes
              moduleId: module.id,
            },
          });

          console.log(`    📝 Leçon: ${lesson.title} ${lessonData.isPreview ? '(PREVIEW)' : ''}`);

          // Mark certaines lessons comme preview
          if (lessonData.isPreview) {
            await prisma.course.update({
              where: { id: course.id },
              data: {
                previewLessons: [lesson.id],
              },
            });
          }
        }
      }
    }

    // 4. Create quelques inscriptions d'exemple
    console.log("🎓 Création d'inscriptions d'exemple...");
    const allCourses = await prisma.course.findMany();
    
    for (let i = 0; i < 20; i++) {
      const randomCourse = allCourses[Math.floor(Math.random() * allCourses.length)];
      const randomUser = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      
      try {
        await prisma.enrollment.create({
          data: {
            userId: randomUser.id,
            courseId: randomCourse.id,
            progress: Math.floor(Math.random() * 100),
            startedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
            completedAt: Math.random() > 0.7 ? new Date() : null,
          },
        });
      } catch (error) {
        // Ignorer les doublons (contrainte unique)
      }
    }

    // 5. Create quelques avis
    console.log("⭐ Création d'avis...");
    for (let i = 0; i < 15; i++) {
      const randomCourse = allCourses[Math.floor(Math.random() * allCourses.length)];
      const randomUser = createdUsers[Math.floor(Math.random() * createdUsers.length)];
      
      const comments = [
        "Excellent cours ! J'ai beaucoup appris sur la culture et la langue.",
        "Très bien structuré, parfait pour débuter.",
        "L'approche culturelle est vraiment enrichissante.",
        "Contenu de qualité, je recommande vivement.",
        "Idéal pour comprendre les nuances de la langue.",
      ];
      
      try {
        await prisma.review.create({
          data: {
            userId: randomUser.id,
            courseId: randomCourse.id,
            rating: Math.floor(Math.random() * 2) + 4, // 4 ou 5 étoiles
            comment: comments[Math.floor(Math.random() * comments.length)],
          },
        });
      } catch (error) {
        // Ignorer les doublons
      }
    }

    // 6. Statistiques finales
    console.log("\n📊 Statistiques de seed:");
    console.log(`👥 Utilisateurs créés: ${createdUsers.length}`);
    console.log(`📚 Cours créés: ${COURSES_DATA.length}`);
    
    const moduleCount = await prisma.module.count();
    const lessonCount = await prisma.lesson.count();
    const enrollmentCount = await prisma.enrollment.count();
    const reviewCount = await prisma.review.count();
    
    console.log(`📁 Modules créés: ${moduleCount}`);
    console.log(`📝 Leçons créées: ${lessonCount}`);
    console.log(`🎓 Inscriptions créées: ${enrollmentCount}`);
    console.log(`⭐ Avis créés: ${reviewCount}`);

    console.log("\n🎉 Seed terminé avec succès !");
    console.log("\n📧 Comptes créateurs créés :");
    createdUsers.forEach(user => {
      console.log(`  • ${user.firstName} ${user.lastName}: ${user.email} / OpenKola2025!`);
    });

  } catch (error) {
    console.error("❌ Erreur lors du seed:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// ========================================
// EXÉCUTION
// ========================================

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });