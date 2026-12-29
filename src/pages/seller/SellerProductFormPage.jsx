import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { aiService } from '../../services/aiService';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { getErrorMessage } from '../../services/api';
import { compressImage, compressImages } from '../../utils/imageCompressor';
import { PRODUCT_CONDITIONS } from '../../utils/productCondition';
import toast from 'react-hot-toast';
import { Check, X, Camera, Sparkles } from 'lucide-react';


function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [aiNotes, setAiNotes] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    defaultValues: { status: 'published', condition: 'new', quantity: 1 },
  });

  const selectedCondition = watch('condition');

  const handleGenerateWithAi = async () => {
    const trimmed = aiNotes.trim();
    if (trimmed.length < 4) {
      toast.error('Décrivez brièvement votre produit (ex : iPhone 11 64 Go bon état).');
      return;
    }
    setAiLoading(true);
    try {
      const { data } = await aiService.generateListing(trimmed);
      if (data?.title) setValue('title', data.title, { shouldValidate: true });
      if (data?.description) setValue('description', data.description, { shouldValidate: true });
      if (data?.condition) setValue('condition', data.condition, { shouldValidate: true });
      if (data?.category_id) setValue('category_id', String(data.category_id), { shouldValidate: true });
      toast.success(
        data?.source && data.source !== 'fallback'
          ? 'Annonce générée par l’IA — relisez avant de publier.'
          : 'Annonce pré-remplie automatiquement — ajustez si besoin.'
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    categoryService
      .getAll()
      .then(({ data }) => {
        const payload = data?.data ?? data;
        if (!cancelled) setCategories(Array.isArray(payload) ? payload : []);
      })
      .catch((err) => {
        toast.error(getErrorMessage(err));
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    productService
      .getById(id)
      .then(({ data }) => {
        reset({
          title: data.title,
          description: data.description,
          price: data.price,
          quantity: data.quantity,
          category_id: data.category?.id,
          status: data.status,
          condition: data.condition || 'new',
          image_url: data.image && (data.image.startsWith('http://') || data.image.startsWith('https://')) ? data.image : '',
          sale_price: data.sale_price || '',
          sale_starts_at: data.sale_starts_at?.slice(0, 16) || '',
          sale_ends_at: data.sale_ends_at?.slice(0, 16) || '',
        });
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit, reset]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return;
        if (key === 'image' || key === 'images') return;
        formData.append(key, value);
      });
      if (data.image?.[0]) {
        const compressedMain = await compressImage(data.image[0]);
        formData.append('image', compressedMain);
      }
      if (data.images) {
        const files = Array.from(data.images);
        const maxImages = 10;
        if (files.length > maxImages) {
          toast.error(`Trop d’images (max ${maxImages}). Seules les ${maxImages} premières seront envoyées.`);
        }
        const compressedExtras = await compressImages(files.slice(0, maxImages));
        compressedExtras.forEach((file) => formData.append('images[]', file));
      }

      if (isEdit) {
        await productService.update(id, formData);
        toast.success('Produit mis à jour avec succès');
      } else {
        if (!data.image?.[0]) {
          toast.error('Image principale requise');
          setSubmitting(false);
          return;
        }
        await productService.create(formData);
        toast.success('Produit créé avec succès');
      }
      navigate('/seller/products');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl py-4">
      <PageHeader
        title={isEdit ? 'Modifier le produit' : 'Créer un nouveau produit'}
        subtitle="Renseignez les détails, prix, catégorie et photos de votre article"
        backTo="/seller/products"
        backLabel="Retour aux produits"
      />

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Assistant de rédaction IA */}
          <div
            className="rounded-2xl p-4 space-y-3 border"
            style={{
              background: 'var(--surface-alt)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div className="flex items-center gap-2">
              <Sparkles size={15} style={{ color: 'var(--accent-coral)' }} aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--fg)' }}>
                Assistant de rédaction (IA)
              </span>
            </div>
            <p className="text-xs m-0" style={{ color: 'var(--fg-muted)' }}>
              Écrivez quelques mots sur votre article : l’assistant génère un titre clair, une description propre et suggère la catégorie et l’état.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={aiNotes}
                onChange={(e) => setAiNotes(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleGenerateWithAi();
                  }
                }}
                maxLength={500}
                placeholder="Ex : iPhone 11 64Go noir batterie 85% bon état"
                className="flex-1 h-10 px-3.5 rounded-xl text-sm border outline-none"
                style={{
                  background: 'var(--surface)',
                  color: 'var(--fg)',
                  borderColor: 'var(--border-color)',
                }}
              />
              <Button
                type="button"
                variant="primary"
                size="sm"
                loading={aiLoading}
                onClick={handleGenerateWithAi}
                iconLeft={<Sparkles size={14} />}
                className="whitespace-nowrap"
              >
                Générer l’annonce
              </Button>
            </div>
          </div>

          <Input
            label="Titre de l'article *"
            placeholder="Ex: Sneakers Nike Air Max Édition Limitée"
            error={errors.title?.message}
            {...register('title', { required: 'Le titre du produit est requis' })}
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Description complète *
            </label>
            <textarea
              rows={4}
              placeholder="Décrivez précisément l'état, les fonctionnalités, les dimensions..."
              {...register('description', { required: 'La description est requise' })}
              className="w-full p-3.5 text-sm bg-white rounded-xl border border-slate-200 hover:border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none resize-none"
            />
            {errors.description && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input
              label="Prix unitaire (FCFA) *"
              type="number"
              step="1"
              placeholder="Ex: 25000"
              error={errors.price?.message}
              {...register('price', { required: 'Le prix est requis', min: { value: 0, message: 'Min. 0' } })}
            />

            <Input
              label="Quantité en stock *"
              type="number"
              placeholder="Ex: 10"
              error={errors.quantity?.message}
              {...register('quantity', { required: 'Le stock est requis', min: { value: 0, message: 'Min. 0' } })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Select
              label="Catégorie de produit *"
              error={errors.category_id?.message}
              {...register('category_id', { required: 'Veuillez sélectionner une catégorie' })}
            >
              <option value="">Sélectionnez un univers...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>

            <Select
              label="État du produit *"
              error={errors.condition?.message}
              {...register('condition', { required: "Veuillez préciser l'état du produit" })}
            >
              {PRODUCT_CONDITIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </Select>

            <Select
              label="Statut de publication"
              {...register('status')}
            >
              <option value="published">Publié (Directement visible aux acheteurs)</option>
              <option value="draft">Brouillon (Non visible)</option>
            </Select>
          </div>

          {/* Photos */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <h4 className="text-sm font-bold text-slate-900">Photos de l'article</h4>

            {selectedCondition && selectedCondition !== 'new' && (
              <div
                className="flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                style={{
                  background: 'var(--status-warning-bg)',
                  color: 'var(--status-warning-fg)',
                  border: '1px solid var(--status-warning-border)',
                }}
              >
                <Camera size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Conseil occasion :</strong> ajoutez de vraies photos prises avec votre téléphone (évitez les images trouvées sur Google) pour rassurer les acheteurs et vendre plus vite.
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isEdit ? "Remplacer l'image principale (Optionnel)" : "Image principale du produit *"}
              </label>
              <input
                type="file"
                accept="image/*"
                {...register('image')}
                className="w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Images secondaires (Optionnel - jusqu'à 10 photos)
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                {...register('images')}
                className="w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
              />
            </div>
          </div>

          {/* Promotion flash */}
          <div
            className="rounded-2xl p-5 space-y-4"
            style={{
              background: 'var(--surface-alt)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h4
                className="text-sm font-bold flex items-center gap-2 m-0"
                style={{ color: 'var(--fg)' }}
              >
                <span>Promotion flash</span>
              </h4>
              <span
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                style={{
                  background: 'var(--surface)',
                  color: 'var(--fg-muted)',
                  border: '1px solid var(--border-color)',
                }}
              >
                Optionnel
              </span>
            </div>
            <p className="text-xs m-0" style={{ color: 'var(--fg-muted)' }}>
              Définissez un prix réduit temporaire. Laissez vide si le produit est vendu au prix normal.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Prix réduit (FCFA)"
                type="number"
                step="0.01"
                placeholder="Ex: 19900"
                {...register('sale_price')}
              />

              <Input
                label="Début de promo"
                type="datetime-local"
                {...register('sale_starts_at')}
              />

              <Input
                label="Fin de promo"
                type="datetime-local"
                {...register('sale_ends_at')}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              variant="secondary"
              size="md"
              to="/seller/products"
              iconLeft={<X size={15} />}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={submitting}
              iconLeft={<Check size={15} />}
            >
              {isEdit ? 'Mettre à jour le produit' : 'Publier le produit'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default function SellerProductFormPage() {
  return <ProductForm />;
}
