import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Caracol, Montanas } from '../../components/Motivos';

// ── Constantes ────────────────────────────────────────────────────────────────

const TIPO_LABELS = {
  conflicto_familiar:  'Conflicto familiar',
  conflicto_tierras:   'Conflicto de tierras',
  conflicto_comunidad: 'Conflicto comunitario',
  violencia:           'Violencia',
  otro:                'Otro',
};

const BADGE = {
  abierto:    { label: 'Abierto',    cls: 'bg-red-100 text-red-700' },
  en_proceso: { label: 'En proceso', cls: 'bg-yellow-100 text-yellow-700' },
  resuelto:   { label: 'Resuelto',   cls: 'bg-green-100 text-green-700' },
  archivado:  { label: 'Archivado',  cls: 'bg-gray-100 text-gray-500' },
};

const ESTADO_OPCIONES = [
  { value: 'abierto',    label: 'Abierto' },
  { value: 'en_proceso', label: 'En proceso' },
  { value: 'resuelto',   label: 'Resuelto' },
  { value: 'archivado',  label: 'Archivado' },
];

const INPUT_CLS = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-tierra-500 focus:border-transparent transition';
const LABEL_CLS = 'block text-sm font-medium text-gray-700 mb-1';

const ICONOS_ARCHIVO = {
  'application/pdf': '📄',
  'image/jpeg': '🖼️',
  'image/png': '🖼️',
  'image/webp': '🖼️',
  'application/msword': '📝',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📝',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function fechaES(iso) {
  return new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric' });
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function BadgeEstado({ estado, size = 'md' }) {
  const { label, cls } = BADGE[estado] ?? { label: estado, cls: 'bg-gray-100 text-gray-500' };
  const pad = size === 'lg' ? 'px-3 py-1 text-sm' : 'px-2.5 py-0.5 text-xs';
  return <span className={`inline-flex rounded-full font-medium ${pad} ${cls}`}>{label}</span>;
}

// ── Modal base ────────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ModalBotones({ onClose, loading, label }) {
  return (
    <div className="flex gap-3 pt-4">
      <button type="button" onClick={onClose}
        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
        Cancelar
      </button>
      <button type="submit" disabled={loading}
        className="flex-1 px-4 py-2 bg-tierra-700 text-white rounded-lg text-sm font-medium hover:bg-tierra-900 disabled:opacity-60 transition">
        {loading ? 'Guardando...' : label}
      </button>
    </div>
  );
}

// ── Modal: Agregar audiencia ──────────────────────────────────────────────────

function ModalAudiencia({ onClose, onGuardar }) {
  const [form, setForm] = useState({ fecha: '', descripcion: '', acuerdos: '' });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fecha || !form.descripcion.trim()) { setError('La fecha y la descripción son obligatorias.'); return; }
    setLoading(true);
    try { await onGuardar(form); }
    catch (err) { setError(err.response?.data?.message || 'Error al guardar la audiencia.'); setLoading(false); }
  };

  return (
    <Modal title="Agregar audiencia" onClose={onClose}>
      {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={LABEL_CLS}>Fecha *</label>
          <input type="date" value={form.fecha} onChange={set('fecha')} required className={INPUT_CLS} />
        </div>
        <div>
          <label className={LABEL_CLS}>Descripción *</label>
          <textarea value={form.descripcion} onChange={set('descripcion')} required rows={4}
            placeholder="Describa lo ocurrido en la audiencia..."
            className={`${INPUT_CLS} resize-none`} />
        </div>
        <div>
          <label className={LABEL_CLS}>Acuerdos</label>
          <textarea value={form.acuerdos} onChange={set('acuerdos')} rows={3}
            placeholder="Acuerdos alcanzados (opcional)"
            className={`${INPUT_CLS} resize-none`} />
        </div>
        <ModalBotones onClose={onClose} loading={loading} label="Guardar audiencia" />
      </form>
    </Modal>
  );
}

// ── Modal: Cambiar estado ─────────────────────────────────────────────────────

