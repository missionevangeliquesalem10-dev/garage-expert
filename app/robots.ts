import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mongarage-auto.com').replace(/\/+$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/vehicules', '/pieces'],
        disallow: ['/admin', '/api', '/login'],
      },
      {
        userAgent: 'GPTBot',
        allow: ['/', '/vehicules', '/pieces'],
        disallow: ['/admin', '/api'],
      },
      {
        userAgent: 'ClaudeBot',
        allow: ['/', '/vehicules', '/pieces'],
        disallow: ['/admin', '/api'],
      },
      {
        userAgent: 'PerplexityBot',
        allow: ['/', '/vehicules', '/pieces'],
        disallow: ['/admin', '/api'],
      },
      {
        userAgent: 'Google-Extended',
        allow: ['/', '/vehicules', '/pieces'],
        disallow: ['/admin', '/api'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}