import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productService } from '../services/productService';
import { favoriteService } from '../services/favoriteService';
import { reportService, REPORT_REASONS } from '../services/reportService';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { formatPrice, getErrorMessage } from '../services/api';
import { getConditionMeta } from '../utils/productCondition';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ProductImage from '../components/ui/ProductImage';
import InlineChat from '../components/messages/InlineChat';
import ProductSeoSchema from '../components/seo/ProductSeoSchema';
import ProductReviews from '../components/products/ProductReviews';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import { Star, ShoppingCart, Zap, Heart, MessageSquare, Plus, Share2, Check, Flag, X } from 'lucide-react';

export default function ProductDetailPage({ basePath = '/products' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('scam');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await productService.getById(id);
        setProduct(data);
        if (isAuthenticated) {
          const favRes = await productService.isFavorite(id);
          setIsFavorite(favRes.data.is_favorite);
        }
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isAuthenticated]);

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour ajouter aux favoris');
      navigate('/login');
      return;
    }
    try {
      if (isFavorite) {
        await favoriteService.remove(id);
        setIsFavorite(false);
        toast.success('Retiré des favoris');
      } else {
        await favoriteService.add(parseInt(id, 10));
        setIsFavorite(true);
        toast.success('Ajouté aux favoris');
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour ajouter au panier');
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addToCart(parseInt(id, 10), quantity);
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour acheter');
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addToCart(parseInt(id, 10), quantity);
      navigate('/checkout');
    } catch (error) {
      setAdding(false);
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!product) {
    return <p className="text-center text-[#626262] py-20">Produit introuvable.</p>;
  }

  const price = product.effective_price ?? product.price;
  const conditionMeta = getConditionMeta(product.condition);
  const canContactSeller = isAuthenticated && product.seller && product.seller.id !== user?.id;
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const whatsappText = [
    `${product.title} (${conditionMeta.label})`,
    `Prix : ${formatPrice(price)}`,
    product.seller?.city ? `Ville : ${product.seller.city}` : null,
    `Voir sur Soukna : ${shareUrl}`,
  ]
    .filter(Boolean)
    .join('\n');
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      toast.success('Lien copié !');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error('Impossible de copier le lien');
    }
  };

  const handleOpenReport = () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour signaler une annonce');
      navigate('/login');
      return;
    }
    setShowReportModal(true);
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setReportSubmitting(true);
    try {
      const { data } = await reportService.reportProduct(product.id, {
        reason: reportReason,
        details: reportDetails.trim() || null,
      });
      toast.success(data?.message || 'Signalement envoyé');
      setShowReportModal(false);
      setReportDetails('');
      setReportReason('scam');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setReportSubmitting(false);
    }
  };

  return (
    <div className="pb-16">
      <ProductSeoSchema product={product} />

      {/* Fil d'Ariane éditorial */}
      <nav aria-label="Fil d'Ariane" className="mb-6 text-xs text-[#626262] flex items-center gap-2 uppercase tracking-wider">
        <Link to="/" className="hover:text-[#080808] no-underline text-[#626262]">Accueil</Link>
        <span>/</span>
        <Link to={basePath} className="hover:text-[#080808] no-underline text-[#626262]">Catalogue</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`${basePath}?category_id=${product.category.id}`} className="hover:text-[#080808] no-underline text-[#080808] font-semibold">
              {product.category.name}
            </Link>
          </>
        )}
      </nav>

      {/* Mise en page 2 colonnes équilibrée (galerie sticky gauche) */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div
          className="lg:col-span-6 lg:sticky lg:top-24 rounded-2xl border overflow-hidden flex items-center justify-center p-4"
          style={{
            background: 'var(--surface-alt)',
            borderColor: 'var(--border-color)',
            height: 'min(70vh, 520px)',
          }}
        >
          {product.image ? (
            <ProductImage
              src={product.image}
              alt={product.title}
              priority
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                width: 'auto',
                height: 'auto',
                objectFit: 'contain',
                borderRadius: 12,
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center" style={{ color: 'var(--fg-muted)' }}>
              Sans image
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="pb-5 border-b border-[#cecece]">
            <div className="flex items-center gap-2.5 flex-wrap mb-2">
              {product.category && (
                <Link
                  to={`${basePath}?category_id=${product.category.id}`}
                  className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#626262] hover:text-[#080808] no-underline"
                >
                  {product.category.name}
                </Link>
              )}
              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold border"
                style={{
                  background: conditionMeta.pillBg,
                  color: conditionMeta.pillColor,
                  borderColor: conditionMeta.pillBorder,
                }}
              >
                {conditionMeta.label}
              </span>
            </div>
            <h1 className="ed-display text-3xl sm:text-5xl text-[#080808]">
              {product.title}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-[#080808] tabular-nums">
                {formatPrice(price)}
              </span>
              {product.is_on_sale && (
                <span className="text-base text-[#626262] line-through tabular-nums">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 mt-4 flex-wrap text-xs text-[#626262]">
              <a href="#reviews-section" className="inline-flex items-center gap-1.5 text-[#080808] font-semibold no-underline hover:underline underline-offset-4">
                <Star size={13} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                <span>{product.rating && parseFloat(product.rating) > 0 ? parseFloat(product.rating).toFixed(1) : '5.0'}</span>
                <span className="text-[#626262] font-normal">({product.total_reviews || product.reviews?.length || 0} avis)</span>
              </a>
              <span>·</span>
              <span>{product.quantity > 0 ? `${product.quantity} en stock` : 'Rupture'}</span>
              <span>·</span>
              <span>{product.views} vues</span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#404040] leading-relaxed">
            {product.description}
          </p>

          {/* Actions Acheteur */}
          {isAuthenticated && user?.role === 'buyer' && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <label htmlFor="product-qty" className="text-xs font-bold uppercase tracking-wider text-[#626262]">
                  Quantité
                </label>
                <input
                  id="product-qty"
                  type="number"
                  min="1"
                  max={product.quantity}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-20 h-10 border border-[#cecece] focus:border-[#080808] outline-none px-3 text-center text-sm font-semibold tabular-nums"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  iconLeft={<ShoppingCart size={16} />}
                  onClick={handleAddToCart}
                  disabled={adding || product.quantity < 1}
                  className="flex-1 min-w-[180px] uppercase tracking-wider text-xs"
                >
                  {adding ? 'Ajout...' : 'Ajouter au panier'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  iconLeft={<Zap size={16} />}
                  onClick={handleBuyNow}
                  disabled={adding || product.quantity < 1}
                  className="flex-1 min-w-[180px] uppercase tracking-wider text-xs"
                >
                  {adding ? 'Préparation...' : 'Acheter'}
                </Button>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant={isFavorite ? 'danger' : 'secondary'}
                  size="md"
                  iconLeft={<Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />}
                  onClick={toggleFavorite}
                  className="flex-1 min-w-[160px]"
                >
                  {isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                </Button>
                {canContactSeller && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    iconLeft={<MessageSquare size={15} />}
                    onClick={() => setShowChat(!showChat)}
                    className="flex-1 min-w-[160px]"
                  >
                    Contacter le vendeur
                  </Button>
                )}
              </div>
            </div>
          )}

          {!isAuthenticated && (
            <div className="border border-[#080808] bg-[#f1f1f1] p-4 text-sm text-[#080808]">
              <Link to="/login" className="font-bold underline underline-offset-4 hover:text-[#e12a12]">
                Connectez-vous
              </Link>{' '}
              pour ajouter ce produit à votre panier ou contacter le vendeur.
            </div>
          )}

          {/* Partage rapide WhatsApp / lien (visible pour tous) */}
          <div className="flex flex-wrap gap-2.5">
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[190px] h-10 px-4 rounded-full inline-flex items-center justify-center gap-2 text-xs font-semibold no-underline transition-opacity hover:opacity-90"
              style={{ background: '#25D366', color: '#052e16' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.07c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.12.11-1.81-.11-.42-.13-.95-.31-1.64-.61-2.88-1.24-4.76-4.14-4.9-4.33-.14-.19-1.17-1.56-1.17-2.98 0-1.42.74-2.12 1.01-2.41.26-.29.58-.36.77-.36h.55c.18 0 .42-.07.65.49.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.58.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38Z" />
              </svg>
              <span>Partager sur WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={handleCopyLink}
              className="h-10 px-4 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer border transition-colors"
              style={{
                background: 'var(--surface-alt)',
                color: 'var(--fg)',
                borderColor: 'var(--border-color)',
              }}
            >
              {copiedLink ? <Check size={14} aria-hidden="true" /> : <Share2 size={14} aria-hidden="true" />}
              <span>{copiedLink ? 'Copié' : 'Copier le lien'}</span>
            </button>
          </div>

          {product.seller?.id !== user?.id && (
            <button
              type="button"
              onClick={handleOpenReport}
              className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer bg-transparent border-0 p-0 hover:underline underline-offset-4"
              style={{ color: 'var(--fg-muted)' }}
            >
              <Flag size={13} aria-hidden="true" />
              <span>Signaler cette annonce</span>
            </button>
          )}

          {showReportModal && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Signaler cette annonce"
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}
            >
              <div
                className="w-full max-w-md rounded-2xl p-6 space-y-4 border"
                style={{
                  background: 'var(--surface)',
                  color: 'var(--fg)',
                  borderColor: 'var(--border-color)',
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-bold m-0" style={{ color: 'var(--fg)' }}>
                    Signaler cette annonce
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    aria-label="Fermer"
                    className="w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer"
                    style={{
                      background: 'var(--surface-alt)',
                      color: 'var(--fg)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>

                <form onSubmit={handleSubmitReport} className="space-y-4">
                  <div>
                    <label
                      htmlFor="report-reason"
                      className="block text-xs font-bold uppercase tracking-wider mb-1.5"
                      style={{ color: 'var(--fg-muted)' }}
                    >
                      Motif du signalement *
                    </label>
                    <select
                      id="report-reason"
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full h-11 rounded-xl px-3 text-sm border outline-none"
                      style={{
                        background: 'var(--surface-alt)',
                        color: 'var(--fg)',
                        borderColor: 'var(--border-color)',
                      }}
                    >
                      {REPORT_REASONS.map((r) => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="report-details"
                      className="block text-xs font-bold uppercase tracking-wider mb-1.5"
                      style={{ color: 'var(--fg-muted)' }}
                    >
                      Précisions (optionnel)
                    </label>
                    <textarea
                      id="report-details"
                      rows={3}
                      maxLength={1000}
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Décrivez brièvement le problème..."
                      className="w-full rounded-xl p-3 text-sm border outline-none resize-none"
                      style={{
                        background: 'var(--surface-alt)',
                        color: 'var(--fg)',
                        borderColor: 'var(--border-color)',
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowReportModal(false)}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="submit"
                      variant="danger"
                      size="sm"
                      loading={reportSubmitting}
                      iconLeft={<Flag size={14} />}
                    >
                      Envoyer
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showChat && canContactSeller && (
            <div className="pt-2">
              <InlineChat
                recipientId={product.seller.id}
                recipientName={product.seller.name}
                title={`Discussion avec ${product.seller.name}`}
                maxHeight={300}
              />
            </div>
          )}

          {/* Accordéons éditoriaux type OUTNOON */}
          <div className="border-t border-[#cecece] pt-2">
            {product.seller && (
              <details open className="border-b border-[#cecece] py-3">
                <summary className="flex items-center justify-between cursor-pointer text-sm font-semibold text-[#080808] list-none">
                  <span>Vendeur</span>
                  <Plus size={16} aria-hidden="true" />
                </summary>
                <div className="pt-2 pb-1 text-sm text-[#626262]">
                  <p className="font-semibold text-[#080808]">{product.seller.name}</p>
                  {product.seller.city && <p>{product.seller.city}</p>}
                </div>
              </details>
            )}
            <details className="border-b border-[#cecece] py-3">
              <summary className="flex items-center justify-between cursor-pointer text-sm font-semibold text-[#080808] list-none">
                <span>Livraison &amp; Remise locale</span>
                <Plus size={16} aria-hidden="true" />
              </summary>
              <p className="pt-2 pb-1 text-sm text-[#626262]">
                Convenez directement avec le vendeur via le chat : remise en main propre, livraison dans votre quartier ou coursier / moto-taxi. Privilégiez un lieu public et vérifiez l’article avant de payer.
              </p>
            </details>
            <details className="border-b border-[#cecece] py-3">
              <summary className="flex items-center justify-between cursor-pointer text-sm font-semibold text-[#080808] list-none">
                <span>Paiement</span>
                <Plus size={16} aria-hidden="true" />
              </summary>
              <p className="pt-2 pb-1 text-sm text-[#626262]">
                Espèces à la livraison, Airtel Money ou Moov Money selon l’accord convenu avec le vendeur.
              </p>
            </details>
          </div>
        </div>
      </div>

      {/* Avis acheteurs vérifiés */}
      <div className="mt-16 pt-10 border-t border-[#080808]">
        <ProductReviews productId={product.id} />
      </div>
    </div>
  );
}
