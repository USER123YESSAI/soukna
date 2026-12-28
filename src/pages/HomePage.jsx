import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ProductCard from '../components/products/ProductCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ProductImage from '../components/ui/ProductImage';
import { ArrowRight, ArrowUpRight, MessageSquare, MapPin, ShieldCheck } from 'lucide-react';

export default function HomePage() {
  const { isAuthenticated, user, isSeller, isAdmin } = useAuth();
  const { isDark } = useTheme();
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

  const surfaceStyle = {
    background: 'var(--surface)',
    border: '1px solid var(--border-color)',
    color: 'var(--fg)',
  };

  const statCardStyle = {
    background: 'var(--surface-alt)',
    border: '1px solid var(--border-color)',
  };

  const primaryPillStyle = {
    background: 'var(--pill-bg)',
    color: 'var(--pill-fg)',
  };

  const secondaryPillStyle = {
    background: 'var(--surface-alt)',
    border: '1px solid var(--border-color)',
    color: 'var(--fg)',
  };

  // ── Vue connectée (thème dynamique Light / Dark) ──
  if (isAuthenticated) {
    const dashLink = isAdmin ? '/admin' : isSeller ? '/seller' : '/buyer';
    const dashLabel = isAdmin ? 'Administration' : isSeller ? 'Espace Vendeur' : 'Mon espace';
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        <section
          className="rounded-[28px] px-7 py-10 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8"
          style={surfaceStyle}
        >
          <div className="max-w-xl">
            <span
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium mb-5"
              style={statCardStyle}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent-coral)' }} />
              Espace connecté Soukna
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-[1.06] m-0" style={{ color: 'var(--fg)' }}>
              Bonjour, <span style={{ color: 'var(--accent-coral)' }}>{user?.name?.split(' ')[0]}.</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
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
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 no-underline"
              style={primaryPillStyle}
            >
              {dashLabel}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-colors no-underline"
              style={secondaryPillStyle}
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
                className="flex items-center justify-between px-5 py-4 rounded-2xl transition-colors no-underline"
                style={surfaceStyle}
              >
                <span className="text-sm font-medium">{cat.name}</span>
                <ArrowUpRight size={15} style={{ color: 'var(--fg-muted)' }} aria-hidden="true" />
              </Link>
            ))}
          </section>
        )}

        <section>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] mb-6 m-0" style={{ color: 'var(--fg)' }}>
            Populaires en ce moment
          </h2>
          {loading ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10">
              {topProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} variant={isDark ? 'dark' : 'light'} priority={idx < 4} />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ── Landing page publique (Bento adaptatif Dark / Light) ──
  const heroMain = topProducts[2] || topProducts[0] || null;
  const heroLeft = topProducts[1] || topProducts[0] || null;
  const heroRight = topProducts[3] || topProducts[1] || null;
  const popularProducts = topProducts.slice(0, 4);

  return (
    <div className="min-h-screen pb-14" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-10 sm:space-y-14">
        {/* ── HERO BENTO ── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div
            className="lg:col-span-7 self-start rounded-[24px] px-6 py-7 sm:px-9 sm:py-9 flex flex-col justify-center"
            style={surfaceStyle}
          >
            <div>
              <span
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-4"
                style={statCardStyle}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent-coral)' }} />
                Neuf &amp; Occasion · Tchad
              </span>

              <h1 className="text-3xl sm:text-5xl xl:text-[52px] font-bold tracking-[-0.04em] leading-[1.05] m-0" style={{ color: 'var(--fg)' }}>
                Achetez local.
                <br />
                Livrez comme
                <br />
                <span style={{ color: 'var(--accent-coral)' }}>vous voulez.</span>
              </h1>

              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed max-w-md m-0" style={{ color: 'var(--fg-muted)' }}>
                Produits neufs ou d&apos;occasion partout au Tchad. Discutez avec le vendeur, convenez du lieu et payez à la livraison.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 no-underline"
                  style={primaryPillStyle}
                >
                  Explorer le catalogue
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors no-underline"
                  style={secondaryPillStyle}
                >
                  Devenir vendeur
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <Link
              to={heroMain ? `/products/${heroMain.id}` : '/products'}
              className="col-span-2 relative overflow-hidden rounded-[24px] min-h-[240px] sm:min-h-[300px] block"
              style={{ background: 'var(--surface-alt)' }}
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
              className="relative overflow-hidden rounded-[24px] min-h-[160px] sm:min-h-[200px] block"
              style={{ background: 'var(--surface-alt)' }}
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
                className="flex items-center justify-between px-5 py-4 rounded-2xl transition-opacity hover:opacity-85 no-underline"
                style={surfaceStyle}
              >
                <span className="text-sm font-medium">{cat.name}</span>
                <ArrowUpRight size={15} style={{ color: 'var(--fg-muted)' }} aria-hidden="true" />
              </Link>
            ))}
          </section>
        )}

        {/* ── POPULAIRES EN CE MOMENT ── */}
        <section className="pt-2">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.035em] m-0" style={{ color: 'var(--fg)' }}>
              Populaires en ce moment
            </h2>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors no-underline"
              style={{ color: 'var(--fg-muted)' }}
            >
              Tout voir <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner size="lg" />
            </div>
          ) : popularProducts.length === 0 ? (
            <div className="rounded-2xl py-16 px-6 text-center" style={surfaceStyle}>
              <p className="text-sm m-0" style={{ color: 'var(--fg-muted)' }}>Aucun produit disponible pour le moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-5">
              {popularProducts.map((p, idx) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  variant={isDark ? 'dark' : 'light'}
                  isFlashSale={Boolean(p.is_on_sale)}
                  priority={idx < 4}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── FONCTIONNALITÉS ── */}
        <section id="fonctionnalites" className="scroll-mt-24 pt-2">
          <div className="mb-6">
            <span className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent-coral)' }}>
              Fonctionnalités
            </span>
            <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.035em] mt-1 m-0" style={{ color: 'var(--fg)' }}>
              Pensé pour le commerce local
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                icon: <MessageSquare size={20} strokeWidth={1.9} aria-hidden="true" />,
                title: 'Chat intégré direct',
                desc: 'Négociez le prix, la disponibilité et les frais de livraison directement avec le vendeur.',
              },
              {
                icon: <MapPin size={20} strokeWidth={1.9} aria-hidden="true" />,
                title: 'Livraison flexible',
                desc: 'Remise en main propre, livraison au quartier ou coursier moto-taxi : vous choisissez.',
              },
              {
                icon: <ShieldCheck size={20} strokeWidth={1.9} aria-hidden="true" />,
                title: 'Paiement adapté',
                desc: 'Réglez en espèces à la livraison, via Airtel Money ou Moov Money en toute simplicité.',
              },
            ].map((feat) => (
              <div key={feat.title} className="rounded-[24px] p-6 sm:p-7 flex flex-col gap-3" style={surfaceStyle}>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ ...statCardStyle, color: 'var(--accent-coral)' }}
                >
                  {feat.icon}
                </div>
                <h3 className="text-lg font-bold m-0" style={{ color: 'var(--fg)' }}>{feat.title}</h3>
                <p className="text-sm leading-relaxed m-0" style={{ color: 'var(--fg-muted)' }}>{feat.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── COMMENT ÇA MARCHE ── */}
        <section id="comment-ca-marche" className="scroll-mt-24 pt-2">
          <div className="mb-6">
            <span className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent-coral)' }}>
              Simple &amp; rapide
            </span>
            <h2 className="text-2xl sm:text-[32px] font-bold tracking-[-0.035em] mt-1 m-0" style={{ color: 'var(--fg)' }}>
              Comment ça marche ?
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: '01', title: 'Trouvez ou publiez', desc: 'Parcourez le catalogue près de chez vous ou ajoutez vos produits en 2 minutes.' },
              { step: '02', title: 'Discutez par chat', desc: 'Utilisez les messages rapides pour convenir du lieu, de l’heure et de la livraison.' },
              { step: '03', title: 'Remettez & payez', desc: 'Vérifiez l’article sur place et payez en espèces, Airtel Money ou Moov Money.' },
            ].map((item) => (
              <div key={item.step} className="rounded-[24px] p-6 sm:p-7" style={statCardStyle}>
                <span className="text-xs font-bold tracking-[0.1em] tabular-nums" style={{ color: 'var(--accent-coral)' }}>
                  ÉTAPE {item.step}
                </span>
                <h3 className="text-lg font-bold mt-2 mb-1.5 m-0" style={{ color: 'var(--fg)' }}>{item.title}</h3>
                <p className="text-sm leading-relaxed m-0" style={{ color: 'var(--fg-muted)' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── CARTES ACHETEURS & VENDEURS ── */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Espace Acheteurs */}
          <div className="rounded-[28px] px-7 py-10 sm:px-10 sm:py-12 flex flex-col justify-between" style={surfaceStyle}>
            <div>
              <span
                className="inline-block text-xs font-semibold uppercase tracking-[0.12em] mb-3"
                style={{ color: 'var(--accent-coral)' }}
              >
                Espace Acheteurs
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.04em] m-0" style={{ color: 'var(--fg)' }}>
                Achetez sans stress, près de chez vous.
              </h2>
              <p className="mt-3 text-sm sm:text-base m-0" style={{ color: 'var(--fg-muted)' }}>
                Produits neufs ou d&apos;occasion : comparez, discutez avec le vendeur et vérifiez avant de payer.
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { stat: 'Prix clair', label: 'Comparez & négociez avant achat' },
                  { stat: 'Zéro risque', label: 'Payez après vérification' },
                  { stat: 'Local', label: 'Remise dans votre quartier' },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl px-4 py-4" style={statCardStyle}>
                    <div className="text-base sm:text-lg font-bold" style={{ color: 'var(--fg)' }}>
                      {item.stat}
                    </div>
                    <div className="mt-1 text-xs" style={{ color: 'var(--fg-muted)' }}>
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 no-underline"
                style={primaryPillStyle}
              >
                Parcourir le catalogue
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold transition-colors no-underline"
                style={secondaryPillStyle}
              >
                Créer un compte
              </Link>
            </div>
          </div>

          {/* Espace Vendeurs */}
          <div className="rounded-[28px] px-7 py-10 sm:px-10 sm:py-12 flex flex-col justify-between" style={surfaceStyle}>
            <div>
              <span
                className="inline-block text-xs font-semibold uppercase tracking-[0.12em] mb-3"
                style={{ color: 'var(--accent-coral)' }}
              >
                Espace Vendeurs
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.04em] m-0" style={{ color: 'var(--fg)' }}>
                Vendez simplement sur Soukna.
              </h2>
              <p className="mt-3 text-sm sm:text-base m-0" style={{ color: 'var(--fg-muted)' }}>
                Vendez vos produits neufs ou ce que vous n&apos;utilisez plus en 2 minutes, et encaissez directement.
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { stat: '0 FCFA', label: 'Pour ouvrir votre boutique' },
                  { stat: '100 % direct', label: 'Échangez par chat avec vos clients' },
                  { stat: 'À votre façon', label: 'Cash, Airtel Money ou Moov Money' },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl px-4 py-4" style={statCardStyle}>
                    <div className="text-base sm:text-lg font-bold tabular-nums" style={{ color: 'var(--fg)' }}>
                      {item.stat}
                    </div>
                    <div className="mt-1 text-xs" style={{ color: 'var(--fg-muted)' }}>
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 no-underline"
                style={primaryPillStyle}
              >
                Créer ma boutique
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
