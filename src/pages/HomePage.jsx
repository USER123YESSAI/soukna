import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ProductCard from '../components/products/ProductCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ProductImage from '../components/ui/ProductImage';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export default function HomePage() {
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

  // ── Vue connectée (thème sombre cohérent avec la maquette) ──
  if (isAuthenticated) {
    const dashLink = isAdmin ? '/admin' : isSeller ? '/seller' : '/buyer';
    const dashLabel = isAdmin ? 'Administration' : isSeller ? 'Espace Vendeur' : 'Mon espace';
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12 bg-black text-white">
        <section className="rounded-[28px] bg-[#0e0e0f] border border-[#222226] px-7 py-10 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#18181b] border border-[#2c2c30] text-xs font-medium text-[#d4d4d8] mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff6b4a]" />
              Espace connecté Soukna
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[1.06] text-white m-0">
              Bonjour, <span style={{ color: '#ff6b4a' }}>{user?.name?.split(' ')[0]}.</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#9a9a9f] leading-relaxed">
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
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black text-sm font-semibold hover:bg-[#e5e5e5] transition-colors no-underline"
            >
              {dashLabel}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#18181b] border border-[#2e2e32] text-white text-sm font-semibold hover:border-[#4c4c52] transition-colors no-underline"
            >
              Catalogue
            </Link>
          </div>
        </section>

        {categories.length > 0 && (
          <section className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category_id=${cat.id}`}
                className="flex items-center justify-between px-5 py-4 rounded-2xl bg-[#0c0c0e] border border-[#222226] text-white hover:border-[#48484f] transition-colors no-underline"
              >
                <span className="text-sm font-medium">{cat.name}</span>
                <ArrowUpRight size={15} className="text-[#9a9a9f]" aria-hidden="true" />
              </Link>
            ))}
          </section>
        )}

        <section>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-white mb-6 m-0">
            Populaires en ce moment
          </h2>
          {loading ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10">
              {topProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} variant="dark" priority={idx < 4} />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ── Landing page publique (Dark Mode Bento fidèle à la maquette) ──
  const heroMain = topProducts[2] || topProducts[0] || null;
  const heroLeft = topProducts[1] || topProducts[0] || null;
  const heroRight = topProducts[3] || topProducts[1] || null;
  const popularProducts = topProducts.slice(0, 4);

  return (
    <div className="bg-black text-white min-h-screen pb-14">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-10 sm:space-y-14">
        {/* ── HERO BENTO ── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Carte Hero Gauche */}
          <div className="lg:col-span-7 rounded-[28px] bg-[#0e0e0f] border border-[#222226] px-7 py-10 sm:px-12 sm:py-16 flex flex-col justify-center">
            <div>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#161618] border border-[#2a2a2e] text-xs font-medium text-[#d4d4d8] mb-7">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ff6b4a]" />
                Nouvelle saison
              </span>

              <h1 className="text-4xl sm:text-6xl xl:text-[64px] font-bold tracking-[-0.045em] leading-[1.03] text-white m-0">
                L&apos;essentiel,
                <br />
                sélectionné avec
                <br />
                <span style={{ color: '#ff6b4a' }}>exigence.</span>
              </h1>

              <p className="mt-6 text-[15px] sm:text-base text-[#9a9a9f] leading-relaxed max-w-md m-0">
                Mode, high-tech et maison, directement auprès de vendeurs de confiance.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#e5e5e5] text-black text-sm font-semibold transition-colors no-underline"
                >
                  Explorer le catalogue
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1a1a1d] hover:bg-[#242428] border border-[#2e2e32] text-white text-sm font-semibold transition-colors no-underline"
                >
                  Devenir vendeur
                </Link>
              </div>
            </div>
          </div>

          {/* Bento Photos Droite (3 visuels dynamiques arrondis) */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <Link
              to={heroMain ? `/products/${heroMain.id}` : '/products'}
              className="col-span-2 relative overflow-hidden rounded-[24px] bg-[#161618] min-h-[240px] sm:min-h-[300px] block group"
            >
              <ProductImage
                src={heroMain?.image}
                alt={heroMain?.title || 'Sélection Soukna'}
                priority
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%', borderRadius: 24 }}
              />
            </Link>

            <Link
              to={heroLeft ? `/products/${heroLeft.id}` : '/products'}
              className="relative overflow-hidden rounded-[24px] bg-white min-h-[160px] sm:min-h-[200px] block"
            >
              <ProductImage
                src={heroLeft?.image}
                alt={heroLeft?.title || 'Produit vedette'}
                priority
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 24 }}
              />
            </Link>

            <Link
              to={heroRight ? `/products/${heroRight.id}` : '/products'}
              className="relative overflow-hidden rounded-[24px] bg-[#161618] min-h-[160px] sm:min-h-[200px] block"
            >
              <ProductImage
                src={heroRight?.image}
                alt={heroRight?.title || 'Nouveauté'}
                priority
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 24 }}
              />
            </Link>
          </div>
        </section>

        {/* ── RANGÉE DE CATÉGORIES ── */}
        {categories.length > 0 && (
          <section
            aria-label="Catégories"
            className="grid gap-3.5"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}
          >
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category_id=${cat.id}`}
                className="flex items-center justify-between px-5 py-4 rounded-2xl bg-[#0c0c0e] border border-[#222226] text-white hover:border-[#52525b] hover:bg-[#131316] transition-colors no-underline"
              >
                <span className="text-sm font-medium">{cat.name}</span>
                <ArrowUpRight size={15} className="text-[#9a9a9f]" aria-hidden="true" />
              </Link>
            ))}
          </section>
        )}

        {/* ── POPULAIRES EN CE MOMENT ── */}
        <section className="pt-2">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.035em] text-white m-0">
              Populaires en ce moment
            </h2>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9a9a9f] hover:text-white transition-colors no-underline"
            >
              Tout voir <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner size="lg" />
            </div>
          ) : popularProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#222226] bg-[#0e0e0f] py-16 px-6 text-center">
              <p className="text-sm text-[#9a9a9f] m-0">Aucun produit disponible pour le moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-5">
              {popularProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} variant="dark" isFlashSale={Boolean(p.is_on_sale)} priority={idx < 4} />
              ))}
            </div>
          )}
        </section>

        {/* ── CARTE VENDEUR SOMBRE ── */}
        <section className="rounded-[28px] bg-[#0e0e0f] border border-[#222226] px-7 py-10 sm:px-12 sm:py-14">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.04em] text-white m-0">
            Lancez votre boutique sur Soukna.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#9a9a9f] max-w-xl m-0">
            Publiez vos articles, échangez avec vos clients et suivez vos commandes.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { stat: '0 FCFA', label: "Frais d'ouverture de boutique" },
              { stat: '2 min', label: 'Pour publier votre premier article' },
              { stat: 'Direct', label: 'Messagerie avec les acheteurs' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-[#141416] border border-[#26262a] px-6 py-5"
              >
                <div className="text-2xl sm:text-[26px] font-bold text-white tabular-nums">
                  {item.stat}
                </div>
                <div className="mt-1 text-xs sm:text-sm text-[#8e8e93]">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#e5e5e5] text-black text-sm font-semibold transition-colors no-underline"
            >
              Créer ma boutique
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
