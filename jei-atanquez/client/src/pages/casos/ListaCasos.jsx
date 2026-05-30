import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Cruz, Nudo } from '../../components/Motivos';

// ── Constantes ────────────────────────────────────────────────────────────────

const TIPO_LABELS = {
  conflicto_familiar:  'Conflicto familiar',
  conflicto_tierras:   'Conflicto de tierras',
  conflicto_comunidad: 'Conflicto comunitario',
  violencia:           'Violencia',
  otro:                'Otro',
};

const ESTADO_META = {
  abierto:    { label: 'Abierto',    bg: 'bg-error/10',    text: 'text-error'    },
  en_proceso: { label: 'En proceso', bg: 'bg-tertiary/10', text: 'text-tertiary' },
  resuelto:   { label: 'Resuelto',   bg: 'bg-primary/10',  text: 'text-primary'  },
  archivado:  { label: 'Archivado',  bg: 'bg-outline/10',  text: 'text-outline'  },
};

const PAGE_SIZE   = 10;
const FILTROS_INIT = { estado: '', tipo: '', fechaDesde: '', fechaHasta: '' };

const SELECT_CLS = 'border-0 border-b-2 border-outline-variant bg-transparent px-0 py-1.5 text-body-md text-sm focus:outline-none focus:border-primary transition-colors cursor-pointer';
const INPUT_CLS  = 'border-0 border-b-2 border-outline-variant bg-transparent px-0 py-1.5 text-body-md text-sm focus:outline-none focus:border-primary transition-colors';

// ── Sub-componentes ───────────────────────────────────────────────────────────

function Spinner() {
  return (
    <div className="flex justify-center py-20">
      <div className="w-9 h-9 border-4 border-primary-fixed border-t-primary rounded-full animate-spin" />
    </div>
  );
}

