import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../../services/api';
import ProductImage from '../ui/ProductImage';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { favoriteService } from '../../services/favoriteService';
import { getConditionMeta } from '../../utils/productCondition';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Heart } from 'lucide-react';

export default function ProductCard({
  product,
  basePath = '/products',
  isFlashSale = false,
  priority = false,
  variant,
}) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { isDark: themeIsDark } = useTheme();
  const [favorite, setFavorite] = useState(Boolean(product.is_favorite));
  const [favLoading, setFavLoading] = useState(false);
  const [adding, setAdding] = useState(false);

  const isDark = variant ? variant === 'dark' : themeIsDark;

  useEffect(() => {
    setFavorite(Boolean(product.is_favorite));
  }, [product.is_favorite]);

  const price = product.effective_price ?? product.price ?? 0;
  const oldPrice =
    product.original_price && product.original_price > price
      ? product.original_price
      : isFlashSale && product.is_on_sale
        ? Math.round(price * 1.25)
        : null;

  const hasDiscount = Boolean(oldPrice && oldPrice > price);
  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;
  const conditionMeta = getConditionMeta(product.condition);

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
      // toast géré par CartContext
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
    <Link
      to={`${basePath}/${product.id}`}
      className="group flex flex-col h-full no-underline"
      style={{ color: isDark ? '#ffffff' : '#080808' }}
    >
      {/* Image arrondie 20px fidèle à la maquette */}
      <div
        className="relative aspect-[4/5] w-full overflow-hidden shrink-0"
        style={{
          borderRadius: 20,
          background: '#ffffff',
        }}
      >
        <ProductImage
          src={product.image}
          alt={product.title}
          priority={priority}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: 20,
          }}
        />

        <div className="absolute top-3 left-3 z-10 flex flex-col items-start gap-1.5">
          {hasDiscount && discountPercent > 0 && (
            <span
              className="text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: '#ff6b4a', color: '#000000' }}
            >
              -{discountPercent}%
            </span>
          )}
          <span
            className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full border"
            style={{
              background: conditionMeta.badgeBg,
              color: conditionMeta.badgeColor,
              borderColor: conditionMeta.badgeBorder,
              backdropFilter: 'blur(6px)',
            }}
          >
            {conditionMeta.label}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleFavorite}
          disabled={favLoading}
          aria-pressed={favorite}
          aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center border transition-all cursor-pointer"
          style={{
            background: favorite ? '#ff6b4a' : 'rgba(0, 0, 0, 0.55)',
            borderColor: favorite ? '#ff6b4a' : 'rgba(255, 255, 255, 0.25)',
            color: favorite ? '#000000' : '#ffffff',
            backdropFilter: 'blur(6px)',
          }}
        >
          <Heart size={14} fill={favorite ? 'currentColor' : 'none'} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Infos produit épurées */}
      <div className="flex flex-col flex-1 pt-3.5">
        <span
          className="text-[11.5px] font-medium mb-1 truncate"
          style={{ color: isDark ? '#8e8e93' : '#626262' }}
        >
          {product.category || 'Sélection'}
        </span>

        <h3
          className="text-[15px] font-semibold leading-snug line-clamp-1 group-hover:underline underline-offset-4 m-0"
          style={{ color: isDark ? '#ffffff' : '#080808' }}
        >
          {product.title}
        </h3>

        <div className="mt-1 flex items-baseline gap-2 flex-wrap">
          <span
            className="text-[15.5px] font-bold tabular-nums"
            style={{ color: isDark ? '#ffffff' : '#080808' }}
          >
            {formatPrice(price)}
          </span>
          {hasDiscount && oldPrice && (
            <span
              className="text-xs line-through tabular-nums"
              style={{ color: isDark ? '#6e6e73' : '#7a7a7a' }}
            >
              {formatPrice(oldPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={adding}
          className="mt-auto pt-3 w-full"
          style={{ background: 'none', border: 'none', padding: 0, cursor: adding ? 'default' : 'pointer' }}
        >
          <span
            className="mt-3 w-full h-10 rounded-full flex items-center justify-center text-[13px] font-semibold transition-colors"
            style={
              isDark
                ? {
                    background: adding ? '#1f1f22' : '#121214',
                    border: '1px solid #2a2a2e',
                    color: adding ? '#8e8e93' : '#ffffff',
                  }
                : {
                    background: adding ? '#f4f4f2' : '#080808',
                    border: '1px solid #080808',
                    color: adding ? '#626262' : '#ffffff',
                  }
            }
          >
            {adding ? 'Ajout...' : 'Ajouter au panier'}
          </span>
        </button>
      </div>
    </Link>
  );
}
