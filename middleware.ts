// Middleware disabled for i18n without URL
// import createMiddleware from "next-intl/middleware";
// import { locales, defaultLocale } from "./i18n";

// export default createMiddleware({
//   locales: locales,
//   defaultLocale: defaultLocale,
//   localeDetection: false,
//   localePrefix: "never",
// });

// No middleware for i18n without URL
export default function middleware() {
  // No locale redirection
}

export const config = {
  // No matcher for locales
  matcher: [],
};
