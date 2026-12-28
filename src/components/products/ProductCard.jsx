import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../../services/api';
import ProductImage from '../ui/ProductImage';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { favoriteService } from '../../services/favoriteService';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Heart, Star } from 'lucide-react';

export default function ProductCard({ product, basePath = '/products', isFlashSale = false, priority = false }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [favorite, setFavorite] = useState(Boolean(product.is_favorite));
  const [favLoading, setFavLoading] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setFavorite(Boolean(product.is_favorite));
  }, [product.is_favorite]);

  const price = product.effective_price ?? product.price ?? 0;
  const oldPrice = product.original_price && product.original_price > price
    ? product.original_price
    : isFlashSale
      ? Math.round(price * 1.35)
      : null;

  const hasDiscount = Boolean(oldPrice && oldPrice > price);
  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;

  const soldCount = product.sales_count || ((product.id || 1) * 17) % 85 + 15;
  const totalStock = Math.max(soldCount + 20, 100);
  const soldPercent = Math.min(Math.round((soldCount / totalStock) * 100), 95);

  const isBestseller = !hasDiscount && (product.sales_count >= 50 || (product.id || 1) % 3 === 0);
  const isNew = !hasDiscount && !isBestseller;

  const displayRating = product.rating
    ? parseFloat(product.rating).toFixed(1)
    : (4 + ((product.id || 1) % 9) / 10).toFixed(1);
  const displayReviews = product.total_reviews || ((product.id || 1) * 13) % 90 + 12;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Veuillez vous connecter pour ajouter un produit au panier.');
      navigate('/login');
      return;
    }
    if (adding) return;
    setAdding(true);
    try {
      await addToCart(product.id, 1);
    } catch {
      // toast erreur géré par CartContext
    } finally {
      setAdding(false);
    }
  };

  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Veuillez vous connecter pour ajouter aux favoris.');
      navigate('/login');
      return;
    }
    if (favLoading) return;
    const prev = favorite;
    const next = !prev;
    setFavorite(next);
    setFavLoading(true);
    try {
      if (next) {
        await favoriteService.add(product.id);
        toast.success('Ajouté aux favoris');
      } else {
        await favoriteService.remove(product.id);
        toast.success('Retiré des favoris');
      }
    } catch {
      setFavorite(prev);
      toast.error('Impossible de mettre à jour les favoris.');
    } finally {
      setFavLoading(false);
    }
  };

  return (
    <Link to={`${basePath}/${product.id}`} className="ed-card">
      {/* Image 4/5 éditoriale */}
      <div className="ed-card-media">
        <ProductImage
          src={product.image}
          alt={product.title}
          priority={priority}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />

        {/* Badge éditorial haut gauche */}
        <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 5, display: 'flex', gap: 6 }}>
          {hasDiscount && discountPercent > 0 && (
            <span className="figma-promo-badge">-{discountPercent}%</span>
          )}
          {!hasDiscount && isBestseller && (
            <span className="figma-bestseller-badge">Bestseller</span>
          )}
          {!hasDiscount && !isBestseller && isNew && (
            <span className="figma-new-badge">Nouveau</span>
          )}
        </div>

        {/* Favoris haut droite */}
        <button
          type="button"
          onClick={toggleFavorite}
          disabled={favLoading}
          aria-pressed={favorite}
          aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 5,
            width: 34,
            height: 34,
            borderRadius: 0,
            background: favorite ? 'var(--red)' : 'rgba(255, 255, 255, 0.92)',
            border: '1px solid ' + (favorite ? 'var(--red)' : 'var(--ink)'),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: favorite ? '#ffffff' : 'var(--ink)',
            transition: 'all 0.15s ease',
          }}
        >
          <Heart size={15} fill={favorite ? 'currentColor' : 'none'} strokeWidth={2} />
        </button>
      </div>

      {/* Légende style OUTNOON */}
      <div className="ed-card-caption">
        <span className="ed-card-title line-clamp-2">{product.title}</span>
        <span className="ed-card-price">{formatPrice(price)}</span>

        <div className="ed-card-meta">
          <span className="figma-category-badge">
            {product.category || 'Sélection'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Star size={11} fill="currentColor" strokeWidth={0} style={{ color: 'var(--ink)' }} />
            <span>{displayRating} ({displayReviews})</span>
          </span>
        </div>

        {hasDiscount && oldPrice && (
          <div style={{ gridColumn: '1 / -1', fontSize: 12, color: 'var(--muted)', textDecoration: 'line-through', fontVariantNumeric: 'tabular-nums' }}>
            {formatPrice(oldPrice)}
          </div>
        )}
      </div>

      {/* Barre de progression Ventes Flash */}
      {isFlashSale && (
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div className="figma-progress-track">
            <div className="figma-progress-bar" style={{ width: `${soldPercent}%` }} />
          </div>
          <span style={{ fontSize: 11, color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>
            {soldCount} vendus sur {totalStock}
          </span>
        </div>
      )}

      {/* Action panier épurée */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={adding}
        className="figma-btn-dark"
        style={{
          width: '100%',
          marginTop: 12,
          padding: '10px 14px',
          fontSize: 12.5,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          opacity: adding ? 0.65 : 1,
        }}
      >
        {adding ? 'Ajout...' : 'Ajouter au panier'}
      </button>
    </Link>
  );
}
