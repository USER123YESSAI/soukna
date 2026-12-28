import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../../services/api';
import ProductImage from '../ui/ProductImage';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { favoriteService } from '../../services/favoriteService';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Heart, ShoppingBag, Star } from 'lucide-react';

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
    : isFlashSale && product.is_on_sale
      ? Math.round(price * 1.25)
      : null;

  const hasDiscount = Boolean(oldPrice && oldPrice > price);
  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;

  const displayRating = product.rating && parseFloat(product.rating) > 0
    ? parseFloat(product.rating).toFixed(1)
    : null;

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
    <Link
      to={`${basePath}/${product.id}`}
      className="group flex flex-col h-full bg-white text-[#080808] no-underline"
    >
      {/* Image 4/5 épurée */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4f4f2] shrink-0">
        <ProductImage
          src={product.image}
          alt={product.title}
          priority={priority}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.65s cubic-bezier(0.2, 0.75, 0.18, 1)',
          }}
        />

        {/* Badge discret (uniquement si promo) */}
        {hasDiscount && discountPercent > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-[#e12a12] text-white text-[11px] font-bold px-2 py-1 tracking-wide">
            -{discountPercent}%
          </span>
        )}

        {/* Favoris discret haut droite */}
        <button
          type="button"
          onClick={toggleFavorite}
          disabled={favLoading}
          aria-pressed={favorite}
          aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          className={`absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center border transition-all cursor-pointer ${
            favorite
              ? 'bg-[#e12a12] border-[#e12a12] text-white'
              : 'bg-white/90 border-black/10 text-[#080808] hover:border-[#080808]'
          }`}
        >
          <Heart size={14} fill={favorite ? 'currentColor' : 'none'} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Infos alignées */}
      <div className="flex flex-col flex-1 pt-3.5 pb-1">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#626262] uppercase tracking-wider mb-1">
          <span className="truncate">{product.category || 'Sélection'}</span>
          {displayRating && (
            <span className="inline-flex items-center gap-1 shrink-0 text-[#080808] font-semibold">
              <Star size={11} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              {displayRating}
            </span>
          )}
        </div>

        <h3 className="text-[14.5px] font-semibold leading-snug text-[#080808] line-clamp-2 group-hover:underline underline-offset-4 m-0">
          {product.title}
        </h3>

        <div className="mt-2 flex items-baseline gap-2 flex-wrap">
          <span className="text-[15px] font-bold text-[#080808] tabular-nums">
            {formatPrice(price)}
          </span>
          {hasDiscount && oldPrice && (
            <span className="text-xs text-[#7a7a7a] line-through tabular-nums">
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
            className={`mt-3 w-full h-10 flex items-center justify-center gap-2 border border-[#080808] text-xs font-semibold tracking-wide transition-colors ${
              adding
                ? 'bg-[#f4f4f2] text-[#626262] border-[#cecece]'
                : 'bg-white text-[#080808] hover:bg-[#080808] hover:text-white'
            }`}
          >
            <ShoppingBag size={13} strokeWidth={2} aria-hidden="true" />
            {adding ? 'Ajout...' : 'Ajouter au panier'}
          </span>
        </button>
      </div>
    </Link>
  );
}