function ModalEstado({ estadoActual, onClose, onGuardar }) {
  const [estado,     setEstado]     = useState(estadoActual);
  const [resolucion, setResolucion] = useState('');
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const requiereResolucion = estado === 'resuelto' || estado === 'archivado';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (requiereResolucion && !resolucion.trim()) { setError('La resolución aplicada es obligatoria para este estado.'); return; }
    setLoading(true);
    try { await onGuardar({ estado, ...(requiereResolucion ? { resolucion_aplicada: resolucion } : {}) }); }
    catch (err) { setError(err.response?.data?.message || 'Error al cambiar el estado.'); setLoading(false); }
  };

  return (
    <Modal title="Cambiar estado del caso" onClose={onClose}>
      {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={LABEL_CLS}>Nuevo estado</label>
          <select value={estado} onChange={(e) => { setEstado(e.target.value); setError(''); }} className={INPUT_CLS}>
            {ESTADO_OPCIONES.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        {requiereResolucion && (
          <div>
            <label className={LABEL_CLS}>Resolución aplicada *</label>
            <textarea value={resolucion} onChange={(e) => setResolucion(e.target.value)} rows={4}
              placeholder="Describa la resolución o sanción aplicada..."
              className={`${INPUT_CLS} resize-none`} />
          </div>
        )}
        <ModalBotones onClose={onClose} loading={loading} label="Cambiar estado" />
      </form>
    </Modal>
  );
}

// ── Modal: Agregar seguimiento ────────────────────────────────────────────────

function ModalSeguimiento({ onClose, onGuardar }) {
  const hoy = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({ fecha: hoy, descripcion: '', cumplido: false });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.descripcion.trim()) { setError('La descripción es obligatoria.'); return; }
    setLoading(true);
    try { await onGuardar(form); }
    catch (err) { setError(err.response?.data?.message || 'Error al guardar el seguimiento.'); setLoading(false); }
  };

  return (
    <Modal title="Registrar seguimiento" onClose={onClose}>
      {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={LABEL_CLS}>Fecha *</label>
          <input type="date" value={form.fecha} onChange={set('fecha')} required className={INPUT_CLS} />
        </div>
        <div>
          <label className={LABEL_CLS}>Descripción *</label>
          <textarea value={form.descripcion} onChange={set('descripcion')} required rows={4}
            placeholder="Describa el estado del cumplimiento de los acuerdos..."
            className={`${INPUT_CLS} resize-none`} />
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={form.cumplido} onChange={set('cumplido')}
            className="w-4 h-4 rounded border-gray-300 text-tierra-600 focus:ring-tierra-500" />
          <span className="text-sm font-medium text-gray-700">Los acuerdos fueron cumplidos</span>
        </label>
        <ModalBotones onClose={onClose} loading={loading} label="Registrar seguimiento" />
      </form>
    </Modal>
  );
}

// ── Exportar PDF ──────────────────────────────────────────────────────────────

