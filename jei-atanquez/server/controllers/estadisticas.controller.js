const Caso = require('../models/Caso.model');

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const obtener = async (req, res) => {
  try {
    const hace12Meses = new Date();
    hace12Meses.setMonth(hace12Meses.getMonth() - 11);
    hace12Meses.setDate(1);
    hace12Meses.setHours(0, 0, 0, 0);

    const [totalCasos, porEstado, porTipo, porMesRaw] = await Promise.all([
      Caso.countDocuments(),

      Caso.aggregate([
        { $group: { _id: '$estado', total: { $sum: 1 } } },
      ]),

      Caso.aggregate([
        { $group: { _id: '$tipo_desarmonia', total: { $sum: 1 } } },
      ]),

      Caso.aggregate([
        { $match: { fecha_apertura: { $gte: hace12Meses } } },
        {
          $group: {
            _id: {
              year:  { $year: '$fecha_apertura' },
              month: { $month: '$fecha_apertura' },
            },
            total: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    // casosPorEstado: objeto con claves fijas
    const casosPorEstado = { abierto: 0, en_proceso: 0, resuelto: 0, archivado: 0 };
    porEstado.forEach(({ _id, total }) => { casosPorEstado[_id] = total; });

    // casosPorTipo: objeto dinámico
    const casosPorTipo = {};
    porTipo.forEach(({ _id, total }) => { casosPorTipo[_id] = total; });

    // casosPorMes: serie completa de 12 meses, rellena con 0 si no hay datos
    const rawMap = {};
    porMesRaw.forEach(({ _id, total }) => {
      rawMap[`${_id.year}-${String(_id.month).padStart(2, '0')}`] = total;
    });

    const ahora = new Date();
    const casosPorMes = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(ahora.getFullYear(), ahora.getMonth() - 11 + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return {
        label:    `${MESES[d.getMonth()]} ${d.getFullYear()}`,
        cantidad: rawMap[key] ?? 0,
      };
    });

    res.json({ totalCasos, casosPorEstado, casosPorTipo, casosPorMes });
  } catch {
    res.status(500).json({ message: 'Error al obtener las estadísticas.' });
  }
};

module.exports = { obtener };
