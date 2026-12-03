import VehiculesClient from '@/components/VehiculesClient';
import type { Metadata } from 'next';

// Revalide le cache toutes les 60 secondes pour que les IA voient toujours les nouveaux véhicules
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

// Convertit un document Firestore REST en objet JS standard sérialisable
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

async function getVehiculesServer() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return [];

  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/vehicules?pageSize=100`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) return [];
    const json = await res.json();

    return (json.documents || []).map((doc: any) => {
      const id = doc.name.split('/').pop();
      const fields: Record<string, any> = {};
      for (const [key, value] of Object.entries(doc.fields || {})) {
        fields[key] = parseFirestoreValue(value);
      }
      return { id, ...fields };
    });
  } catch (error) {
    console.error("Erreur fetch SSR Firestore:", error);
    return [];
  }
}

export default async function VehiculesPage() {
  const initialVoitures = await getVehiculesServer();

  // Données structurées JSON-LD (Schema.org) lues directement par les IA et Google
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Catalogue des véhicules disponibles",
    "numberOfItems": initialVoitures.length,
    "itemListElement": initialVoitures.map((auto: any, index: number) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Car",
        "name": auto.nom || `${auto.marque || ''} ${auto.modele || 'Véhicule'}`.trim(),
        "brand": auto.marque || undefined,
        "vehicleModelDate": auto.annee || undefined,
        "mileageFromOdometer": auto.km
          ? { "@type": "QuantitativeValue", "value": Number(auto.km), "unitCode": "KMT" }
          : undefined,
        "fuelType": auto.carburant || auto.categorie || undefined,
        "image": auto.image || undefined,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "XOF",
          "price": Number(auto.prix) || 0,
          "availability": "https://schema.org/InStock",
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
      <VehiculesClient initialVoitures={initialVoitures} />
    </>
  );
}