function BadgeEstado({ estado }) {
  const m = ESTADO_META[estado] ?? { label: estado, bg: 'bg-outline/10', text: 'text-outline' };
  return (
    <span className={`inline-flex px-3 py-0.5 font-button-text text-button-text uppercase ${m.bg} ${m.text}`}>
      {m.label}
    </span>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function ListaCasos() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [casos,     setCasos]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(false);
  const [page,      setPage]      = useState(1);
  const [filtros,   setFiltros]   = useState(FILTROS_INIT);
  const [aplicados, setAplicados] = useState(FILTROS_INIT);

  const fetchCasos = useCallback(async (f) => {
    setLoading(true); setError(false);
    try {
      const params = {};
      if (f.estado)     params.estado     = f.estado;
      if (f.tipo)       params.tipo       = f.tipo;
      if (f.fechaDesde) params.fechaDesde = f.fechaDesde;
      if (f.fechaHasta) params.fechaHasta = f.fechaHasta;
      const { data } = await api.get('/casos', { params });
      setCasos(data);
    } catch { setError(true); }
    finally  { setLoading(false); }
  }, []);

  useEffect(() => { fetchCasos(aplicados); }, [aplicados, fetchCasos]);

  const handleFiltrar = () => { setPage(1); setAplicados({ ...filtros }); };
  const handleLimpiar = () => { setFiltros(FILTROS_INIT); setPage(1); setAplicados(FILTROS_INIT); };
  const setF = (k) => (e) => setFiltros((f) => ({ ...f, [k]: e.target.value }));

  const hayFiltros   = Object.values(aplicados).some(Boolean);
  const totalPages   = Math.ceil(casos.length / PAGE_SIZE);
  const paginated    = casos.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const canCreate    = ['admin', 'mayor'].includes(user?.rol);

  return (
    <div className="p-8 space-y-6 relative">
      <Cruz  className="absolute top-4 right-4 w-36 h-36 text-primary opacity-[0.04] pointer-events-none" />
      <Nudo  className="absolute bottom-8 right-6 w-28 h-28 text-primary opacity-[0.04] pointer-events-none" />

      {/* Filtros */}
      <div className="bg-surface-container-low border border-outline-variant p-5">
        <div className="flex flex-wrap items-end gap-6">
          <div className="flex flex-col gap-1">
            <label className="font-data-label text-xs text-outline uppercase tracking-widest">Estado</label>
            <select value={filtros.estado} onChange={setF('estado')} className={SELECT_CLS}>
              <option value="">Todos</option>
              <option value="abierto">Abierto</option>
              <option value="en_proceso">En proceso</option>
              <option value="resuelto">Resuelto</option>
              <option value="archivado">Archivado</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-data-label text-xs text-outline uppercase tracking-widest">Tipo</label>
            <select value={filtros.tipo} onChange={setF('tipo')} className={SELECT_CLS}>
              <option value="">Todos</option>
              {Object.entries(TIPO_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-data-label text-xs text-outline uppercase tracking-widest">Desde</label>
            <input type="date" value={filtros.fechaDesde} onChange={setF('fechaDesde')} className={INPUT_CLS} />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-data-label text-xs text-outline uppercase tracking-widest">Hasta</label>
            <input type="date" value={filtros.fechaHasta} onChange={setF('fechaHasta')} className={INPUT_CLS} />
          </div>

          <button onClick={handleFiltrar}
            className="px-6 py-2 bg-primary text-on-primary font-button-text text-button-text uppercase tracking-widest hover:brightness-110 transition-all">
            Filtrar
          </button>

          {hayFiltros && (
            <button onClick={handleLimpiar}
              className="px-6 py-2 border-2 border-primary text-primary font-button-text text-button-text uppercase tracking-widest hover:bg-primary hover:text-on-primary transition-all">
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-surface-container-lowest border-t-4 border-primary overflow-hidden">

        <div className="px-6 py-5 border-b border-outline-variant bg-surface-container-low flex items-center justify-between">
          <span className="font-data-label text-data-label text-outline uppercase tracking-widest">
            {casos.length} caso{casos.length !== 1 ? 's' : ''}
          </span>
          {canCreate && (
            <Link to="/casos/nuevo"
              className="px-5 py-2 bg-primary text-on-primary font-button-text text-button-text uppercase tracking-widest hover:brightness-110 transition-all">
              + Registrar caso
            </Link>
          )}
        </div>

        {loading ? <Spinner /> : error ? (
          <p className="px-6 py-10 text-error text-body-md text-center">Error al cargar los casos.</p>
        ) : paginated.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-on-surface-variant text-body-md">
              {hayFiltros ? 'Sin resultados para los filtros aplicados.' : 'No hay casos registrados todavía.'}
            </p>
            {hayFiltros && <button onClick={handleLimpiar} className="mt-4 text-primary font-body-md text-sm hover:underline">Limpiar filtros</button>}
          </div>
        ) : (
          <>
            <div className="divide-y divide-outline-variant/30">
              {paginated.map((caso) => (
                <div
                  key={caso._id}
                  onClick={() => navigate(`/casos/${caso._id}`)}
                  className="px-6 py-5 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-container transition-all duration-200 cursor-pointer group border-l-4 border-transparent hover:border-primary"
                >
                  <div>
                    <p className="font-body-lg font-bold text-primary group-hover:underline">
                      Caso #{caso.numero_caso}
                    </p>
                    <p className="font-body-md text-sm text-on-surface-variant mt-0.5">
                      {TIPO_LABELS[caso.tipo_desarmonia] ?? caso.tipo_desarmonia}
                      {caso.mayor_responsable?.nombre && ` · ${caso.mayor_responsable.nombre}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                      <p className="font-data-label text-xs text-outline uppercase mb-1">Fecha</p>
                      <p className="font-data-label text-data-label text-on-surface">
                        {new Date(caso.fecha_apertura).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="font-data-label text-xs text-outline uppercase mb-1">Involucrados</p>
                      <p className="font-data-label text-data-label text-on-surface text-center">{caso.involucrados?.length ?? 0}</p>
                    </div>
                    <BadgeEstado estado={caso.estado} />
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-outline-variant bg-surface-container-low flex items-center justify-between">
                <span className="font-data-label text-xs text-outline uppercase">
                  {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, casos.length)} de {casos.length}
                </span>
                <div className="flex items-center gap-1">
                  <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                    className="px-3 py-1.5 font-data-label text-xs border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                    ← Anterior
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)}
                      className={`px-3 py-1.5 font-data-label text-xs border transition-colors ${
                        p === page ? 'bg-primary text-on-primary border-primary' : 'border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary'
                      }`}>
                      {p}
                    </button>
                  ))}
                  <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
                    className="px-3 py-1.5 font-data-label text-xs border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                    Siguiente →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
