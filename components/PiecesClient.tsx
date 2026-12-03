"use client";
import { useState, useEffect, useMemo } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import AdBanner from '@/components/AdBanner';

// 📱 NUMÉRO WHATSAPP DU GARAGE (Sans le +)
const WHATSAPP_NUMBER = "2250797112581";

const DEFAULT_CATEGORIES = [
  "Tous",
  "Moteur",
  "Freinage",
  "Éclairage",
  "Carrosserie",
  "Électronique",
];

const formatCategoryLabel = (cat: string) => {
  const clean = cat.trim();
  if (!clean) return "";
  return clean.charAt(0).toUpperCase() + clean.slice(1);
};

export default function PiecesClient({ initialPieces = [] }: { initialPieces: any[] }) {
  const [pieces, setPieces] = useState<any[]>(initialPieces);
  const [catSelectionnee, setCatSelectionnee] = useState("Tous");
  const [loading, setLoading] = useState(initialPieces.length === 0);

  useEffect(() => {
    const q = query(collection(db, "pieces"), orderBy("dateAjout", "desc"));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPieces(data);
        setLoading(false);
      },
      (error) => {
        console.error("Erreur Firestore pieces :", error);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  // Inclut automatiquement les catégories personnalisées présentes sur les pièces
  const categories = useMemo(() => {
    const map = new Map<string, string>();
    DEFAULT_CATEGORIES.forEach((c) => map.set(c.toLowerCase(), c));
    pieces.forEach((p) => {
      const label = formatCategoryLabel(String(p.categorie || ''));
      if (label) {
        map.set(label.toLowerCase(), label);
      }
    });
    return Array.from(map.values());
  }, [pieces]);

  // FILTRE DE CATÉGORIE
  const piecesFiltrees =
    catSelectionnee === "Tous"
      ? pieces
      : pieces.filter((p) => {
          return (
            p.categorie?.toLowerCase().trim() ===
            catSelectionnee.toLowerCase().trim()
          );
        });

  // REDIRECTION WHATSAPP AVEC NOM / DÉSIGNATION, CATÉGORIE ET DÉTAILS DE LA PIÈCE
  const openWhatsApp = (piece: any) => {
    const nomPiece = (piece?.nom || piece?.designation || "Pièce automobile").trim();
    const categoriePiece = (piece?.categorie || "Pièce Auto").trim();
    const detailsDesignation = (piece?.designation || piece?.message || "").trim();
    const prixNum = Number(piece?.prix);

    const lignes = [
      "Bonjour, je souhaite vérifier la disponibilité et obtenir un devis pour cette pièce :",
      `• *Pièce / Désignation* : ${nomPiece}`,
      `• *Catégorie* : ${categoriePiece}`,
    ];

    if (detailsDesignation && detailsDesignation.toLowerCase() !== nomPiece.toLowerCase()) {
      lignes.push(`• *Détails* : ${detailsDesignation}`);
    }
    if (piece?.annee) {
      lignes.push(`• *Année* : ${piece.annee}`);
    }
    if (piece?.km) {
      lignes.push(`• *Kilométrage* : ${piece.km}`);
    }
    if (!Number.isNaN(prixNum) && prixNum > 0) {
      lignes.push(`• *Prix indicatif* : ${prixNum.toLocaleString()} FCFA`);
    }

    const message = lignes.join("\n");
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="bg-slate-50 min-h-screen pt-28 sm:pt-36 pb-20 text-slate-800 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 px-5 md:px-8">
        {/* BARRE LATÉRALE - FILTRES (COMPACTE) & PUB VERTICALE */}
        <aside className="w-full md:w-60 flex-shrink-0 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm sticky top-28">
            <h2 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 mb-4 uppercase tracking-wider">
              Catégories
            </h2>
            <div className="flex flex-row md:flex-col gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCatSelectionnee(cat)}
                  className={`text-left px-3.5 py-2.5 rounded-xl transition-all duration-300 font-bold uppercase text-[11px] tracking-wider whitespace-nowrap shrink-0 ${
                    catSelectionnee.toLowerCase() === cat.toLowerCase()
                      ? "bg-red-600 text-white shadow-md shadow-red-600/20"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-blue-950"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* PUBLICITÉ SIDEBAR VERTICALE SUR ÉCRANS MD/LG */}
          <div className="hidden md:block">
            <AdBanner format="vertical" />
          </div>
        </aside>

        {/* CONTENU PRINCIPAL - GRILLE DES PIÈCES */}
        <main className="flex-1 space-y-8">
          <div>
            <span className="text-red-600 font-extrabold text-xs uppercase tracking-widest block mb-1">
              Pièces Détachées & Accessoires
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 uppercase italic tracking-tight">
              Catalogue <span className="text-blue-950">Pièces Auto</span>
            </h1>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-64 bg-slate-200/60 animate-pulse rounded-2xl"
                ></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {piecesFiltrees.map((piece) => (
                <article
                  key={piece.id}
                  onClick={() => openWhatsApp(piece)}
                  className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-red-600 transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    {/* VISUEL PIÈCE */}
                    <div className="h-36 sm:h-44 bg-slate-100 relative overflow-hidden">
                      <img
                        src={
                          piece.image ||
                          "https://images.unsplash.com/photo-1486006920555-c77dcf18193c?auto=format&fit=crop&q=80"
                        }
                        alt={piece.nom || piece.designation || "Pièce auto"}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1486006920555-c77dcf18193c?auto=format&fit=crop&q=80';
                        }}
                      />
                      {piece.stock && (
                        <span className="absolute top-2.5 right-2.5 bg-blue-950/90 backdrop-blur-md text-white px-2.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wider shadow-sm">
                          Stock: {piece.stock}
                        </span>
                      )}
                    </div>

                    {/* INFORMATIONS COMPACTES */}
                    <div className="p-4 sm:p-5">
                      <span className="text-[10px] font-extrabold text-red-600 uppercase tracking-widest block mb-1">
                        {piece.categorie || "Pièce Auto"}
                      </span>
                      <h2 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-blue-950 transition line-clamp-2 leading-snug">
                        {piece.nom || piece.designation}
                      </h2>
                      {Number(piece.prix) > 0 && (
                        <p className="text-xs font-black text-red-600 mt-1.5">
                          {Number(piece.prix).toLocaleString()} FCFA
                        </p>
                      )}
                    </div>
                  </div>

                  {/* BOUTON WHATSAPP ÉLÉGANT EN BAS */}
                  <div className="p-4 sm:p-5 pt-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openWhatsApp(piece);
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 px-3 rounded-xl transition-all duration-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
                    >
                      <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
                      </svg>
                      <span className="truncate">Commander / WhatsApp</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* ÉTAT VIDE */}
          {!loading && piecesFiltrees.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 p-6">
              <p className="text-slate-500 font-bold uppercase text-xs tracking-wider">
                Aucune pièce disponible dans la catégorie "{catSelectionnee}" pour le moment.
              </p>
            </div>
          )}

          {/* BANNIÈRE PUBLICITAIRE HORIZONTALE EN BAS DE CATALOGUE */}
          <div className="pt-6">
            <AdBanner format="horizontal" />
          </div>
        </main>
      </div>
    </div>
  );
}