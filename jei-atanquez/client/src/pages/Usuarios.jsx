import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

// ── Constantes ────────────────────────────────────────────────────────────────

const ROL_BADGE = {
  admin:      { label: 'Admin',      cls: 'bg-tierra-100 text-tierra-700' },
  mayor:      { label: 'Mayor',      cls: 'bg-blue-100   text-blue-700'   },
  secretario: { label: 'Secretario', cls: 'bg-green-100  text-green-700'  },
  consulta:   { label: 'Consulta',   cls: 'bg-gray-100   text-gray-600'   },
};

const INPUT_CLS = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-tierra-500 focus:border-transparent transition';
const LABEL_CLS = 'block text-sm font-medium text-gray-700 mb-1';

// ── Modal crear usuario ───────────────────────────────────────────────────────

function ModalUsuario({ onClose, onCreated }) {
  const INIT = { nombre: '', email: '', password: '', rol: 'consulta' };
  const [form,      setForm]      = useState(INIT);
  const [guardando, setGuardando] = useState(false);
  const [error,     setError]     = useState('');

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      const { data } = await api.post('/usuarios', form);
      onCreated(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear el usuario.');
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">Crear usuario</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={LABEL_CLS}>Nombre completo *</label>
            <input className={INPUT_CLS} value={form.nombre} onChange={set('nombre')} required placeholder="Nombre y apellido" />
          </div>

          <div>
            <label className={LABEL_CLS}>Correo electrónico *</label>
            <input className={INPUT_CLS} type="email" value={form.email} onChange={set('email')} required placeholder="usuario@jei.com" />
          </div>

          <div>
            <label className={LABEL_CLS}>Contraseña *</label>
            <input className={INPUT_CLS} type="password" value={form.password} onChange={set('password')} required placeholder="Mínimo 6 caracteres" minLength={6} />
          </div>

          <div>
            <label className={LABEL_CLS}>Rol</label>
            <select value={form.rol} onChange={set('rol')} className={INPUT_CLS}>
              <option value="consulta">Consulta — solo lectura</option>
              <option value="secretario">Secretario — registra casos y audiencias</option>
              <option value="mayor">Mayor — crea, edita y cambia estado de casos</option>
              <option value="admin">Admin — acceso total</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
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
              {guardando ? 'Creando...' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Modal editar usuario ──────────────────────────────────────────────────────

function ModalEditarUsuario({ usuario, onClose, onUpdated }) {
  const [form,      setForm]      = useState({ nombre: usuario.nombre, email: usuario.email, rol: usuario.rol, password: '' });
  const [guardando, setGuardando] = useState(false);
  const [error,     setError]     = useState('');

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      const payload = { nombre: form.nombre, email: form.email, rol: form.rol };
      if (form.password.trim()) payload.password = form.password;
      const { data } = await api.put(`/usuarios/${usuario._id}`, payload);
      onUpdated(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al actualizar el usuario.');
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">Editar usuario</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={LABEL_CLS}>Nombre completo *</label>
            <input className={INPUT_CLS} value={form.nombre} onChange={set('nombre')} required />
          </div>
          <div>
            <label className={LABEL_CLS}>Correo electrónico *</label>
            <input className={INPUT_CLS} type="email" value={form.email} onChange={set('email')} required />
          </div>
          <div>
            <label className={LABEL_CLS}>Rol</label>
            <select value={form.rol} onChange={set('rol')} className={INPUT_CLS}>
              <option value="consulta">Consulta — solo lectura</option>
              <option value="secretario">Secretario — registra casos y audiencias</option>
              <option value="mayor">Mayor — crea, edita y cambia estado de casos</option>
              <option value="admin">Admin — acceso total</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Nueva contraseña <span className="text-gray-400 font-normal">(dejar vacío para no cambiar)</span></label>
            <input className={INPUT_CLS} type="password" value={form.password} onChange={set('password')} placeholder="Mínimo 6 caracteres" minLength={6} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="flex-1 px-4 py-2 bg-tierra-700 text-white rounded-lg text-sm font-medium hover:bg-tierra-900 disabled:opacity-60 transition">
              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function Usuarios() {
  const { user: yo } = useAuth();
  const [usuarios,       setUsuarios]       = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(false);
  const [showModal,      setShowModal]      = useState(false);
  const [editando,       setEditando]       = useState(null);
  const [eliminandoId,   setEliminandoId]   = useState(null);

  const fetchUsuarios = async () => {
    setLoading(true);
    setError(false);
    try {
      const { data } = await api.get('/usuarios');
      setUsuarios(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsuarios(); }, []);

  const handleCreated = (nuevo) => {
    setShowModal(false);
    setUsuarios((prev) => [nuevo, ...prev]);
  };

  const handleUpdated = (actualizado) => {
    setEditando(null);
    setUsuarios((prev) => prev.map((u) => u._id === actualizado._id ? actualizado : u));
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este usuario? Esta acción no se puede deshacer.')) return;
    setEliminandoId(id);
    try {
      await api.delete(`/usuarios/${id}`);
      setUsuarios((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Error al eliminar el usuario.');
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <div className="p-8">
      {showModal && (
        <ModalUsuario onClose={() => setShowModal(false)} onCreated={handleCreated} />
      )}
      {editando && (
        <ModalEditarUsuario usuario={editando} onClose={() => setEditando(null)} onUpdated={handleUpdated} />
      )}

      {/* ── Encabezado ── */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-gray-900">Usuarios</h1>
          <p className="font-mono text-[11px] text-gray-400 mt-1 uppercase tracking-wider">Gestión de autoridades y personal del sistema</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-tierra-700 text-white text-sm font-medium rounded-lg hover:bg-tierra-900 transition-colors"
        >
          + Crear usuario
        </button>
      </div>

      {/* ── Tabla ── */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden zig-zag-border">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-tierra-200 border-t-tierra-700 rounded-full animate-spin" />
          </div>
        ) : error ? (
          <p className="px-6 py-10 text-red-500 text-sm text-center">
            Error al cargar los usuarios. Verifica la conexión con el servidor.
          </p>
        ) : usuarios.length === 0 ? (
          <p className="px-6 py-16 text-gray-400 text-sm text-center">No hay usuarios registrados.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {['Nombre', 'Correo electrónico', 'Rol', 'Fecha de creación', ''].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {usuarios.map((u) => {
                    const badge = ROL_BADGE[u.rol] ?? { label: u.rol, cls: 'bg-gray-100 text-gray-600' };
                    return (
                      <tr key={u._id} className="hover:bg-tierra-100 transition-colors">
                        <td className="px-5 py-3.5 font-medium text-gray-800">{u.nombre}</td>
                        <td className="px-5 py-3.5 text-gray-500">{u.email}</td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-gray-400 text-xs tabular-nums whitespace-nowrap">
                          {new Date(u.createdAt).toLocaleDateString('es-CO', {
                            day: '2-digit', month: 'short', year: 'numeric',
                          })}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              onClick={() => setEditando(u)}
                              className="px-3 py-1 text-xs font-medium text-tierra-700 border border-tierra-300 rounded-lg hover:bg-tierra-50 transition"
                            >
                              Editar
                            </button>
                            {u._id !== yo?.id && (
                              <button
                                onClick={() => handleEliminar(u._id)}
                                disabled={eliminandoId === u._id}
                                className="px-3 py-1 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 transition"
                              >
                                {eliminandoId === u._id ? '...' : 'Eliminar'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 border-t border-gray-100">
              <p className="text-xs text-gray-400">
                {usuarios.length} usuario{usuarios.length !== 1 ? 's' : ''} registrado{usuarios.length !== 1 ? 's' : ''}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
