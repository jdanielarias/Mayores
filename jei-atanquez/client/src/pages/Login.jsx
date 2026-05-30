import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Montanas, Caracol, Cruz, Nudo } from '../components/Motivos';

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();

  const [form,     setForm]     = useState({ email: '', password: '' });
  const [error,    setError]    = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales incorrectas. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-background mochila-texture flex relative overflow-hidden">

      {/* Panel izquierdo decorativo */}
      <div className="hidden lg:flex w-1/2 bg-primary flex-col justify-between p-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <Nudo className="w-full h-full text-on-primary" />
        </div>
        <div className="relative z-10">
          <p className="font-data-label text-data-label text-primary-fixed-dim uppercase tracking-[0.2em] mb-4">
            Resguardo Indígena Kankuamo
          </p>
          <h1 className="font-display-lg text-[52px] text-on-primary leading-tight max-w-sm">
            Escudo<br />Digital<br />Ancestral
          </h1>
        </div>
        <div className="relative z-10 space-y-6">
          <Montanas className="w-48 h-48 text-on-primary opacity-30" />
          <div>
            <p className="font-display-lg text-[18px] text-on-primary/70 max-w-xs leading-relaxed italic">
              "Para que el mundo no se acabe, debemos mantener el equilibrio."
            </p>
            <p className="font-data-label text-xs text-primary-fixed-dim uppercase tracking-widest mt-3">
              — Mandato de los Mamos
            </p>
          </div>
        </div>
        <Caracol className="absolute -bottom-16 -right-16 w-64 h-64 text-on-primary opacity-[0.08]" />
        <Cruz    className="absolute top-12 right-12 w-32 h-32 text-on-primary opacity-[0.06]" />
      </div>

      {/* Panel derecho — formulario */}
      <div className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-sm">

          {/* Logo mobile */}
          <div className="lg:hidden mb-10 text-center">
            <p className="font-data-label text-data-label text-primary/60 uppercase tracking-[0.2em] mb-2">
              Resguardo Indígena Kankuamo
            </p>
            <h1 className="font-headline-md text-headline-md text-primary">Sistema JEI</h1>
          </div>

          <div className="mb-8">
            <h2 className="font-headline-sm text-headline-sm text-primary">Iniciar sesión</h2>
            <p className="font-body-md text-on-surface-variant mt-1">
              Consejo Local de Mayores · Atánquez
            </p>
          </div>

          {error && (
            <div className="mb-6 px-4 py-3 bg-error-container border-l-4 border-error text-on-error-container font-body-md text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8" noValidate>
            <div>
              <label className="block font-data-label text-xs text-outline uppercase tracking-widest mb-2">
                Correo electrónico
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
                placeholder="usuario@jei.com"
                className="input-earthen"
              />
            </div>

            <div>
              <label className="block font-data-label text-xs text-outline uppercase tracking-widest mb-2">
                Contraseña
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="input-earthen"
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="w-full bg-primary text-on-primary font-button-text text-button-text uppercase tracking-widest py-4 hover:brightness-110 transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-lg"
            >
              {enviando ? 'Verificando...' : 'Ingresar al sistema'}
            </button>
          </form>

          <p className="font-data-label text-xs text-outline/60 uppercase tracking-widest text-center mt-10">
            JEI · Atánquez · Cesar · Colombia
          </p>
        </div>
      </div>
    </div>
  );
}
