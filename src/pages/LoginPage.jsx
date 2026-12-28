import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getErrorMessage } from '../services/api';
import toast from 'react-hot-toast';
import { useState } from 'react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const user = await login(data);
      const role = user?.role;
      const target = role === 'admin' ? '/admin' : role === 'seller' ? '/seller' : '/buyer';
      navigate(target, { replace: true });
    } catch (error) {
      if (error?.response?.status === 403) {
        toast.error('Compte suspendu. Contactez le support.');
      } else {
        toast.error(getErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[460px] mx-auto my-8 sm:my-14 px-2">
      <Card className="p-7 sm:p-10 border-[#080808]">
        <div className="mb-8 pb-6 border-b border-[#cecece]">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-6 no-underline text-[#080808]">
            <img
              src="/soukna-mark.svg"
              alt=""
              width="32"
              height="32"
              className="w-8 h-8 block"
            />
            <span className="font-black tracking-[-0.06em] text-lg">SOUKNA</span>
          </Link>
          <h1 className="ed-display text-4xl text-[#080808]">
            Connexion
          </h1>
          <p className="mt-2.5 text-sm text-[#626262]">
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-semibold text-[#080808] underline underline-offset-4 hover:text-[#e12a12]">
              Créer un compte
            </Link>
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Adresse email"
            type="email"
            placeholder="vous@exemple.com"
            error={errors.email?.message}
            {...register('email', { required: "L'adresse email est requise" })}
          />

          <Input
            label="Mot de passe"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', { required: 'Le mot de passe est requis' })}
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              iconRight={<ArrowRight size={16} />}
              className="w-full uppercase tracking-wider text-xs"
            >
              Se connecter
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
