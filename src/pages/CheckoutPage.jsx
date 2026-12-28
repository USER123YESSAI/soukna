import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { useCart } from '../contexts/CartContext';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import { formatPrice, getErrorMessage } from '../services/api';
import toast from 'react-hot-toast';
import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { Lock, CheckCircle2, MessageSquare, MapPin } from 'lucide-react';

const CHAD_CITIES = [
  "N'Djamena",
  'Moundou',
  'Sarh',
  'Abéché',
  'Doba',
  'Koumra',
  'Kélo',
  'Bongor',
  'Pala',
  'Autre ville',
];

const DELIVERY_MODES = [
  { id: 'chat', label: 'À convenir par chat avec le vendeur' },
  { id: 'pickup', label: 'Remise en main propre / point de rencontre' },
  { id: 'seller', label: 'Livraison par le vendeur' },
  { id: 'courier', label: 'Coursier / moto-taxi' },
];

const PAYMENT_OPTIONS = [
  { id: 'cod', title: 'Paiement à la livraison (Espèces)', desc: 'Payez après vérification de l’article à la remise.' },
  { id: 'airtel_money', title: 'Airtel Money', desc: 'Règlement mobile convenu avec le vendeur.' },
  { id: 'moov_money', title: 'Moov Money', desc: 'Règlement mobile convenu avec le vendeur.' },
  { id: 'card', title: 'Carte bancaire', desc: 'Paiement par carte (Visa / Mastercard).' },
];

