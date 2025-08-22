import { getRequestConfig } from "next-intl/server";
import { locales, defaultLocale } from "../i18n";

export default getRequestConfig(async ({ locale }) => {
  // Vérifier que la locale est supportée
  if (!locales.includes(locale as any)) {
    return {
      messages: (await import(`../messages/${defaultLocale}.json`)).default,
      timeZone: "Europe/Paris",
      now: new Date(),
    };
  }

  return {
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: "Europe/Paris",
    now: new Date(),
  };
});
