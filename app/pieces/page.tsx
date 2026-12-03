import PiecesClient from '@/components/PiecesClient';

import type { Metadata } from 'next';

export const revalidate = 60;


// pour le SEO 
export const metadata: Metadata = {
  title: 'Parc Automobile & Véhicules d’Occasion',
  description:
    'Consultez nos véhicules disponibles, prix en FCFA, kilométrage et années. Réservation directe sur WhatsApp.',
  openGraph: {
    title: 'Parc Automobile & Véhicules d’Occasion',
    description:
      'Découvrez notre sélection de véhicules et demandez votre réservation sur WhatsApp.',
    type: 'website',
  },
};


function parseFirestoreValue(val: any): any {
  if (!val) return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return val.booleanValue;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map(parseFirestoreValue);
  }
  if ('mapValue' in val) {
    const obj: Record<string, any> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      obj[k] = parseFirestoreValue(v);
    }
    return obj;
  }
  return null;
}

async function getPiecesServer() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return [];

  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/pieces?pageSize=100`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) return [];
    const json = await res.json();

    const items = (json.documents || []).map((doc: any) => {
      const id = doc.name.split('/').pop();
      const fields: Record<string, any> = {};
      for (const [key, value] of Object.entries(doc.fields || {})) {
        fields[key] = parseFirestoreValue(value);
      }
      return { id, ...fields };
    });

    // Tri décroissant par dateAjout si présent
    items.sort((a: any, b: any) => {
      const timeA = a.dateAjout ? new Date(a.dateAjout).getTime() : 0;
      const timeB = b.dateAjout ? new Date(b.dateAjout).getTime() : 0;
      return timeB - timeA;
    });

    return items;
  } catch (error) {
    console.error("Erreur fetch SSR Firestore pieces:", error);
    return [];
  }
}

export default async function PiecesPage() {
  const initialPieces = await getPiecesServer();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Catalogue des pièces détachées automobiles",
    "numberOfItems": initialPieces.length,
    "itemListElement": initialPieces.map((piece: any, index: number) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": piece.nom || "Pièce automobile",
        "category": piece.categorie || "Pièce auto",
        "image": piece.image || undefined,
        "description": piece.message || undefined,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "XOF",
          "price": Number(piece.prix) || 0,
          "availability":
            Number(piece.stock) > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/PreOrder",
        },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PiecesClient initialPieces={initialPieces} />
    </>
  );
}