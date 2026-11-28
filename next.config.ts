import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Evita que `next dev` añada sus reglas para agentes al CLAUDE.md del proyecto.
  agentRules: false,
  poweredByHeader: false,
  // La raíz del proyecto es esta carpeta (evita que Next suba hasta otro package-lock.json del equipo).
  outputFileTracingRoot: __dirname,
  turbopack: { root: __dirname },
  // En el sitio de Netlify de Murallo (MURALLO_SITE=1) la portada lleva directo a la web de Murallo.
  async redirects() {
    return process.env.MURALLO_SITE === '1' ? [{ source: '/', destination: '/escudo', permanent: false }] : [];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        // Renders y vídeos: nombres estables, se regeneran con `npm run media`.
        source: '/media/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
      },
    ];
  },
};

export default nextConfig;
