// Middleware désactivé pour i18n sans URL
// import createMiddleware from "next-intl/middleware";
// import { locales, defaultLocale } from "./i18n";

// export default createMiddleware({
//   locales: locales,
//   defaultLocale: defaultLocale,
//   localeDetection: false,
//   localePrefix: "never",
// });

// Pas de middleware pour i18n sans URL
export default function middleware() {
  // Pas de redirection de locale
}

export const config = {
  // Pas de matcher pour les locales
  matcher: [],
};
