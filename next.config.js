const withNextIntl = require("next-intl/plugin")("./i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuration pour next-intl
  // Désactivé temporairement pour compatibilité Turbopack
  // experimental: {
  //   typedRoutes: true,
  // },
};

module.exports = withNextIntl(nextConfig);