function CheckoutForm() {
  const { cart, fetchCart } = useCart();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [deliveryMode, setDeliveryMode] = useState('chat');

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { shipping_city: "N'Djamena" },
  });

  const items = cart?.items || [];
  const total = cart?.total ?? items.reduce((sum, item) => sum + parseFloat(item.subtotal || 0), 0);

  const onSubmit = async (data) => {
    if (items.length === 0) {
      toast.error('Votre panier est vide');
      return;
    }

    setSubmitting(true);
    try {
      const modeLabel = DELIVERY_MODES.find((m) => m.id === deliveryMode)?.label || deliveryMode;
      const combinedNotes = [
        `Mode de livraison souhaité : ${modeLabel}`,
        data.notes?.trim() ? data.notes.trim() : null,
      ]
        .filter(Boolean)
        .join('\n');

      const { data: res } = await orderService.create({
        shipping_city: data.shipping_city,
        shipping_address: data.shipping_address,
        shipping_phone: data.shipping_phone,
        shipping_postal_code: '0000',
        coupon_code: data.coupon_code || undefined,
        payment_method: paymentMethod,
        notes: combinedNotes,
      });

      await fetchCart();
      toast.success(res.message || 'Commande créée ! Discutez avec le vendeur pour organiser la livraison.');
      navigate(`/buyer/orders/${res.order.id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const optionClasses = (selected) =>
    `p-4 rounded-xl border transition-colors cursor-pointer ${
      selected
        ? 'border-[var(--fg)] bg-[var(--surface-alt)]'
        : 'border-[var(--border-color)] hover:border-[var(--border-strong)] bg-[var(--surface)]'
    }`;

  return (
    <div className="max-w-6xl mx-auto pb-16">
      <PageHeader
        title="Commander & Livraison"
        subtitle="Indiquez votre quartier et convenez facilement de la livraison avec le vendeur via le chat."
        backTo="/buyer/cart"
        backLabel="Retour au panier"
      />

      <div
        className="mb-6 rounded-2xl p-4 flex items-start gap-3 text-sm"
        style={{
          background: 'var(--surface-alt)',
          border: '1px solid var(--border-color)',
          color: 'var(--fg)',
        }}
      >
        <MessageSquare size={18} className="shrink-0 mt-0.5" style={{ color: 'var(--accent-coral)' }} aria-hidden="true" />
        <div>
          <p className="font-semibold m-0">Livraison flexible entre acheteur et vendeur</p>
          <p className="text-xs mt-1 m-0" style={{ color: 'var(--fg-muted)' }}>
            Aucun frais caché. Une fois la commande envoyée, échangez directement avec le vendeur dans la messagerie pour fixer le lieu, l’heure et les frais de livraison.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Colonnes principales */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            <Card>
              <Card.Header title="1. Lieu de remise & contact" subtitle="Ville, quartier et point de repère pour faciliter la rencontre" />
              <Card.Body className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Ville *"
                    error={errors.shipping_city?.message}
                    {...register('shipping_city', { required: 'Ville requise' })}
                  >
                    {CHAD_CITIES.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </Select>

                  <Input
                    label="Téléphone / WhatsApp *"
                    type="tel"
                    placeholder="+235 66 00 00 00"
                    error={errors.shipping_phone?.message}
                    {...register('shipping_phone', { required: 'Téléphone requis' })}
                  />
                </div>

                <Input
                  label="Quartier & point de repère *"
                  placeholder="Ex: Chagoua, près du rond-point / Moursal, en face de..."
                  iconLeft={<MapPin size={15} />}
                  error={errors.shipping_address?.message}
                  {...register('shipping_address', { required: 'Quartier ou point de repère requis' })}
                />
              </Card.Body>
            </Card>

            <Card>
              <Card.Header title="2. Mode de livraison souhaité" subtitle="Vous pourrez ajuster ce choix dans le chat avec le vendeur" />
              <Card.Body className="space-y-2.5">
                {DELIVERY_MODES.map((mode) => (
                  <div key={mode.id} onClick={() => setDeliveryMode(mode.id)} className={optionClasses(deliveryMode === mode.id)}>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="delivery_mode_radio"
                        checked={deliveryMode === mode.id}
                        onChange={() => setDeliveryMode(mode.id)}
                        className="h-4 w-4 accent-[#ff6b4a]"
                      />
                      <span className="text-sm font-medium text-[var(--fg)]">{mode.label}</span>
                    </label>
                  </div>
                ))}

                <div className="pt-3 space-y-4">
                  <Input
                    label="Code promotionnel (optionnel)"
                    placeholder="Ex: DEMO10"
                    {...register('coupon_code')}
                  />
                  <div>
                    <label htmlFor="checkout-notes" className="block text-xs font-bold text-[var(--fg-muted)] uppercase tracking-wider mb-1.5">
                      Message pour le vendeur (optionnel)
                    </label>
                    <textarea
                      id="checkout-notes"
                      rows={3}
                      {...register('notes')}
                      placeholder="Ex: Disponible demain après 16h près du marché central..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[var(--surface)] text-[var(--fg)] placeholder-[var(--fg-muted)] rounded-xl border border-[var(--border-color)] hover:border-[var(--border-strong)] focus:border-[var(--fg)] focus:outline-none focus:ring-1 focus:ring-[var(--fg)] resize-y"
                    />
                  </div>
                </div>
              </Card.Body>
            </Card>

            <Card>
              <Card.Header title="3. Mode de paiement" subtitle="Choisissez comment vous souhaitez régler le vendeur" />
              <Card.Body className="space-y-2.5">
                {PAYMENT_OPTIONS.map((opt) => (
                  <div key={opt.id} onClick={() => setPaymentMethod(opt.id)} className={optionClasses(paymentMethod === opt.id)}>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="payment_method_radio"
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="h-4 w-4 accent-[#ff6b4a]"
                      />
                      <div>
                        <span className="text-sm font-bold text-[var(--fg)] block">{opt.title}</span>
                        <span className="text-xs text-[var(--fg-muted)]">{opt.desc}</span>
                      </div>
                    </label>
                  </div>
                ))}
              </Card.Body>
            </Card>
          </div>

          {/* Récapitulatif Sticky */}
          <div className="lg:col-span-5 xl:col-span-4 sticky top-24">
            <Card>
              <Card.Header title="Récapitulatif" />
              <Card.Body className="space-y-4">
                <div className="max-h-56 overflow-y-auto divide-y divide-[var(--border-color)] pr-1">
                  {items.map((it) => (
                    <div key={it.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold bg-[var(--pill-bg)] text-[var(--pill-fg)] px-2 py-0.5 rounded-full text-[11px] shrink-0 tabular-nums">
                          {it.quantity}×
                        </span>
                        <span className="font-medium text-[var(--fg)] truncate">{it.product?.title}</span>
                      </div>
                      <span className="font-bold text-[var(--fg)] shrink-0 tabular-nums">{formatPrice(it.subtotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[var(--border-color)] pt-3 space-y-2 text-sm">
                  <div className="flex justify-between text-[var(--fg-muted)]">
                    <span>Articles ({items.length})</span>
                    <span className="font-semibold text-[var(--fg)] tabular-nums">{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--fg-muted)]">
                    <span>Livraison</span>
                    <span className="font-semibold" style={{ color: 'var(--accent-coral)' }}>À convenir via chat</span>
                  </div>
                </div>

                <div className="border-t border-[var(--border-color)] pt-4 flex justify-between items-baseline">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--fg)]">Sous-total</span>
                  <span className="text-2xl font-bold text-[var(--fg)] tabular-nums">{formatPrice(total)}</span>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  iconLeft={<Lock size={15} />}
                  className="w-full mt-2"
                >
                  Confirmer la commande
                </Button>

                <div className="pt-4 border-t border-[var(--border-color)] space-y-2 text-xs text-[var(--fg-muted)]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="shrink-0" style={{ color: 'var(--status-success-fg)' }} aria-hidden="true" />
                    <span>Vérifiez l’article avant de payer</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="shrink-0" style={{ color: 'var(--status-success-fg)' }} aria-hidden="true" />
                    <span>Privilégiez un lieu public pour la remise</span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute roles={['buyer', 'admin']}>
      <CheckoutForm />
    </ProtectedRoute>
  );
}
