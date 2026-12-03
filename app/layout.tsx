import type { Metadata } from 'next';
import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AdBanner from '../components/AdBanner';
import CookieConsent from '../components/CookieConsent';
import WhatsAppButton from '../components/WhatsAppButton';
import AnalyticsTracker from '../components/AnalyticsTracker';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mongarage-auto.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Services Auto | Entretien, Pièces & Vente de Véhicules à Abidjan",
    template: "%s | Services Auto Abidjan",
  },
  description:
    "Expert en mécanique automobile à Abidjan Dokui. Vente de pièces détachées et véhicules d'occasion garantis. Prenez rendez-vous en ligne !",
  keywords: [
    "Garage auto Abidjan",
    "Mécanicien Dokui",
    "Pièces détachées Côte d'Ivoire",
    "Vente de voiture Abidjan",
    "Réparation automobile",
    "Véhicules d'occasion Abidjan",
  ],
  authors: [{ name: "Services Auto" }],
  creator: "Services Auto",
  publisher: "Services Auto",
  alternates: {
    canonical: './',
  },
  openGraph: {
    title: "Services Auto - L'excellence Automobile à Abidjan",
    description:
      "Entretien expert, vente de pièces détachées et véhicules d'occasion garantis à Abidjan Dokui.",
    url: SITE_URL,
    siteName: 'Services Auto',
    images: [
      {
        url: '/icon.png',
        width: 800,
        height: 600,
        alt: 'Services Auto - Garage, Pièces Détachées et Vente de Véhicules à Abidjan',
      },
    ],
    locale: 'fr_CI',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Services Auto | Entretien, Pièces & Véhicules à Abidjan",
    description:
      "Expert en mécanique automobile à Abidjan Dokui. Vente de pièces détachées et véhicules d'occasion garantis.",
    images: ['/icon.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    "name": "Services Auto",
    "url": SITE_URL,
    "image": `${SITE_URL}/icon.png`,
    "description":
      "Expert en mécanique automobile à Abidjan Dokui. Vente de pièces détachées et véhicules d'occasion garantis.",
    "telephone": "+2250797112581",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Abidjan",
      "addressRegion": "Dokui",
      "addressCountry": "CI",
    },
    "areaServed": {
      "@type": "City",
      "name": "Abidjan",
    },
    "priceRange": "$$",
  };

  return (
    <html lang="fr">
      <body className="flex flex-col min-h-screen">
        {/* DONNÉES STRUCTURÉES ENTREPRISE LOCALE POUR GOOGLE & IA */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />

        {/* SUIVI ET TRACKING DES VISITES */}
        <AnalyticsTracker />

        {/* BARRE DE NAVIGATION */}
        <Navbar />

        {/* CONTENU PRINCIPAL DE LA PAGE */}
        <main className="flex-grow">
          {children}
        </main>

        {/* BANNIÈRE PUBLICITAIRE */}
        <section className="bg-slate-50 py-4">
          <AdBanner />
        </section>

        {/* PIED DE PAGE */}
        <Footer />

        {/* COMPOSANTS FLOTTANTS ET BANNIÈRE COOKIES */}
        <WhatsAppButton />
        <CookieConsent />
      </body>
    </html>
  );
}