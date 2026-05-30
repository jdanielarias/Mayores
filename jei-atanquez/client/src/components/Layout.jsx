import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Caracol, Montanas, Cruz } from './Motivos';
import { usePreCache } from '../hooks/usePreCache';

const ROL_LABEL = {
  admin:      'Administrador',
  mayor:      'Mayor',
  secretario: 'Secretario',
  consulta:   'Consulta',
};

const NAV_BASE = [
  { to: '/dashboard',  label: 'Panel principal' },
  { to: '/casos',      label: 'Casos' },
  { to: '/calendario', label: 'Calendario' },
  { to: '/personas',   label: 'Personas' },
];

const NAV_ADMIN = [{ to: '/usuarios', label: 'Usuarios' }];

const PAGE_TITLES = {
  '/dashboard':  'Panel principal',
  '/casos':      'Casos',
  '/calendario': 'Calendario de audiencias',
  '/personas':   'Personas',
  '/usuarios':   'Usuarios',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  usePreCache();

  const links = user?.rol === 'admin' ? [...NAV_BASE, ...NAV_ADMIN] : NAV_BASE;
  const canCreate = ['admin', 'mayor', 'secretario'].includes(user?.rol);

  const pageTitle = (() => {
    if (location.pathname.startsWith('/casos/nuevo')) return 'Registrar caso';
    if (location.pathname.startsWith('/casos/'))      return 'Detalle del caso';
    return PAGE_TITLES[location.pathname] ?? 'Sistema JEI';
  })();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="bg-background min-h-screen mochila-texture">

      {/* ── Sidebar fijo ── */}
      <aside className="fixed left-0 top-0 h-screen w-64 z-50 mochila-sidebar flex flex-col py-8 px-4 border-r-2 border-primary/20 overflow-hidden">

        {/* Motivos decorativos */}
        <Caracol className="absolute -right-8 top-12 w-40 h-40 text-primary opacity-[0.06] pointer-events-none" />
        <Cruz    className="absolute left-4 bottom-20 w-24 h-24 text-primary opacity-[0.04] pointer-events-none" />

        {/* Marca */}
        <div className="mb-10 relative z-10 px-2">
          <p className="font-data-label text-data-label text-primary/60 uppercase tracking-[0.2em] mb-1">
            Sistema JEI
          </p>
          <h1 className="font-headline-sm text-[20px] leading-tight text-primary font-bold">
            Consejo Local<br />de Mayores
          </h1>
          <p className="font-data-label text-xs text-on-surface-variant mt-1 uppercase tracking-wider">
            Kankuamo · Atánquez
          </p>
        </div>

        {/* Navegación */}
        <nav className="flex-1 flex flex-col space-y-0.5 relative z-10">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 text-body-md font-medium transition-all duration-150 border-r-4 ${
                  isActive
                    ? 'border-primary bg-surface-container-high/70 text-primary font-bold'
                    : 'border-transparent text-on-surface-variant hover:text-primary hover:bg-surface-container-high/50'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* CTA registrar caso */}
        {canCreate && (
          <div className="px-1 pb-4 relative z-10">
            <Link
              to="/casos/nuevo"
              className="block w-full text-center py-3 px-4 bg-primary text-on-primary font-button-text text-button-text uppercase tracking-widest hover:brightness-110 transition-all shadow-md"
            >
              + Nuevo caso
            </Link>
          </div>
        )}

        {/* Usuario */}
        <div className="border-t border-primary/15 pt-5 px-2 space-y-1 relative z-10">
          <p className="font-body-md text-sm font-bold text-on-surface truncate">{user?.nombre}</p>
          <p className="font-data-label text-xs text-on-surface-variant uppercase tracking-wider">
            {ROL_LABEL[user?.rol] ?? user?.rol}
          </p>
          <button
            onClick={handleLogout}
            className="mt-2 text-xs text-on-surface-variant hover:text-primary transition-colors font-body-md"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* ── Contenido principal ── */}
      <div className="ml-64 flex flex-col min-h-screen">

        {/* Barra superior sticky */}
        <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-8 bg-background/95 backdrop-blur-md border-b-2 border-primary/10">
          <h2 className="font-headline-sm text-[20px] text-primary">
            {pageTitle}
          </h2>
          <div className="flex items-center gap-4">
            <span className="font-data-label text-sm text-on-surface-variant">
              {user?.nombre}
            </span>
            <div className="w-9 h-9 rounded-full bg-primary-fixed border-2 border-primary/25 flex items-center justify-center font-display-lg text-sm text-primary font-bold">
              {user?.nombre?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        {/* Página */}
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
