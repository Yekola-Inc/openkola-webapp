/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuration pour next-intl sans URL
  // Pas de plugin next-intl nécessaire
  
  // Configuration pour le déploiement
  output: 'standalone',
  
  // Fix workspace root warning
  outputFileTracingRoot: process.cwd(),
  
  // Optimisations pour la production
  // swcMinify est activé par défaut dans Next.js 15
  
  // Configuration des images (si nécessaire)
  images: {
    domains: [
      'staging-openkola.s3.amazonaws.com', 
      'staging-openkola.s3.us-east-1.amazonaws.com',
      'images.unsplash.com',
      'images.pexels.com',
      'commondatastorage.googleapis.com',
      'sample-videos.com'
    ],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  
  // Configuration des headers de sécurité
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(self), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https:",
              "font-src 'self'",
              "connect-src 'self' https: wss: ws: ws://localhost:8080 wss://localhost:8080 wss://openkola-ai-mock-939269391008.us-east1.run.app wss://*.run.app",
              "media-src 'self' https:",
              "frame-src 'none'",
            ].join('; '),
          },
        ],
      },
    ];
  },
  
  // Variables d'environnement exposées au frontend
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
};

export default nextConfig;
