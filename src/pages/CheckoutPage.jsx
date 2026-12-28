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
import { Lock, CheckCircle2 } from 'lucide-react';

function CheckoutForm() {
  const { cart, fetchCart } = useCart();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');

  const { register, handleSubmit, formState: { errors } } = useForm();

  const items = cart?.items || [];
  const total = cart?.total ?? items.reduce((sum, item) => sum + parseFloat(item.subtotal || 0), 0);

  const onSubmit = async (data) => {
    if (items.length === 0) {
      toast.error('Votre panier est vide');
      return;
    }

    setSubmitting(true);
    try {
      const { data: res } = await orderService.create({
        ...data,
        payment_method: paymentMethod,
      });
      await fetchCart();
      toast.success(res.message || 'Commande créée avec succès');
      navigate(`/buyer/orders/${res.order.id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const optionClasses = (selected) =>
    `p-4 border transition-colors cursor-pointer ${
      selected ? 'border-[#080808] bg-[#f1f1f1]' : 'border-[#cecece] hover:border-[#080808] bg-white'
    }`;

  return (
    <div className="max-w-6xl mx-auto pb-16">
      <PageHeader
        title="Paiement & Livraison"
        subtitle="Finalisez votre commande en toute sécurité avec notre garantie acheteur."
        backTo="/buyer/cart"
        backLabel="Retour au panier"
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Colonnes principales */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            <Card>
              <Card.Header title="1. Adresse de livraison" subtitle="Indiquez où vous souhaitez recevoir votre colis" />
              <Card.Body className="space-y-4">
                <Input
                  label="Adresse complète *"
                  placeholder="Numéro, rue, quartier..."
                  error={errors.shipping_address?.message}
                  {...register('shipping_address', { required: 'Adresse requise' })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Ville *"
                    placeholder="Ex: Paris, Lyon, N'Djamena..."
                    error={errors.shipping_city?.message}
                    {...register('shipping_city', { required: 'Ville requise' })}
                  />
                  <Input
                    label="Code postal *"
                    placeholder="Ex: 75001"
                    error={errors.shipping_postal_code?.message}
                    {...register('shipping_postal_code', { required: 'Code postal requis' })}
                  />
                </div>

                <Input
                  label="Numéro de téléphone *"
                  type="tel"
                  placeholder="Ex: +33 6 12 34 56 78"
                  error={errors.shipping_phone?.message}
                  {...register('shipping_phone', { required: 'Téléphone requis' })}
                />
              </Card.Body>
            </Card>

            <Card>
              <Card.Header title="2. Options & Instructions" subtitle="Code avantage ou précisions pour le livreur" />
              <Card.Body className="space-y-4">
                <Input
                  label="Code promotionnel"
                  placeholder="Ex: PROMO10"
                  {...register('coupon_code')}
                />
                <div>
                  <label htmlFor="checkout-notes" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Instructions de livraison (optionnel)
                  </label>
                  <textarea
                    id="checkout-notes"
                    rows={3}
                    {...register('notes')}
                    placeholder="Digicode, étage, consignes particulières..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white text-[#080808] placeholder-[#626262] rounded-none border border-[#cecece] hover:border-[#080808] focus:border-[#080808] focus:outline-none focus:ring-1 focus:ring-[#080808] resize-y"
                  />
                </div>
              </Card.Body>
            </Card>

            <Card>
              <Card.Header title="3. Mode de paiement" subtitle="Transactions protégées et sécurisées" />
              <Card.Body className="space-y-3">
                <div onClick={() => setPaymentMethod('card')} className={optionClasses(paymentMethod === 'card')}>
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="payment_method_radio"
                        checked={paymentMethod === 'card'}
                        onChange={() => setPaymentMethod('card')}
                        className="h-4 w-4 accent-[#080808]"
                      />
                      <span className="text-sm font-bold text-[#080808]">Carte bancaire (Visa / Mastercard / CB)</span>
                    </label>
                    <div className="flex gap-1.5">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-white border border-[#cecece] text-[#080808]">CB</span>
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-white border border-[#cecece] text-[#080808]">VISA</span>
                    </div>
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="mt-4 pt-4 border-t border-[#cecece] space-y-3" onClick={(e) => e.stopPropagation()}>
                      <Input label="Numéro de carte" placeholder="4532 •••• •••• 8910" maxLength={19} />
                      <div className="grid grid-cols-2 gap-3">
                        <Input label="Expiration" placeholder="MM / AA" maxLength={5} />
                        <Input label="CVV" type="password" placeholder="•••" maxLength={4} />
                      </div>
                    </div>
                  )}
                </div>

                {[
                  { id: 'paypal', title: 'PayPal', desc: 'Paiement au comptant ou en 4x.' },
                  { id: 'mobile_pay', title: 'Apple Pay / Google Pay', desc: 'Règlement instantané via vos appareils.' },
                  { id: 'cod', title: 'Paiement à la livraison', desc: 'Réglez directement auprès du transporteur.' },
                ].map((opt) => (
                  <div key={opt.id} onClick={() => setPaymentMethod(opt.id)} className={optionClasses(paymentMethod === opt.id)}>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="payment_method_radio"
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="h-4 w-4 accent-[#080808]"
                      />
                      <div>
                        <span className="text-sm font-bold text-[#080808] block">{opt.title}</span>
                        <span className="text-xs text-[#626262]">{opt.desc}</span>
                      </div>
                    </label>
                  </div>
                ))}
              </Card.Body>
            </Card>
          </div>

          {/* Récapitulatif Sticky */}
          <div className="lg:col-span-5 xl:col-span-4 sticky top-24">
            <Card className="border-[#080808]">
              <Card.Header title="Récapitulatif" />
              <Card.Body className="space-y-4">
                <div className="max-h-56 overflow-y-auto divide-y divide-[#cecece] pr-1">
                  {items.map((it) => (
                    <div key={it.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-white bg-[#080808] px-1.5 py-0.5 text-[11px] shrink-0 tabular-nums">
                          {it.quantity}×
                        </span>
                        <span className="font-medium text-[#080808] truncate">{it.product?.title}</span>
                      </div>
                      <span className="font-bold text-[#080808] shrink-0 tabular-nums">{formatPrice(it.subtotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#cecece] pt-3 space-y-2 text-sm">
                  <div className="flex justify-between text-[#626262]">
                    <span>Sous-total ({items.length} article{items.length > 1 ? 's' : ''})</span>
                    <span className="font-semibold text-[#080808] tabular-nums">{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between text-[#626262]">
                    <span>Livraison</span>
                    <span className="font-semibold text-[#080808]">Offerte</span>
                  </div>
                </div>

                <div className="border-t border-[#080808] pt-4 flex justify-between items-baseline">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#080808]">Total TTC</span>
                  <span className="text-2xl font-bold text-[#080808] tabular-nums">{formatPrice(total)}</span>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  iconLeft={<Lock size={15} />}
                  className="w-full uppercase tracking-wider text-xs mt-2"
                >
                  Confirmer et payer
                </Button>

                <div className="pt-4 border-t border-[#cecece] space-y-2 text-xs text-[#626262]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-[#080808] shrink-0" aria-hidden="true" />
                    <span>Garantie Satisfait ou Remboursé</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-[#080808] shrink-0" aria-hidden="true" />
                    <span>Paiement sécurisé chiffré</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-[#080808] shrink-0" aria-hidden="true" />
                    <span>Expédition sous 24/48h</span>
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
