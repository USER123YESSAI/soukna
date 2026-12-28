import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ProductCard from '../components/products/ProductCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { ArrowUpRight, Search } from 'lucide-react';
import { getCategoryIcon } from '../utils/categoryIcons';
import { resolveMediaUrl } from '../services/api';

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

  // ── Espace connecté (style éditorial monochrome) ──
  if (isAuthenticated) {
    const dashLink = isAdmin ? '/admin' : isSeller ? '/seller' : '/buyer';
    const dashLabel = isAdmin ? 'Administration' : isSeller ? 'Espace Vendeur' : 'Mon espace';
    return (
      <div className="ed-shell" style={{ paddingTop: 'clamp(16px, 2vw, 32px)' }}>
        <section
          style={{
            background: '#10100f',
            color: '#f7f5ec',
            padding: 'clamp(32px, 5vw, 68px) clamp(24px, 4vw, 56px)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 28,
          }}
        >
          <div style={{ maxWidth: 640 }}>
            <div style={{ display: 'flex', alignItems: 'center', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 18 }}>
              <span className="ed-sun" />
              Espace connecté Soukna
            </div>
            <h1 className="ed-display" style={{ fontSize: 'clamp(36px, 5.2vw, 76px)', color: '#f7f5ec' }}>
              Bonjour, {user?.name?.split(' ')[0]}.
            </h1>
            <p style={{ margin: '18px 0 0', fontSize: 'clamp(15px, 1.2vw, 18px)', color: '#d4d4d0', maxWidth: 520, lineHeight: 1.5 }}>
              {isAdmin
                ? "Pilotez l'activité de la plateforme, les vendeurs, catégories et commandes."
                : isSeller
                  ? "Suivez vos ventes, gérez votre catalogue et traitez vos commandes."
                  : "Découvrez nos nouveautés et suivez l'état de vos commandes."}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to={dashLink} className="figma-btn-white" style={{ borderColor: '#f7f5ec', background: '#f7f5ec', color: '#080808' }}>
              <span>{dashLabel}</span>
              <ArrowUpRight size={16} />
            </Link>
            <Link to="/products" className="figma-btn-dark" style={{ borderColor: '#f7f5ec', background: 'transparent', color: '#f7f5ec' }}>
              Catalogue
            </Link>
          </div>
        </section>

        {categories.length > 0 && (
          <section className="ed-section">
            <div className="ed-section-heading">
              <h2>Catégories</h2>
              <Link to="/products" className="ed-arrow">
                <span>Tout voir ({categories.length})</span>
                <ArrowUpRight size={18} />
              </Link>
            </div>
            <div className="ed-categories-grid">
              {categories.slice(0, 8).map((cat) => (
                <Link key={cat.id} to={`/products?category_id=${cat.id}`} className="ed-category-cell">
                  <span style={{ opacity: 0.85 }}>{getCategoryIcon(cat.name, 22)}</span>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span>{cat.name}</span>
                    <ArrowUpRight size={15} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="ed-section">
          <div className="ed-section-heading">
            <h2>Meilleures ventes</h2>
            <Link to="/products" className="ed-arrow">
              <span>Voir le catalogue</span>
              <ArrowUpRight size={18} />
            </Link>
          </div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="ed-grid">
              {topProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} priority={idx < 4} />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ── Page publique éditoriale (template OUTNOON adapté à SOUKNA) ──
  const discounted = topProducts.filter(
    (p) => p.is_on_sale || p.discount_percentage > 0 || (p.effective_price && p.effective_price < p.price)
  );
  const flashList = discounted.length > 0 ? discounted.slice(0, 4) : topProducts.slice(0, 4);
  const popularList = topProducts.slice(0, 8);

  const leftHeroImg = resolveMediaUrl(topProducts[0]?.image) || '/hero-banner.jpg';
  const rightHeroImg = resolveMediaUrl(topProducts[1]?.image) || '/hero-banner.jpg';
  const posterImg = resolveMediaUrl(topProducts[2]?.image) || '/hero-banner.jpg';

  return (
    <div style={{ background: 'var(--paper)', color: 'var(--ink)' }}>
      {/* ── COVER MASTHEAD (Wordmark plein écran) ── */}
      <section className="ed-shell ed-cover">
        <h1 className="sr-only">Soukna — Marketplace</h1>
        <img
          src="/soukna-wordmark.svg"
          alt="SOUKNA"
          className="ed-wordmark"
          width="1320"
          height="200"
        />
        <p className="ed-cover-intro">
          La marketplace multi-vendeurs moderne. Mode, high-tech &amp; essentiels sélectionnés avec exigence.
        </p>

        {/* Recherche éditoriale épurée */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const input = e.currentTarget.elements.namedItem('heroSearch');
            if (input && input.value.trim()) {
              navigate(`/products?search=${encodeURIComponent(input.value.trim())}`);
            } else {
              navigate('/products');
            }
          }}
          style={{
            maxWidth: 540,
            margin: '20px auto 0',
            display: 'flex',
            alignItems: 'center',
            borderBottom: '1px solid var(--ink)',
            gap: 10,
            paddingBottom: 6,
          }}
        >
          <Search size={18} strokeWidth={1.8} aria-hidden="true" />
          <input
            name="heroSearch"
            type="text"
            aria-label="Rechercher un produit"
            placeholder="Rechercher un produit, une marque, une catégorie..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: 15,
              background: 'transparent',
              color: 'var(--ink)',
              padding: '6px 0',
            }}
          />
          <button
            type="submit"
            style={{
              background: 'none',
              border: 'none',
              fontSize: 13.5,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              cursor: 'pointer',
              padding: '6px 2px',
              color: 'var(--ink)',
            }}
          >
            Chercher ↗
          </button>
        </form>

        {/* Dual Split Editorial Portraits */}
        <div className="ed-pair">
          <Link to="/products" className="ed-portrait">
            <img src={leftHeroImg} alt="Explorer le catalogue Soukna" loading="eager" />
            <span className="ed-portrait-label">
              Catalogue
              <ArrowUpRight strokeWidth={2.2} />
            </span>
          </Link>
          <Link to="/products?discount=true" className="ed-portrait">
            <img src={rightHeroImg} alt="Découvrir les promotions" loading="eager" />
            <span className="ed-portrait-label">
              Promos
              <ArrowUpRight strokeWidth={2.2} />
            </span>
          </Link>
        </div>

        <div className="ed-caption-bar">
          <span style={{ display: 'inline-flex', alignItems: 'center' }}>
            <span className="ed-sun" />
            Sélection active · {topProducts.length || '—'} produits en vedette
          </span>
          <Link to="/register" className="ed-link-line" style={{ fontWeight: 600 }}>
            Devenir vendeur
          </Link>
        </div>
      </section>

      {/* ── VENTES FLASH ── */}
      <section className="ed-shell ed-section">
        <div className="ed-section-heading">
          <h2>Ventes Flash</h2>
          <Link to="/products?discount=true" className="ed-arrow">
            <span>Toutes les offres</span>
            <ArrowUpRight size={18} />
          </Link>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <LoadingSpinner size="lg" />
          </div>
        ) : flashList.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>Aucune offre flash en cours pour le moment.</p>
        ) : (
          <div className="ed-grid">
            {flashList.map((p, idx) => (
              <ProductCard key={p.id} product={p} isFlashSale priority={idx < 4} />
            ))}
          </div>
        )}
      </section>

      {/* ── POSTER ÉDITORIAL NOIR (Anton display) ── */}
      <section className="ed-poster">
        <div className="ed-poster-type">
          <div className="ed-poster-lines">
            <span className="big">Vends</span>
            <span className="big offset">Ici.</span>
          </div>
          <div>
            <p style={{ margin: '0 0 18px', maxWidth: 380, fontSize: 16, color: '#d4d4d0', lineHeight: 1.5 }}>
              Ouvrez votre boutique sur Soukna gratuitement et touchez des milliers d&apos;acheteurs vérifiés dès aujourd&apos;hui.
            </p>
            <Link to="/register" className="ed-arrow" style={{ color: '#f7f5ec', borderBottom: '1px solid #f7f5ec', paddingBottom: 4 }}>
              <span>Créer ma boutique</span>
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
        <div className="ed-poster-media">
          <img src={posterImg} alt="Collection Soukna" loading="lazy" />
        </div>
      </section>

      {/* ── PRODUITS POPULAIRES ── */}
      <section className="ed-shell ed-section">
        <div className="ed-section-heading">
          <h2>Populaires</h2>
          <Link to="/products" className="ed-arrow">
            <span>Tout le catalogue</span>
            <ArrowUpRight size={18} />
          </Link>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <LoadingSpinner size="lg" />
          </div>
        ) : popularList.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>Aucun produit disponible pour le moment.</p>
        ) : (
          <div className="ed-grid">
            {popularList.map((p, idx) => (
              <ProductCard key={p.id} product={p} priority={idx < 4} />
            ))}
          </div>
        )}
      </section>

      {/* ── CATÉGORIES ÉDITORIALES ── */}
      {categories.length > 0 && (
        <section className="ed-shell ed-section">
          <div className="ed-section-heading">
            <h2>Univers</h2>
            <Link to="/products" className="ed-arrow">
              <span>Voir tout</span>
              <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="ed-categories-grid">
            {categories.slice(0, 8).map((cat) => (
              <Link key={cat.id} to={`/products?category_id=${cat.id}`} className="ed-category-cell">
                <span>{getCategoryIcon(cat.name, 22)}</span>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span style={{ fontSize: 16, letterSpacing: '-0.02em' }}>{cat.name}</span>
                  <ArrowUpRight size={16} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
