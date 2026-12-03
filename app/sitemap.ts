import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mongarage-auto.com').replace(/\/+$/, '');

// Revalide le sitemap toutes les 3600 secondes (1 heure)
export const revalidate = 3600;

interface FirestoreDocument {
  name?: string;
  updateTime?: string;
  fields?: {
    dateAjout?: {
      timestampValue?: string;
    };
  };
}

function toValidDate(rawDate?: string): Date {
  if (!rawDate) return new Date();
  const parsed = new Date(rawDate);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

async function fetchCollectionEntries(
  collectionName: 'vehicules' | 'pieces',
  basePath: '/vehicules' | '/pieces',
  priority: number
): Promise<MetadataRoute.Sitemap> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return [];

  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collectionName}?pageSize=100`;
    const res = await fetch(endpoint, {
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      console.warn(`Sitemap Firestore ${collectionName} statut ${res.status}`);
      return [];
    }

    const json = await res.json();
    const documents: FirestoreDocument[] = Array.isArray(json.documents) ? json.documents : [];

    return documents
      .map((doc) => {
        const docId = doc.name?.split('/').pop();
        if (!docId) return null;

        const lastMod = toValidDate(
          doc.fields?.dateAjout?.timestampValue || doc.updateTime
        );

        return {
          url: `${SITE_URL}${basePath}?item=${encodeURIComponent(docId)}`,
          lastModified: lastMod,
          changeFrequency: 'daily' as const,
          priority,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  } catch (error) {
    console.error(`Erreur récupération sitemap Firestore (${collectionName}):`, error);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/vehicules`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/pieces`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];

  const [vehiculesEntries, piecesEntries] = await Promise.all([
    fetchCollectionEntries('vehicules', '/vehicules', 0.8),
    fetchCollectionEntries('pieces', '/pieces', 0.8),
  ]);

  return [...staticRoutes, ...vehiculesEntries, ...piecesEntries];
}