import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { getMayores, buscarPersonas, crearPersona } from '../../api/personas';
import { crearCaso } from '../../api/casos';

// ── Constantes ────────────────────────────────────────────────────────────────

const TIPO_OPCIONES = [
  { value: 'conflicto_familiar',  label: 'Conflicto familiar' },
  { value: 'conflicto_tierras',   label: 'Conflicto de tierras' },
  { value: 'conflicto_comunidad', label: 'Conflicto comunitario' },
  { value: 'violencia',           label: 'Violencia' },
  { value: 'otro',                label: 'Otro' },
];

const INPUT_CLS = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-tierra-500 focus:border-transparent transition';
const LABEL_CLS = 'block text-sm font-medium text-gray-700 mb-1';
const ERROR_CLS = 'text-red-500 text-xs mt-1';

// ── Modal persona nueva ───────────────────────────────────────────────────────

function ModalPersona({ onClose, onCreated }) {
  const INIT = { nombre: '', apellido: '', cedula: '', comunidad: 'Atánquez', telefono: '' };
  const [form,     setForm]     = useState(INIT);
  const [guardando, setGuardando] = useState(false);
  const [error,    setError]    = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      const data = await crearPersona(form);
      onCreated(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la persona.');
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">Registrar nueva persona</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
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

export default function NuevoCaso() {
  const navigate = useNavigate();
  const debounceRef = useRef(null);

  const [form, setForm] = useState({ tipo_desarmonia: '', descripcion: '', mayor_responsable: '' });
  const [mayores,       setMayores]       = useState([]);
  const [involucrados,  setInvolucrados]  = useState([]);
  const [busqueda,      setBusqueda]      = useState('');
  const [sugerencias,   setSugerencias]   = useState([]);
  const [buscando,      setBuscando]      = useState(false);
  const [mostrarModal,  setMostrarModal]  = useState(false);
  const [guardando,     setGuardando]     = useState(false);
  const [errors,        setErrors]        = useState({});

  useEffect(() => {
    getMayores()
      .then(setMayores)
      .catch(() => {});
  }, []);

  const handleBusqueda = (valor) => {
    setBusqueda(valor);
    clearTimeout(debounceRef.current);
    if (!valor.trim()) { setSugerencias([]); return; }
    debounceRef.current = setTimeout(async () => {
      setBuscando(true);
      try {
        const data = await buscarPersonas(valor);
        const ids = new Set(involucrados.map((p) => p._id));
        setSugerencias(data.filter((p) => !ids.has(p._id)));
      } catch {
        setSugerencias([]);
      } finally {
        setBuscando(false);
      }
    }, 300);
  };

  const agregarInvolucrado = (persona) => {
    setInvolucrados((prev) => [...prev, persona]);
    setBusqueda('');
    setSugerencias([]);
    setErrors((e) => ({ ...e, involucrados: '' }));
  };

  const quitarInvolucrado = (id) => setInvolucrados((prev) => prev.filter((p) => p._id !== id));

  const validate = () => {
    const e = {};
    if (!form.tipo_desarmonia)    e.tipo_desarmonia = 'El tipo de desarmonía es obligatorio.';
    if (!form.descripcion.trim()) e.descripcion     = 'La descripción es obligatoria.';
    if (involucrados.length === 0) e.involucrados   = 'Debe agregar al menos un involucrado.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setGuardando(true);
    try {
      const payload = {
        tipo_desarmonia:   form.tipo_desarmonia,
        descripcion:       form.descripcion,
        involucrados:      involucrados.map((p) => p._id),
        ...(form.mayor_responsable ? { mayor_responsable: form.mayor_responsable } : {}),
      };
      const data = await crearCaso(payload);
      // Si es offline el _id es temporal, navegar a la lista en vez del detalle
      navigate(data._offline ? '/casos' : `/casos/${data._id}`);
    } catch (err) {
      setErrors((e) => ({ ...e, submit: err.response?.data?.message || 'Error al guardar el caso.' }));
      setGuardando(false);
    }
  };

  const setField = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: '' }));
  };

  const showDropdown = busqueda.trim().length > 0;

  return (
    <div className="p-8">
      {mostrarModal && (
        <ModalPersona
          onClose={() => setMostrarModal(false)}
          onCreated={(p) => { agregarInvolucrado(p); setMostrarModal(false); }}
        />
      )}

      {/* Encabezado */}
      <div className="mb-6">
        <button onClick={() => navigate('/casos')} className="text-tierra-700 text-sm hover:underline mb-2 block">
          ← Volver a casos
        </button>
        <h1 className="font-serif text-2xl font-bold text-gray-900">Registrar nuevo caso</h1>
        <p className="text-gray-400 text-sm mt-0.5">Complete los datos del caso de desarmonía</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Columna izquierda */}
          <div className="space-y-6">

            {/* Tipo de desarmonía */}
            <div>
              <label className={LABEL_CLS}>Tipo de desarmonía *</label>
              <select
                value={form.tipo_desarmonia}
                onChange={setField('tipo_desarmonia')}
                className={`${INPUT_CLS} ${errors.tipo_desarmonia ? 'border-red-400 ring-red-200' : ''}`}
              >
                <option value="">Seleccionar tipo...</option>
                {TIPO_OPCIONES.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              {errors.tipo_desarmonia && <p className={ERROR_CLS}>{errors.tipo_desarmonia}</p>}
            </div>

            {/* Mayor responsable */}
            <div>
              <label className={LABEL_CLS}>Mayor responsable</label>
              <select value={form.mayor_responsable} onChange={setField('mayor_responsable')} className={INPUT_CLS}>
                <option value="">Sin asignar</option>
                {mayores.map((m) => (
                  <option key={m._id} value={m._id}>{m.nombre}</option>
                ))}
              </select>
            </div>

          </div>

          {/* Columna derecha */}
          <div className="space-y-6">

            {/* Descripción */}
            <div>
              <label className={LABEL_CLS}>Descripción del caso *</label>
              <textarea
                value={form.descripcion}
                onChange={setField('descripcion')}
                rows={5}
                placeholder="Describa detalladamente los hechos que originan el caso de desarmonía..."
                className={`${INPUT_CLS} resize-none ${errors.descripcion ? 'border-red-400' : ''}`}
              />
              {errors.descripcion && <p className={ERROR_CLS}>{errors.descripcion}</p>}
            </div>

          </div>
        </div>

        {/* Involucrados — ancho completo */}
        <div>
          <label className={LABEL_CLS}>Involucrados *</label>

          {/* Chips de seleccionados */}
          {involucrados.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {involucrados.map((p) => (
                <span
                  key={p._id}
                  className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 bg-tierra-100 text-tierra-800 text-sm rounded-full font-medium"
                >
                  {p.nombre} {p.apellido}
                  <button
                    type="button"
                    onClick={() => quitarInvolucrado(p._id)}
                    className="w-4 h-4 flex items-center justify-center rounded-full text-tierra-600 hover:bg-tierra-200 hover:text-tierra-900 font-bold text-xs"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Input de búsqueda con dropdown */}
          <div className="relative">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => handleBusqueda(e.target.value)}
              onBlur={() => setTimeout(() => setSugerencias([]), 180)}
              placeholder="Buscar por nombre, apellido o cédula..."
              className={`${INPUT_CLS} ${errors.involucrados ? 'border-red-400' : ''}`}
            />

            {showDropdown && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                {buscando ? (
                  <p className="px-4 py-3 text-sm text-gray-400">Buscando...</p>
                ) : sugerencias.length === 0 ? (
                  <div className="px-4 py-3">
                    <p className="text-sm text-gray-400">Sin resultados para <em>"{busqueda}"</em></p>
                  </div>
                ) : (
                  sugerencias.slice(0, 8).map((p) => (
                    <button
                      key={p._id}
                      type="button"
                      onMouseDown={() => agregarInvolucrado(p)}
                      className="w-full text-left px-4 py-2.5 hover:bg-tierra-100 text-sm border-b border-gray-50 last:border-0 transition-colors"
                    >
                      <span className="font-medium text-gray-800">{p.nombre} {p.apellido}</span>
                      {p.cedula && <span className="text-gray-400 ml-2 text-xs">CC {p.cedula}</span>}
                      {p.comunidad && <span className="text-gray-400 ml-2 text-xs">· {p.comunidad}</span>}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMostrarModal(true)}
            className="mt-2 text-sm text-tierra-700 font-medium hover:underline"
          >
            + Registrar persona nueva
          </button>

          {errors.involucrados && <p className={ERROR_CLS}>{errors.involucrados}</p>}
        </div>

        {/* Error general */}
        {errors.submit && (
          <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {errors.submit}
          </div>
        )}

        {/* Botones */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/casos')}
            className="px-5 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="px-6 py-2 bg-tierra-700 text-white rounded-lg text-sm font-medium hover:bg-tierra-900 disabled:opacity-60 transition"
          >
            {guardando ? 'Guardando...' : 'Guardar caso'}
          </button>
        </div>
      </form>
    </div>
  );
}
