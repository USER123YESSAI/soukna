import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ProductCard from '../components/products/ProductCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import RevealSection from '../components/ui/RevealSection';
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  ShieldCheck,
  Truck,
  MessageSquare,
  Star,
} from 'lucide-react';
import { getCategoryIcon } from '../utils/categoryIcons';

const TESTIMONIALS = [
  {
    name: 'Amina K.',
    city: 'Dakar',
    quote: 'Interface claire, commande passée en deux minutes et vendeur très réactif dans le chat.',
    label: 'Acheteuse vérifiée',
  },
  {
    name: 'Moussa D.',
    city: 'N’Djamena',
    quote: 'J’ai ouvert ma boutique rapidement et je suis toutes mes commandes depuis un seul espace.',
    label: 'Vendeur Soukna',
  },
  {
    name: 'Sarah B.',
    city: 'Lyon',
    quote: 'Sélection soignée et suivi de livraison lisible à chaque étape. Je recommande sans hésiter.',
    label: 'Acheteuse vérifiée',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, user, isSeller, isAdmin } = useAuth();
  const [topProducts, setTopProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      productService.getTopSelling
        ? productService.getTopSelling(8)
        : productService.getAll({ sort: 'popular', per_page: 8 }),
      categoryService.getAll(),
    ])
      .then(([productsRes, categoriesRes]) => {
        setTopProducts(productsRes.data?.data ?? []);
        setCategories(categoriesRes.data?.data ?? categoriesRes.data ?? []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem('heroSearch');
    const q = input?.value?.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  };

  // ── Vue utilisateur connecté ──
  if (isAuthenticated) {
    const dashLink = isAdmin ? '/admin' : isSeller ? '/seller' : '/buyer';
    const dashLabel = isAdmin ? 'Administration' : isSeller ? 'Espace Vendeur' : 'Mon espace';
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-14">
        <section className="bg-[#0f0f0e] text-[#f7f5ec] px-6 py-10 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#cfcfc9] mb-4">
              <span className="w-2 h-2 rounded-full bg-[#e12a12]" />
              Espace connecté Soukna
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[1.05] text-white m-0">
              Bonjour, {user?.name?.split(' ')[0]}.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#c4c4be] leading-relaxed">
              {isAdmin
                ? "Pilotez l'activité de la plateforme, les vendeurs, catégories et commandes."
                : isSeller
                  ? 'Suivez vos ventes, gérez votre catalogue et traitez vos commandes.'
                  : "Découvrez nos nouveautés et suivez l'état de vos commandes."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to={dashLink}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#080808] text-sm font-semibold hover:bg-[#f1f1f1] transition-colors no-underline"
            >
              {dashLabel}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 border border-white/40 text-white text-sm font-semibold hover:border-white transition-colors no-underline"
            >
              Catalogue
            </Link>
          </div>
        </section>

        {categories.length > 0 && (
          <section>
            <div className="flex items-end justify-between gap-4 pb-4 mb-6 border-b border-[#080808]">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.04em] text-[#080808] m-0">
                Catégories
              </h2>
              <Link to="/products" className="inline-flex items-center gap-1 text-sm font-semibold text-[#080808] hover:underline underline-offset-4 no-underline">
                Tout voir <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div
              className="grid gap-3"
              style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}
            >
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category_id=${cat.id}`}
                  className="flex flex-col items-start justify-between gap-6 p-4 border border-[#e0e0dc] bg-white text-[#080808] hover:border-[#080808] hover:bg-[#080808] hover:text-white transition-colors no-underline"
                >
                  <span>{getCategoryIcon(cat.name, 20)}</span>
                  <span className="text-sm font-semibold tracking-tight">{cat.name}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-end justify-between gap-4 pb-4 mb-8 border-b border-[#080808]">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.04em] text-[#080808] m-0">
              Meilleures ventes
            </h2>
            <Link to="/products" className="inline-flex items-center gap-1 text-sm font-semibold text-[#080808] hover:underline underline-offset-4 no-underline">
              Voir le catalogue <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {loading ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
              {topProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} priority={idx < 4} />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ── Landing page publique moderne & épurée ──
  const discounted = topProducts.filter(
    (p) => p.is_on_sale || p.discount_percentage > 0 || (p.effective_price && p.effective_price < p.price)
  );
  const featuredProducts = topProducts.slice(0, 8);
  const dealsCount = discounted.length;

  return (
    <div className="bg-white text-[#080808]">
      {/* ── HERO SPLIT MODERNE & ÉQUILIBRÉ ── */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#f5f5f3] border border-[#e5e5e2] overflow-hidden">
          {/* Colonne gauche : Message clair + recherche + CTA */}
          <div className="lg:col-span-6 flex flex-col justify-center px-6 py-10 sm:px-12 sm:py-14 lg:px-14 lg:py-16">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4d4d4a] mb-5">
              <span className="w-2 h-2 rounded-full bg-[#e12a12]" />
              Marketplace Soukna
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[56px] font-bold tracking-[-0.045em] leading-[1.03] text-[#080808] m-0">
              L&apos;essentiel, sélectionné avec exigence.
            </h1>

            <p className="mt-5 text-[15px] sm:text-base text-[#52524f] leading-relaxed max-w-md">
              Découvrez des produits vérifiés en mode, high-tech et maison — directement auprès de vendeurs de confiance.
            </p>

            {/* Barre de recherche intégrée propre */}
            <form
              onSubmit={handleSearch}
              className="mt-7 flex items-center bg-white border border-[#080808] max-w-md"
            >
              <Search size={17} className="ml-3.5 text-[#626262] shrink-0" aria-hidden="true" />
              <input
                name="heroSearch"
                type="text"
                aria-label="Rechercher un produit"
                placeholder="Rechercher un produit, une marque..."
                className="flex-1 min-w-0 h-11 px-3 text-sm bg-transparent text-[#080808] placeholder-[#737370] outline-none border-none"
              />
              <button
                type="submit"
                className="h-11 px-4 bg-[#080808] hover:bg-[#2c2c2b] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors shrink-0"
              >
                Chercher
              </button>
            </form>

            {/* Actions principales */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#080808] hover:bg-[#2c2c2b] text-white text-sm font-semibold transition-colors no-underline"
              >
                Explorer le catalogue
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-[#cecece] hover:border-[#080808] text-[#080808] text-sm font-semibold transition-colors no-underline"
              >
                Devenir vendeur
              </Link>
            </div>

            {/* Ligne de réassurance sobre */}
            <div className="mt-8 pt-6 border-t border-[#deded9] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#52524f] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#080808]" aria-hidden="true" />
                Paiement sécurisé
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck size={14} className="text-[#080808]" aria-hidden="true" />
                Livraison suivie
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare size={14} className="text-[#080808]" aria-hidden="true" />
                Chat direct vendeur
              </span>
            </div>
          </div>

          {/* Colonne droite : Visuel héro stable & cadré */}
          <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[380px] lg:min-h-[520px] bg-[#141413] overflow-hidden">
            <img
              src="/hero-banner.jpg"
              alt="Sélection Soukna"
              className="absolute inset-0 w-full h-full object-cover object-center"
              loading="eager"
            />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to top, rgba(8,8,8,0.68) 0%, rgba(8,8,8,0.08) 55%, transparent 100%)' }}
            />
            <Link
              to={dealsCount > 0 ? '/products?discount=true' : '/products'}
              className="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-6 sm:right-6 bg-white/95 backdrop-blur-sm p-4 sm:p-5 flex items-center justify-between gap-4 no-underline text-[#080808] hover:bg-white transition-colors"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#e12a12] m-0">
                  {dealsCount > 0 ? `${dealsCount} offres en cours` : 'Nouvelle saison'}
                </p>
                <p className="text-sm sm:text-base font-bold text-[#080808] mt-0.5 m-0">
                  Découvrir la sélection Soukna
                </p>
              </div>
              <span className="w-9 h-9 bg-[#080808] text-white flex items-center justify-center shrink-0">
                <ArrowUpRight size={17} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── CATÉGORIES / UNIVERS ── */}
      {categories.length > 0 && (
        <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 mt-14 sm:mt-16">
          <div className="flex items-end justify-between gap-4 mb-5">
            <h2 className="text-lg sm:text-xl font-bold tracking-[-0.03em] text-[#080808] m-0">
              Explorer par univers
            </h2>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#52524f] hover:text-[#080808] no-underline"
            >
              Toutes les catégories <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div
            className="grid gap-3"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}
          >
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category_id=${cat.id}`}
                className="group flex items-center gap-3 p-4 border border-[#e5e5e2] bg-white text-[#080808] hover:border-[#080808] hover:bg-[#080808] hover:text-white transition-colors no-underline"
              >
                <span className="shrink-0 opacity-80 group-hover:opacity-100">
                  {getCategoryIcon(cat.name, 18)}
                </span>
                <span className="text-sm font-semibold truncate">{cat.name}</span>
              </Link>
            ))}
          </div>
        </RevealSection>
      )}

      {/* ── SÉLECTION DU MOMENT (GRILLE UNIQUE & ÉPURÉE) ── */}
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 mb-8 border-b border-[#080808]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#626262] mb-1 m-0">
              Sélection Soukna
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.04em] text-[#080808] m-0">
              Produits populaires
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#080808] hover:underline underline-offset-4 no-underline"
          >
            Voir tout le catalogue
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="border border-[#e5e5e2] bg-[#f5f5f3] py-16 px-6 text-center">
            <p className="text-sm font-medium text-[#626262] m-0">
              Aucun produit disponible pour le moment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
            {featuredProducts.map((p, idx) => (
              <ProductCard key={p.id} product={p} isFlashSale={Boolean(p.is_on_sale)} priority={idx < 4} />
            ))}
          </div>
        )}
      </RevealSection>

      {/* ── SECTION VENDEUR ÉPURÉE & MODERNE ── */}
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 mt-20 sm:mt-24">
        <div className="bg-[#0f0f0e] text-[#f7f5ec] px-6 py-12 sm:px-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#e12a12] mb-3 m-0">
              Espace Vendeurs
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.04em] leading-[1.06] text-white m-0">
              Lancez votre boutique sur Soukna.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#c4c4be] leading-relaxed max-w-xl">
              Publiez vos articles en quelques minutes, échangez directement avec vos clients et pilotez vos commandes depuis un tableau de bord clair.
            </p>
            <div className="mt-7">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-[#080808] hover:bg-[#f1f1f1] text-sm font-semibold transition-colors no-underline"
              >
                Créer ma boutique gratuitement
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 divide-y divide-white/15 border-t border-b border-white/15">
            {[
              { stat: '0 FCFA', label: "Frais d'ouverture de boutique" },
              { stat: '2 min', label: 'Pour publier votre premier article' },
              { stat: 'Direct', label: 'Messagerie intégrée avec les acheteurs' },
            ].map((item) => (
              <div key={item.label} className="py-4 flex items-baseline justify-between gap-4">
                <span className="text-xl sm:text-2xl font-bold text-white tabular-nums shrink-0">{item.stat}</span>
                <span className="text-xs sm:text-sm text-[#c4c4be] text-right">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* ── AVIS & PREUVE SOCIALE ── */}
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 mb-6 border-b border-[#080808]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#626262] mb-1 m-0">
              Communauté
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.04em] text-[#080808] m-0">
              Ils font confiance à Soukna
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#080808]">
            <Star size={13} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            Expérience pensée pour acheteurs &amp; vendeurs
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border border-[#e5e5e2] divide-y md:divide-y-0 md:divide-x divide-[#e5e5e2] bg-[#f5f5f3]">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="p-6 sm:p-8 m-0 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-1 text-[#080808] mb-4" aria-label="Note 5 sur 5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={13} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="text-[15px] text-[#080808] leading-relaxed m-0">
                  “{t.quote}”
                </blockquote>
              </div>
              <figcaption className="pt-4 border-t border-[#deded9] flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#080808]">{t.name} · {t.city}</span>
                <span className="text-[#626262]">{t.label}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </RevealSection>

      {/* ── GARANTIES / ENGAGEMENTS ── */}
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 mt-14 sm:mt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 border border-[#e5e5e2] divide-y md:divide-y-0 md:divide-x divide-[#e5e5e2]">
          {[
            {
              icon: <ShieldCheck size={20} strokeWidth={1.8} aria-hidden="true" />,
              title: 'Achats protégés',
              desc: 'Des vendeurs vérifiés et un suivi clair à chaque étape de la commande.',
            },
            {
              icon: <Truck size={20} strokeWidth={1.8} aria-hidden="true" />,
              title: 'Expédition suivie',
              desc: 'Consultez en temps réel l’avancement et le statut de chaque livraison.',
            },
            {
              icon: <MessageSquare size={20} strokeWidth={1.8} aria-hidden="true" />,
              title: 'Contact direct',
              desc: 'Posez vos questions directement au vendeur avant ou après votre achat.',
            },
          ].map((feat) => (
            <div key={feat.title} className="p-6 sm:p-8 flex flex-col gap-3">
              <span className="text-[#080808]">{feat.icon}</span>
              <h3 className="text-base font-bold text-[#080808] m-0">{feat.title}</h3>
              <p className="text-sm text-[#626262] leading-relaxed m-0">{feat.desc}</p>
            </div>
          ))}
        </div>
      </RevealSection>
    </div>
  );
}
