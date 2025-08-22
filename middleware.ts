import createMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "./i18n";

export default createMiddleware({
  // Liste des locales supportées
  locales: locales,

  // Locale par défaut
  defaultLocale: defaultLocale,

  // Désactiver la détection automatique de locale
  localeDetection: false,

  // Rediriger vers la locale par défaut si aucune locale n'est spécifiée
  localePrefix: "always",
});

export const config = {
  // Matcher pour toutes les routes sauf les assets statiques
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