function generarPDF(caso) {
  const doc = new jsPDF();
  const PW = doc.internal.pageSize.getWidth();
  const PH = doc.internal.pageSize.getHeight();
  const MARGIN = 18;
  const CW = PW - MARGIN * 2;
  let y = 0;

  const checkPage = (needed = 18) => { if (y + needed > PH - 22) { doc.addPage(); y = 22; } };
  const txt = (text, size = 10, bold = false, color = [31, 31, 31]) => {
    doc.setFontSize(size); doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setTextColor(...color);
    const lines = doc.splitTextToSize(String(text ?? ''), CW);
    checkPage(lines.length * (size * 0.45));
    doc.text(lines, MARGIN, y);
    y += lines.length * (size * 0.45) + 1;
  };
  const gap  = (n = 4) => { y += n; };
  const rule = () => { gap(3); doc.setDrawColor(210, 105, 30); doc.setLineWidth(0.4); doc.line(MARGIN, y, PW - MARGIN, y); gap(5); };

  doc.setFillColor(62, 28, 10);
  doc.rect(0, 0, PW, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13); doc.setFont('helvetica', 'bold');
  doc.text('Sistema JEI — Jurisdiccion Especial Indigena', MARGIN, 12);
  doc.setFontSize(9); doc.setFont('helvetica', 'normal');
  doc.text('Consejo Local de Mayores Kankuamo · Atanquez, Cesar, Colombia', MARGIN, 21);
  y = 42;

  txt(`Caso N° ${caso.numero_caso}`, 16, true, [62, 28, 10]); gap(2);
  txt(`Fecha de apertura: ${fechaES(caso.fecha_apertura)}`);
  txt(`Estado: ${BADGE[caso.estado]?.label ?? caso.estado}`);
  txt(`Tipo de desarmonia: ${TIPO_LABELS[caso.tipo_desarmonia] ?? caso.tipo_desarmonia}`);
  if (caso.mayor_responsable) txt(`Mayor responsable: ${caso.mayor_responsable.nombre}`);
  rule();

  txt('Descripcion del caso', 12, true, [62, 28, 10]); gap(3); txt(caso.descripcion); rule();

  txt('Involucrados', 12, true, [62, 28, 10]); gap(3);
  if (caso.involucrados?.length > 0) {
    caso.involucrados.forEach((p) => { txt(`• ${p.nombre} ${p.apellido}${p.cedula ? ` — CC ${p.cedula}` : ''}${p.comunidad ? ` — ${p.comunidad}` : ''}`); gap(1); });
  } else { txt('Sin involucrados registrados.', 10, false, [150, 150, 150]); }
  rule();

  txt('Historial de audiencias', 12, true, [62, 28, 10]); gap(3);
  if (caso.audiencias?.length > 0) {
    caso.audiencias.forEach((a, i) => {
      checkPage(30);
      txt(`Audiencia ${i + 1} — ${fechaES(a.fecha)}`, 10, true); gap(2);
      txt(a.descripcion);
      if (a.acuerdos) { gap(2); txt(`Acuerdos: ${a.acuerdos}`, 10, false, [80, 80, 80]); }
      gap(5);
    });
  } else { txt('Sin audiencias registradas.', 10, false, [150, 150, 150]); }

  if (caso.seguimientos?.length > 0) {
    rule();
    txt('Seguimiento de acuerdos', 12, true, [62, 28, 10]); gap(3);
    caso.seguimientos.forEach((s, i) => {
      checkPage(20);
      txt(`Seguimiento ${i + 1} — ${fechaES(s.fecha)}`, 10, true); gap(2);
      txt(s.descripcion);
      txt(`Estado: ${s.cumplido ? 'Acuerdos cumplidos' : 'Pendiente de cumplimiento'}`, 10, false, s.cumplido ? [34, 139, 34] : [180, 100, 0]);
      gap(4);
    });
  }

  if (caso.resolucion_aplicada) {
    rule();
    txt('Resolucion aplicada', 12, true, [62, 28, 10]); gap(3); txt(caso.resolucion_aplicada);
    if (caso.fecha_resolucion) { gap(2); txt(`Fecha de resolucion: ${fechaES(caso.fecha_resolucion)}`); }
  }

  const totalPgs = doc.internal.getNumberOfPages();
  const generado = new Date().toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric' });
  for (let i = 1; i <= totalPgs; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5); doc.setFont('helvetica', 'italic'); doc.setTextColor(170, 170, 170);
    doc.text(`Generado el ${generado} — Sistema JEI Kankuamo Atanquez`, MARGIN, PH - 10);
    doc.text(`Pag. ${i} / ${totalPgs}`, PW - MARGIN - 14, PH - 10);
  }

  doc.save(`caso-${caso.numero_caso}-jei.pdf`);
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function DetalleCaso() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [caso,             setCaso]             = useState(null);
  const [loading,          setLoading]          = useState(true);
  const [error,            setError]            = useState(false);
  const [modalAudiencia,   setModalAudiencia]   = useState(false);
  const [modalEstado,      setModalEstado]      = useState(false);
  const [modalSeguimiento, setModalSeguimiento] = useState(false);
  const [subiendoArchivo,  setSubiendoArchivo]  = useState(false);
  const [errorArchivo,     setErrorArchivo]     = useState('');

  useEffect(() => {
    api.get(`/casos/${id}`)
      .then(({ data }) => setCaso(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  const canEdit       = user?.rol === 'admin' || user?.rol === 'mayor' || user?.rol === 'secretario';
  const canChangeState = user?.rol === 'admin' || user?.rol === 'mayor';

  const handleAgregarAudiencia = async (form) => {
    const { data } = await api.post(`/casos/${id}/audiencias`, form);
    setCaso((c) => ({ ...c, audiencias: [...c.audiencias, data] }));
    setModalAudiencia(false);
  };

  const handleCambiarEstado = async (update) => {
    const { data } = await api.patch(`/casos/${id}/estado`, update);
    setCaso((c) => ({ ...c, ...data }));
    setModalEstado(false);
  };

  const handleAgregarSeguimiento = async (form) => {
    const { data } = await api.post(`/casos/${id}/seguimientos`, form);
    setCaso((c) => ({ ...c, seguimientos: [...(c.seguimientos || []), data] }));
    setModalSeguimiento(false);
  };

  const handleToggleCumplido = async (segId, cumplido) => {
    const { data } = await api.patch(`/casos/${id}/seguimientos/${segId}`, { cumplido: !cumplido });
    setCaso((c) => ({
      ...c,
      seguimientos: c.seguimientos.map((s) => s._id === segId ? { ...s, cumplido: data.cumplido } : s),
    }));
  };

  const handleSubirArchivo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubiendoArchivo(true);
    setErrorArchivo('');
    try {
      const fd = new FormData();
      fd.append('archivo', file);
      const { data } = await api.post(`/casos/${id}/archivos`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCaso((c) => ({ ...c, archivos: [...(c.archivos || []), data] }));
    } catch (err) {
      setErrorArchivo(err.response?.data?.message || 'Error al subir el archivo.');
    } finally {
      setSubiendoArchivo(false);
      e.target.value = '';
    }
  };

  const handleEliminarArchivo = async (archivoId) => {
    if (!confirm('¿Eliminar este archivo?')) return;
    await api.delete(`/casos/${id}/archivos/${archivoId}`);
    setCaso((c) => ({ ...c, archivos: c.archivos.filter((a) => a._id !== archivoId) }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="w-8 h-8 border-4 border-tierra-200 border-t-tierra-700 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !caso) {
    return (
      <div className="p-8">
        <button onClick={() => navigate('/casos')} className="text-tierra-700 text-sm hover:underline mb-4 block">← Casos</button>
        <p className="text-red-500 text-sm">No se pudo cargar el caso. Verifica la conexión con el servidor.</p>
      </div>
    );
  }

  const audienciasOrdenadas  = [...(caso.audiencias  ?? [])].sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  const seguimientosOrdenados = [...(caso.seguimientos ?? [])].sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  return (
    <div className="p-8 space-y-6 relative">
      <Caracol  className="absolute top-4 right-4 w-40 h-40 text-tierra-700 opacity-[0.05] pointer-events-none" />
      <Montanas className="absolute bottom-8 right-4 w-36 h-36 text-tierra-700 opacity-[0.05] pointer-events-none" />
      {modalAudiencia   && <ModalAudiencia   onClose={() => setModalAudiencia(false)}   onGuardar={handleAgregarAudiencia} />}
      {modalEstado      && <ModalEstado      estadoActual={caso.estado} onClose={() => setModalEstado(false)} onGuardar={handleCambiarEstado} />}
      {modalSeguimiento && <ModalSeguimiento onClose={() => setModalSeguimiento(false)} onGuardar={handleAgregarSeguimiento} />}

      {/* ── Encabezado ── */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <button onClick={() => navigate('/casos')} className="text-tierra-700 text-sm hover:underline mb-2 block">← Casos</button>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-serif text-2xl font-bold text-gray-900">Caso #{caso.numero_caso}</h1>
            <BadgeEstado estado={caso.estado} size="lg" />
          </div>
          <p className="font-mono text-[11px] text-gray-400 mt-1 uppercase tracking-wider">Abierto el {fechaES(caso.fecha_apertura)}</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button onClick={() => generarPDF(caso)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
            Exportar PDF
          </button>
          {canChangeState && (
            <button onClick={() => setModalEstado(true)}
              className="px-4 py-2 bg-tierra-700 text-white text-sm font-medium rounded-lg hover:bg-tierra-900 transition">
              Cambiar estado
            </button>
          )}
        </div>
      </div>

      {/* ── Información general ── */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 zig-zag-border overflow-hidden">
        <h2 className="font-mono text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-4">Información general</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <dt className="text-xs font-medium text-gray-400 uppercase tracking-wider">Tipo de desarmonía</dt>
            <dd className="mt-1 text-gray-800 font-medium">{TIPO_LABELS[caso.tipo_desarmonia] ?? caso.tipo_desarmonia}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-gray-400 uppercase tracking-wider">Mayor responsable</dt>
            <dd className="mt-1 text-gray-800 font-medium">{caso.mayor_responsable?.nombre ?? '—'}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium text-gray-400 uppercase tracking-wider">Descripción</dt>
            <dd className="mt-1 text-gray-700 leading-relaxed whitespace-pre-wrap">{caso.descripcion}</dd>
          </div>
          {caso.resolucion_aplicada && (
            <>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-gray-400 uppercase tracking-wider">Resolución aplicada</dt>
                <dd className="mt-1 text-gray-700 leading-relaxed whitespace-pre-wrap">{caso.resolucion_aplicada}</dd>
              </div>
              {caso.fecha_resolucion && (
                <div>
                  <dt className="text-xs font-medium text-gray-400 uppercase tracking-wider">Fecha de resolución</dt>
                  <dd className="mt-1 text-gray-800 font-medium">{fechaES(caso.fecha_resolucion)}</dd>
                </div>
              )}
            </>
          )}
        </dl>
      </section>

      {/* ── Involucrados ── */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-mono text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-4">
          Involucrados ({caso.involucrados?.length ?? 0})
        </h2>
        {!caso.involucrados?.length ? (
          <p className="text-gray-400 text-sm">Sin involucrados registrados.</p>
        ) : (
          <ul className="divide-y divide-gray-50">
            {caso.involucrados.map((p) => (
              <li key={p._id} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-800">{p.nombre} {p.apellido}</p>
                  <p className="text-sm text-gray-400 mt-0.5">
                    {p.cedula && <span>CC {p.cedula}</span>}
                    {p.cedula && p.comunidad && <span> · </span>}
                    {p.comunidad && <span>{p.comunidad}</span>}
                    {p.telefono && <span> · {p.telefono}</span>}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── Audiencias ── */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
            Audiencias ({audienciasOrdenadas.length})
          </h2>
          {canEdit && (
            <button onClick={() => setModalAudiencia(true)}
              className="px-3 py-1.5 bg-tierra-700 text-white text-xs font-medium rounded-lg hover:bg-tierra-900 transition">
              + Agregar audiencia
            </button>
          )}
        </div>
        {audienciasOrdenadas.length === 0 ? (
          <p className="text-gray-400 text-sm">Sin audiencias registradas.</p>
        ) : (
          <ol className="space-y-5">
            {audienciasOrdenadas.map((a, i) => (
              <li key={a._id ?? i} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full bg-tierra-100 border-2 border-tierra-500 flex items-center justify-center text-xs font-bold text-tierra-700 shrink-0">
                    {i + 1}
                  </div>
                  {i < audienciasOrdenadas.length - 1 && <div className="w-0.5 flex-1 bg-tierra-100 mt-1" />}
                </div>
                <div className="pb-5 flex-1 min-w-0">
                  <p className="text-xs font-semibold text-tierra-700 mb-1">{fechaES(a.fecha)}</p>
                  <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{a.descripcion}</p>
                  {a.acuerdos && (
                    <div className="mt-2 px-3 py-2 bg-green-50 border border-green-100 rounded-lg">
                      <p className="text-xs font-semibold text-green-700 mb-0.5">Acuerdos</p>
                      <p className="text-sm text-green-800 leading-relaxed whitespace-pre-wrap">{a.acuerdos}</p>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* ── Seguimiento de acuerdos ── */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
            Seguimiento de acuerdos ({seguimientosOrdenados.length})
          </h2>
          {canEdit && (
            <button onClick={() => setModalSeguimiento(true)}
              className="px-3 py-1.5 bg-tierra-700 text-white text-xs font-medium rounded-lg hover:bg-tierra-900 transition">
              + Registrar seguimiento
            </button>
          )}
        </div>
        {seguimientosOrdenados.length === 0 ? (
          <p className="text-gray-400 text-sm">Sin seguimientos registrados. Úsalos para verificar el cumplimiento de los acuerdos.</p>
        ) : (
          <ul className="divide-y divide-gray-50">
            {seguimientosOrdenados.map((s) => (
              <li key={s._id} className="py-4 flex items-start gap-4">
                <button
                  onClick={() => canEdit && handleToggleCumplido(s._id, s.cumplido)}
                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                    s.cumplido
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-gray-300 hover:border-green-400'
                  } ${canEdit ? 'cursor-pointer' : 'cursor-default'}`}
                  title={s.cumplido ? 'Marcar como pendiente' : 'Marcar como cumplido'}
                >
                  {s.cumplido && (
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-tierra-700">{fechaES(s.fecha)}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.cumplido ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {s.cumplido ? 'Cumplido' : 'Pendiente'}
                    </span>
                    {s.registrado_por && (
                      <span className="text-xs text-gray-400">por {s.registrado_por.nombre}</span>
                    )}
                  </div>
                  <p className="text-gray-700 text-sm mt-1 leading-relaxed">{s.descripcion}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── Archivos adjuntos ── */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
            Archivos adjuntos ({caso.archivos?.length ?? 0})
          </h2>
          {canEdit && (
            <label className={`px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
              subiendoArchivo
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-tierra-700 text-white hover:bg-tierra-900'
            }`}>
              {subiendoArchivo ? 'Subiendo...' : '+ Adjuntar archivo'}
              <input type="file" className="hidden" onChange={handleSubirArchivo} disabled={subiendoArchivo}
                accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx" />
            </label>
          )}
        </div>

        {errorArchivo && (
          <div className="mb-3 px-4 py-2 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{errorArchivo}</div>
        )}

        {!caso.archivos?.length ? (
          <p className="text-gray-400 text-sm">Sin archivos adjuntos. Puedes subir actas, fotos o documentos relacionados al caso.</p>
        ) : (
          <ul className="divide-y divide-gray-50">
            {caso.archivos.map((a) => (
              <li key={a._id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl flex-shrink-0">{ICONOS_ARCHIVO[a.tipo] ?? '📎'}</span>
                  <div className="min-w-0">
                    <a
                      href={`http://localhost:3001/uploads/${a.nombre_archivo}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-tierra-700 hover:underline truncate block"
                    >
                      {a.nombre_original}
                    </a>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatBytes(a.tamaño)}
                      {a.subido_por && ` · subido por ${a.subido_por.nombre}`}
                      {a.createdAt && ` · ${new Date(a.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}`}
                    </p>
                  </div>
                </div>
                {canChangeState && (
                  <button onClick={() => handleEliminarArchivo(a._id)}
                    className="text-xs text-red-500 hover:text-red-700 font-medium flex-shrink-0 transition">
                    Eliminar
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-gray-400 mt-3">Formatos permitidos: PDF, imágenes (JPG, PNG) y documentos Word. Máximo 10 MB.</p>
      </section>
    </div>
  );
}
