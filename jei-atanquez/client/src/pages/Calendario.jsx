import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Caracol, Cruz } from '../components/Motivos';

// ── Constantes ────────────────────────────────────────────────────────────────

const TIPO_LABELS = {
  conflicto_familiar:  'Conflicto familiar',
  conflicto_tierras:   'Conflicto de tierras',
  conflicto_comunidad: 'Conflicto comunitario',
  violencia:           'Violencia',
  otro:                'Otro',
};

const TIPO_COLOR = {
  conflicto_familiar:  'bg-blue-100 text-blue-700 border-blue-200',
  conflicto_tierras:   'bg-tierra-100 text-tierra-700 border-tierra-200',
  conflicto_comunidad: 'bg-purple-100 text-purple-700 border-purple-200',
  violencia:           'bg-red-100 text-red-700 border-red-200',
  otro:                'bg-gray-100 text-gray-600 border-gray-200',
};

const DIAS   = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES  = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

// ── Helpers ───────────────────────────────────────────────────────────────────

function claveFecha(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function mismaFecha(a, b) {
  return a.getFullYear() === b.getFullYear() &&
         a.getMonth()    === b.getMonth()    &&
         a.getDate()     === b.getDate();
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function Calendario() {
  const navigate = useNavigate();
  const hoy      = new Date();

  const [eventos,     setEventos]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(false);
  const [mes,         setMes]         = useState(hoy.getMonth());
  const [año,         setAño]         = useState(hoy.getFullYear());
  const [diaSelec,    setDiaSelec]    = useState(null);

  useEffect(() => {
    api.get('/casos/calendario')
      .then(({ data }) => setEventos(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  // Mapear eventos por clave de fecha
  const eventosPorDia = {};
  for (const ev of eventos) {
    const fecha = new Date(ev.fecha);
    const clave = claveFecha(fecha);
    if (!eventosPorDia[clave]) eventosPorDia[clave] = [];
    eventosPorDia[clave].push(ev);
  }

  // Días del mes actual
  const primerDia    = new Date(año, mes, 1).getDay();
  const diasEnMes    = new Date(año, mes + 1, 0).getDate();
  const totalCeldas  = Math.ceil((primerDia + diasEnMes) / 7) * 7;

  const celdas = Array.from({ length: totalCeldas }, (_, i) => {
    const diaNum = i - primerDia + 1;
    if (diaNum < 1 || diaNum > diasEnMes) return null;
    return new Date(año, mes, diaNum);
  });

  const prev = () => { if (mes === 0) { setMes(11); setAño((y) => y - 1); } else setMes((m) => m - 1); setDiaSelec(null); };
  const next = () => { if (mes === 11) { setMes(0); setAño((y) => y + 1); } else setMes((m) => m + 1); setDiaSelec(null); };

  const eventosDelDia = diaSelec
    ? (eventosPorDia[claveFecha(diaSelec)] ?? [])
    : [];

  // Próximas audiencias (mes actual en adelante)
  const proximas = eventos
    .filter((ev) => new Date(ev.fecha) >= new Date(año, mes, 1))
    .slice(0, 8);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="w-8 h-8 border-4 border-tierra-200 border-t-tierra-700 rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <p className="text-red-500 text-sm">Error al cargar el calendario. Verifica la conexión con el servidor.</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6 relative">
      <Caracol className="absolute top-4 right-4 w-40 h-40 text-tierra-700 opacity-[0.05] pointer-events-none" />
      <Cruz    className="absolute bottom-8 right-6 w-28 h-28 text-tierra-700 opacity-[0.05] pointer-events-none" />

      {/* ── Encabezado ── */}
      <div>
        <h1 className="font-serif text-2xl font-bold text-gray-900">Calendario de audiencias</h1>
        <p className="font-mono text-[11px] text-gray-400 mt-1 uppercase tracking-wider">{eventos.length} audiencia{eventos.length !== 1 ? 's' : ''} registrada{eventos.length !== 1 ? 's' : ''} en total</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* ── Calendario mensual ── */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden zig-zag-border">

          {/* Navegación de mes */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <button onClick={prev}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition">
              ←
            </button>
            <h2 className="text-base font-semibold text-gray-800">
              {MESES[mes]} {año}
            </h2>
            <button onClick={next}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition">
              →
            </button>
          </div>

          {/* Cabecera días */}
          <div className="grid grid-cols-7 border-b border-gray-100">
            {DIAS.map((d) => (
              <div key={d} className="py-2 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {d}
              </div>
            ))}
          </div>

          {/* Grilla de días */}
          <div className="grid grid-cols-7">
            {celdas.map((fecha, idx) => {
              if (!fecha) {
                return <div key={`vacio-${idx}`} className="border-r border-b border-gray-50 min-h-[80px]" />;
              }
              const clave     = claveFecha(fecha);
              const evs       = eventosPorDia[clave] ?? [];
              const esHoy     = mismaFecha(fecha, hoy);
              const esSelec   = diaSelec && mismaFecha(fecha, diaSelec);
              const esDomSab  = fecha.getDay() === 0 || fecha.getDay() === 6;

              return (
                <div
                  key={clave}
                  onClick={() => setDiaSelec(evs.length > 0 || esHoy ? fecha : null)}
                  className={`border-r border-b border-gray-50 min-h-[80px] p-2 transition-colors ${
                    evs.length > 0 ? 'cursor-pointer' : ''
                  } ${esSelec ? 'bg-tierra-50' : evs.length > 0 ? 'hover:bg-gray-50' : ''} ${esDomSab ? 'bg-gray-50/60' : ''}`}
                >
                  <span className={`inline-flex w-7 h-7 items-center justify-center rounded-full text-sm font-medium mb-1 ${
                    esHoy
                      ? 'bg-tierra-700 text-white'
                      : esSelec
                      ? 'text-tierra-700 font-bold'
                      : 'text-gray-700'
                  }`}>
                    {fecha.getDate()}
                  </span>
                  <div className="space-y-0.5">
                    {evs.slice(0, 2).map((ev, i) => (
                      <div key={i}
                        className={`text-xs px-1.5 py-0.5 rounded border truncate ${TIPO_COLOR[ev.caso.tipo_desarmonia] ?? 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                        Caso #{ev.caso.numero_caso}
                      </div>
                    ))}
                    {evs.length > 2 && (
                      <div className="text-xs text-gray-400 pl-1">+{evs.length - 2} más</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detalle del día seleccionado */}
          {diaSelec && eventosDelDia.length > 0 && (
            <div className="border-t border-gray-100 px-6 py-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Audiencias del {diaSelec.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h3>
              <ul className="space-y-2">
                {eventosDelDia.map((ev, i) => (
                  <li key={i}
                    onClick={() => navigate(`/casos/${ev.caso._id}`)}
                    className="flex items-start gap-3 p-3 rounded-lg border border-gray-100 hover:bg-tierra-50 cursor-pointer transition-colors">
                    <span className={`mt-0.5 text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 border ${TIPO_COLOR[ev.caso.tipo_desarmonia] ?? 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                      Caso #{ev.caso.numero_caso}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800">{TIPO_LABELS[ev.caso.tipo_desarmonia] ?? ev.caso.tipo_desarmonia}</p>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{ev.descripcion}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* ── Panel lateral: próximas audiencias ── */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 zig-zag-border overflow-hidden">
          <h3 className="font-mono text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Próximas audiencias
          </h3>
          {proximas.length === 0 ? (
            <p className="text-gray-400 text-sm">No hay audiencias registradas a partir de este mes.</p>
          ) : (
            <ul className="space-y-3">
              {proximas.map((ev, i) => {
                const fecha = new Date(ev.fecha);
                return (
                  <li key={i}
                    onClick={() => navigate(`/casos/${ev.caso._id}`)}
                    className="flex gap-3 cursor-pointer group">
                    {/* Mini-calendario */}
                    <div className="flex-shrink-0 w-11 text-center">
                      <div className="bg-tierra-700 text-white text-xs font-bold rounded-t px-1 py-0.5">
                        {MESES[fecha.getMonth()].slice(0, 3).toUpperCase()}
                      </div>
                      <div className="border border-tierra-200 border-t-0 rounded-b text-gray-800 font-bold text-base leading-none py-1">
                        {fecha.getDate()}
                      </div>
                    </div>
                    {/* Info */}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 group-hover:text-tierra-700 transition-colors">
                        Caso #{ev.caso.numero_caso}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{ev.descripcion}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Leyenda de colores */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Leyenda</p>
            <ul className="space-y-1.5">
              {Object.entries(TIPO_LABELS).map(([key, label]) => (
                <li key={key} className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-sm border ${TIPO_COLOR[key]}`} />
                  <span className="text-xs text-gray-500">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
