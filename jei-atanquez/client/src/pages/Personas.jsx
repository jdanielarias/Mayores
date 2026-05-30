import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { Nudo, Montanas } from '../components/Motivos';

// ── Constantes ────────────────────────────────────────────────────────────────

const INPUT_CLS  = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-tierra-500 focus:border-transparent transition';
const LABEL_CLS  = 'block text-sm font-medium text-gray-700 mb-1';

// ── Modal registro de persona ─────────────────────────────────────────────────

function ModalPersona({ onClose, onCreated }) {
  const INIT = { nombre: '', apellido: '', cedula: '', comunidad: 'Atánquez', telefono: '', observaciones: '' };
  const [form,     setForm]     = useState(INIT);
  const [guardando, setGuardando] = useState(false);
  const [error,    setError]    = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      const { data } = await api.post('/personas', form);
      onCreated(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la persona.');
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-lg font-semibold text-gray-900">Registrar persona</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Nombre *</label>
              <input className={INPUT_CLS} value={form.nombre} onChange={set('nombre')} required placeholder="Nombre" />
            </div>
            <div>
              <label className={LABEL_CLS}>Apellido *</label>
              <input className={INPUT_CLS} value={form.apellido} onChange={set('apellido')} required placeholder="Apellido" />
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Cédula</label>
            <input className={INPUT_CLS} value={form.cedula} onChange={set('cedula')} placeholder="Número de cédula" />
          </div>

          <div>
            <label className={LABEL_CLS}>Comunidad</label>
            <input className={INPUT_CLS} value={form.comunidad} onChange={set('comunidad')} placeholder="Comunidad" />
          </div>

          <div>
            <label className={LABEL_CLS}>Teléfono</label>
            <input className={INPUT_CLS} value={form.telefono} onChange={set('telefono')} placeholder="Número de teléfono" />
          </div>

          <div>
            <label className={LABEL_CLS}>Observaciones</label>
            <textarea
              className={`${INPUT_CLS} resize-none`}
              value={form.observaciones}
              onChange={set('observaciones')}
              rows={3}
              placeholder="Notas adicionales sobre la persona (opcional)"
            />
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="flex-1 px-4 py-2 bg-tierra-700 text-white rounded-lg text-sm font-medium hover:bg-tierra-900 disabled:opacity-60 transition"
            >
              {guardando ? 'Guardando...' : 'Registrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function Personas() {
  const [personas,   setPersonas]   = useState([]);
  const [casosMap,   setCasosMap]   = useState({});
  const [search,     setSearch]     = useState('');
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(false);
  const [showModal,  setShowModal]  = useState(false);

  // Mapa persona_id → cantidad de casos, cargado una vez
  useEffect(() => {
    api.get('/casos').then(({ data }) => {
      const map = {};
      data.forEach((c) => {
        c.involucrados?.forEach((p) => {
          if (p._id) map[p._id] = (map[p._id] || 0) + 1;
        });
      });
      setCasosMap(map);
    }).catch(() => {});
  }, []);

  const fetchPersonas = useCallback(async (q) => {
    setLoading(true);
    setError(false);
    try {
      const { data } = await api.get('/personas', q.trim() ? { params: { search: q.trim() } } : {});
      setPersonas(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // Búsqueda con debounce de 300 ms
  useEffect(() => {
    const t = setTimeout(() => fetchPersonas(search), search ? 300 : 0);
    return () => clearTimeout(t);
  }, [search, fetchPersonas]);

  const handleCreated = (nueva) => {
    setShowModal(false);
    // Re-fetch para mantener orden alfabético correcto
    fetchPersonas(search);
  };

  return (
    <div className="p-8 relative">
      <Nudo     className="absolute top-4 right-4 w-36 h-36 text-tierra-700 opacity-[0.05] pointer-events-none" />
      <Montanas className="absolute bottom-8 right-6 w-32 h-32 text-tierra-700 opacity-[0.05] pointer-events-none" />
      {showModal && (
        <ModalPersona onClose={() => setShowModal(false)} onCreated={handleCreated} />
      )}

      {/* ── Encabezado ── */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900">Personas</h1>
          <p className="font-mono text-[11px] text-gray-400 mt-1 uppercase tracking-wider">Directorio de miembros de la comunidad</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-tierra-700 text-white text-sm font-medium rounded-lg hover:bg-tierra-900 transition-colors"
        >
          + Registrar persona
        </button>
      </div>

      {/* ── Buscador ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5">
        <div className="relative max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
            </svg>
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, apellido o cédula..."
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-tierra-500 focus:border-transparent transition"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* ── Tabla ── */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden zig-zag-border">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-tierra-200 border-t-tierra-700 rounded-full animate-spin" />
          </div>
        ) : error ? (
          <p className="px-6 py-10 text-red-500 text-sm text-center">Error al cargar las personas.</p>
        ) : personas.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-gray-400 text-sm">
              {search ? `Sin resultados para "${search}"` : 'No hay personas registradas todavía.'}
            </p>
            {search && (
              <button onClick={() => setSearch('')} className="mt-3 text-tierra-700 text-sm font-medium hover:underline">
                Limpiar búsqueda
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Nombre completo', 'Cédula', 'Comunidad', 'Teléfono', 'Casos asociados'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left font-mono text-[10px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {personas.map((p) => (
                  <tr key={p._id} className="hover:bg-tierra-100 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-gray-800">
                      {p.nombre} {p.apellido}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 tabular-nums">
                      {p.cedula || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{p.comunidad || '—'}</td>
                    <td className="px-5 py-3.5 text-gray-500 tabular-nums">
                      {p.telefono || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      {casosMap[p._id] ? (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-tierra-100 text-tierra-700">
                          {casosMap[p._id]} caso{casosMap[p._id] !== 1 ? 's' : ''}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-5 py-3 border-t border-gray-100">
              <p className="text-xs text-gray-400">
                {personas.length} persona{personas.length !== 1 ? 's' : ''} encontrada{personas.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
