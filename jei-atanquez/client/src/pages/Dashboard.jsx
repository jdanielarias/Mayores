import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import api from '../api/axios';
import { Montanas, Nudo, Cruz, Caracol } from '../components/Motivos';

// ── Constantes ────────────────────────────────────────────────────────────────

const TIPO_LABELS = {
  conflicto_familiar:  'Conflicto familiar',
  conflicto_tierras:   'Conflicto de tierras',
  conflicto_comunidad: 'Conflicto comunitario',
  violencia:           'Violencia',
  otro:                'Otro',
};

const PIE_COLORS = ['#442a22', '#735c00', '#4c616c', '#c9a09a', '#e9c349'];

const ESTADO_META = {
  abierto:    { label: 'Abierto',    bg: 'bg-error/10',     text: 'text-error'     },
  en_proceso: { label: 'En proceso', bg: 'bg-tertiary/10',  text: 'text-tertiary'  },
  resuelto:   { label: 'Resuelto',   bg: 'bg-primary/10',   text: 'text-primary'   },
  archivado:  { label: 'Archivado',  bg: 'bg-outline/10',   text: 'text-outline'   },
};

// ── Sub-componentes ───────────────────────────────────────────────────────────

function Spinner() {
  return (
    <div className="flex-1 flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 border-4 border-primary-fixed border-t-primary rounded-full animate-spin" />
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

function TooltipBarra({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-container-lowest border border-outline-variant px-3 py-2 text-xs shadow-md">
      <p className="font-bold text-on-surface mb-0.5">{label}</p>
      <p className="text-primary">{payload[0].value} caso{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats,   setStats]   = useState(null);
  const [casos,   setCasos]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(false);

  useEffect(() => {
    Promise.all([api.get('/estadisticas'), api.get('/casos')])
      .then(([{ data: s }, { data: c }]) => { setStats(s); setCasos(c); })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (error) return (
    <div className="p-8">
      <p className="text-error text-body-md">No se pudieron cargar los datos. Verifica la conexión.</p>
    </div>
  );

  const barData  = stats.casosPorMes.slice(-6);
  const pieData  = Object.entries(stats.casosPorTipo)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: TIPO_LABELS[k] ?? k, value: v }));
  const ultimos  = casos.slice(0, 6);

  return (
    <div className="relative">

      {/* Motivos decorativos de fondo */}
      <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center opacity-[0.025] p-64 ml-64">
        <Nudo className="w-full max-w-2xl text-primary" />
      </div>

      <div className="p-8 space-y-12 max-w-7xl mx-auto relative z-10">

        {/* ── Tarjetas de resumen ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-surface-container-lowest border border-outline-variant p-6 zig-zag-border card-lift group hover:border-primary transition-colors duration-300">
            <div className="flex justify-between items-start mb-4">
              <Montanas className="w-10 h-10 text-primary opacity-40" />
              <span className="font-data-label text-data-label text-outline uppercase tracking-widest">Total</span>
            </div>
            <p className="font-display-lg text-5xl text-primary mb-1">{stats.totalCasos}</p>
            <p className="font-body-md text-on-surface-variant font-bold">Casos registrados</p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant p-6 zig-zag-border card-lift group hover:border-error transition-colors duration-300">
            <div className="flex justify-between items-start mb-4">
              <Cruz className="w-10 h-10 text-error opacity-40" />
              <span className="font-data-label text-data-label text-outline uppercase tracking-widest">Activos</span>
            </div>
            <p className="font-display-lg text-5xl text-error mb-1">{stats.casosPorEstado.abierto ?? 0}</p>
            <p className="font-body-md text-on-surface-variant font-bold">Casos abiertos</p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant p-6 zig-zag-border card-lift group hover:border-tertiary transition-colors duration-300">
            <div className="flex justify-between items-start mb-4">
              <Caracol className="w-10 h-10 text-tertiary opacity-40" />
              <span className="font-data-label text-data-label text-outline uppercase tracking-widest">Resueltos</span>
            </div>
            <p className="font-display-lg text-5xl text-tertiary mb-1">{stats.casosPorEstado.resuelto ?? 0}</p>
            <p className="font-body-md text-on-surface-variant font-bold">Casos resueltos</p>
          </div>
        </div>

        {/* ── Gráficas ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* BarChart */}
          <div className="lg:col-span-8 bg-surface-container-low border border-outline-variant p-8 relative overflow-hidden card-lift">
            <div className="absolute top-0 right-0 h-full w-2/5 pointer-events-none opacity-[0.04] transform translate-x-8">
              <Montanas className="h-full w-full text-primary" />
            </div>
            <h2 className="font-headline-sm text-headline-sm text-primary mb-6">Casos por mes</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} margin={{ top: 0, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#827470', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#827470', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip content={<TooltipBarra />} cursor={{ fill: '#fff1eb' }} />
                <Bar dataKey="cantidad" name="Casos" fill="#442a22" radius={[2, 2, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* PieChart */}
          <div className="lg:col-span-4 bg-primary text-on-primary p-6 relative overflow-hidden card-lift">
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <Nudo className="w-full h-full text-on-primary" />
            </div>
            <h2 className="font-headline-sm text-headline-sm mb-4 relative z-10">Tipos de desarmonía</h2>
            {pieData.length === 0 ? (
              <div className="flex items-center justify-center h-48">
                <p className="text-on-primary/60 text-body-md">Sin datos</p>
              </div>
            ) : (
              <div className="relative z-10">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="45%" innerRadius={48} outerRadius={76} paddingAngle={3} dataKey="value" stroke="none">
                      {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} opacity={0.85} />)}
                    </Pie>
                    <Tooltip
                      formatter={(v, n) => [`${v} caso${v !== 1 ? 's' : ''}`, n]}
                      contentStyle={{ fontSize: 11, background: '#442a22', border: 'none', color: '#fff' }}
                    />
                    <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11, color: '#e7bdb1' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* ── Tabla de casos recientes ── */}
        <div className="bg-surface-container-lowest border-t-4 border-primary overflow-hidden">

          <div className="px-6 py-5 border-b border-outline-variant bg-surface-container-low flex items-center justify-between">
            <h2 className="font-headline-sm text-headline-sm text-primary">Casos recientes</h2>
            <button onClick={() => navigate('/casos')}
              className="font-data-label text-data-label text-outline uppercase hover:text-primary transition-colors">
              Ver todos →
            </button>
          </div>

          {ultimos.length === 0 ? (
            <p className="px-6 py-12 text-on-surface-variant text-body-md text-center">No hay casos registrados.</p>
          ) : (
            <div className="divide-y divide-outline-variant/30">
              {ultimos.map((caso) => {
                const estado = ESTADO_META[caso.estado] ?? ESTADO_META.archivado;
                return (
                  <div
                    key={caso._id}
                    onClick={() => navigate(`/casos/${caso._id}`)}
                    className="px-6 py-5 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-container transition-all duration-200 cursor-pointer group border-l-4 border-transparent hover:border-tertiary"
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-10 h-10 bg-surface-container-high flex items-center justify-center flex-shrink-0">
                        <Caracol className="w-6 h-6 text-primary opacity-50" />
                      </div>
                      <div>
                        <p className="font-body-lg font-bold text-primary group-hover:underline">
                          Caso #{caso.numero_caso}
                        </p>
                        <p className="font-body-md text-sm text-on-surface-variant">
                          {TIPO_LABELS[caso.tipo_desarmonia] ?? caso.tipo_desarmonia}
                          {caso.mayor_responsable?.nombre && ` · ${caso.mayor_responsable.nombre}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <div className="text-center">
                        <p className="font-data-label text-xs text-outline uppercase mb-1">Fecha</p>
                        <p className="font-data-label text-data-label text-on-surface">
                          {new Date(caso.fecha_apertura).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="font-data-label text-xs text-outline uppercase mb-1">Estado</p>
                        <BadgeEstado estado={caso.estado} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Footer de cita ancestral ── */}
        <div className="relative h-52 bg-surface-container-highest flex items-end overflow-hidden border-2 border-primary/20">
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none">
            <Montanas className="w-full h-full text-primary" />
          </div>
          <div className="relative p-10 z-10 w-full bg-gradient-to-t from-background via-background/70 to-transparent">
            <p className="font-display-lg text-[24px] text-primary max-w-2xl leading-snug">
              "Para que el mundo no se acabe, debemos mantener el equilibrio."
            </p>
            <p className="font-data-label text-data-label text-primary/60 uppercase tracking-widest mt-3">
              — Mandato de los Mamos de la Sierra Nevada
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
