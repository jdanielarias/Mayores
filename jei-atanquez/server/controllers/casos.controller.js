const path = require('path');
const fs   = require('fs');
const Caso = require('../models/Caso.model');

const POPULATE_MAYOR       = { path: 'mayor_responsable', select: 'nombre email rol' };
const POPULATE_INVOLUCRADOS = { path: 'involucrados', select: 'nombre apellido cedula comunidad telefono' };
const POPULATE_SEGUIMIENTOS = { path: 'seguimientos.registrado_por', select: 'nombre rol' };
const POPULATE_ARCHIVOS     = { path: 'archivos.subido_por', select: 'nombre rol' };

const listar = async (req, res) => {
  try {
    const { estado, tipo, fechaDesde, fechaHasta } = req.query;
    const filtro = {};

    if (estado) filtro.estado = estado;
    if (tipo)   filtro.tipo_desarmonia = tipo;
    if (fechaDesde || fechaHasta) {
      filtro.fecha_apertura = {};
      if (fechaDesde) filtro.fecha_apertura.$gte = new Date(fechaDesde);
      if (fechaHasta) filtro.fecha_apertura.$lte = new Date(fechaHasta);
    }

    const casos = await Caso.find(filtro)
      .populate(POPULATE_MAYOR)
      .populate(POPULATE_INVOLUCRADOS)
      .sort({ fecha_apertura: -1 });

    res.json(casos);
  } catch {
    res.status(500).json({ message: 'Error al obtener los casos.' });
  }
};

const detalle = async (req, res) => {
  try {
    const caso = await Caso.findById(req.params.id)
      .populate(POPULATE_MAYOR)
      .populate(POPULATE_INVOLUCRADOS)
      .populate(POPULATE_SEGUIMIENTOS)
      .populate(POPULATE_ARCHIVOS);

    if (!caso) return res.status(404).json({ message: 'Caso no encontrado.' });
    res.json(caso);
  } catch {
    res.status(500).json({ message: 'Error al obtener el caso.' });
  }
};

const crear = async (req, res) => {
  try {
    const caso = await new Caso(req.body).save();
    await caso.populate([POPULATE_MAYOR, POPULATE_INVOLUCRADOS]);
    res.status(201).json(caso);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Error al crear el caso.' });
  }
};

const actualizar = async (req, res) => {
  try {
    delete req.body.numero_caso;

    const caso = await Caso.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate(POPULATE_MAYOR)
      .populate(POPULATE_INVOLUCRADOS);

    if (!caso) return res.status(404).json({ message: 'Caso no encontrado.' });
    res.json(caso);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Error al actualizar el caso.' });
  }
};

const actualizarEstado = async (req, res) => {
  try {
    const { estado, resolucion_aplicada } = req.body;
    if (!estado) {
      return res.status(400).json({ message: 'El campo estado es requerido.' });
    }

    const update = { estado };
    if (estado === 'resuelto' || estado === 'archivado') {
      update.fecha_resolucion = req.body.fecha_resolucion || new Date();
      if (resolucion_aplicada) update.resolucion_aplicada = resolucion_aplicada;
    }

    const caso = await Caso.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!caso) return res.status(404).json({ message: 'Caso no encontrado.' });
    res.json(caso);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Error al actualizar el estado del caso.' });
  }
};

const agregarAudiencia = async (req, res) => {
  try {
    const caso = await Caso.findById(req.params.id);
    if (!caso) return res.status(404).json({ message: 'Caso no encontrado.' });

    caso.audiencias.push(req.body);
    await caso.save();

    const nueva = caso.audiencias[caso.audiencias.length - 1];
    res.status(201).json(nueva);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Error al agregar la audiencia.' });
  }
};

// ── Seguimientos ──────────────────────────────────────────────────────────────

const agregarSeguimiento = async (req, res) => {
  try {
    const caso = await Caso.findById(req.params.id);
    if (!caso) return res.status(404).json({ message: 'Caso no encontrado.' });

    caso.seguimientos.push({ ...req.body, registrado_por: req.user._id });
    await caso.save();
    await caso.populate(POPULATE_SEGUIMIENTOS);

    const nuevo = caso.seguimientos[caso.seguimientos.length - 1];
    res.status(201).json(nuevo);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Error al agregar el seguimiento.' });
  }
};

const actualizarSeguimiento = async (req, res) => {
  try {
    const caso = await Caso.findById(req.params.id);
    if (!caso) return res.status(404).json({ message: 'Caso no encontrado.' });

    const seg = caso.seguimientos.id(req.params.segId);
    if (!seg) return res.status(404).json({ message: 'Seguimiento no encontrado.' });

    if (req.body.cumplido !== undefined) seg.cumplido = req.body.cumplido;
    if (req.body.descripcion)            seg.descripcion = req.body.descripcion;

    await caso.save();
    res.json(seg);
  } catch {
    res.status(500).json({ message: 'Error al actualizar el seguimiento.' });
  }
};

// ── Archivos ──────────────────────────────────────────────────────────────────

const subirArchivo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No se recibió ningún archivo.' });

    const caso = await Caso.findById(req.params.id);
    if (!caso) return res.status(404).json({ message: 'Caso no encontrado.' });

    caso.archivos.push({
      nombre_original: req.file.originalname,
      nombre_archivo:  req.file.filename,
      tipo:            req.file.mimetype,
      tamaño:          req.file.size,
      subido_por:      req.user._id,
    });
    await caso.save();
    await caso.populate(POPULATE_ARCHIVOS);

    const nuevo = caso.archivos[caso.archivos.length - 1];
    res.status(201).json(nuevo);
  } catch {
    res.status(500).json({ message: 'Error al subir el archivo.' });
  }
};

const eliminarArchivo = async (req, res) => {
  try {
    const caso = await Caso.findById(req.params.id);
    if (!caso) return res.status(404).json({ message: 'Caso no encontrado.' });

    const archivo = caso.archivos.id(req.params.archivoId);
    if (!archivo) return res.status(404).json({ message: 'Archivo no encontrado.' });

    const rutaFisica = path.join(__dirname, '..', 'uploads', archivo.nombre_archivo);
    fs.unlink(rutaFisica, () => {});

    archivo.deleteOne();
    await caso.save();

    res.json({ message: 'Archivo eliminado.' });
  } catch {
    res.status(500).json({ message: 'Error al eliminar el archivo.' });
  }
};

// ── Calendario ────────────────────────────────────────────────────────────────

const calendario = async (req, res) => {
  try {
    const casos = await Caso.find({ 'audiencias.0': { $exists: true } })
      .select('numero_caso tipo_desarmonia audiencias')
      .lean();

    const eventos = [];
    for (const caso of casos) {
      for (const a of caso.audiencias) {
        eventos.push({
          _id:          a._id,
          fecha:        a.fecha,
          descripcion:  a.descripcion,
          acuerdos:     a.acuerdos,
          caso: {
            _id:             caso._id,
            numero_caso:     caso.numero_caso,
            tipo_desarmonia: caso.tipo_desarmonia,
          },
        });
      }
    }

    eventos.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    res.json(eventos);
  } catch {
    res.status(500).json({ message: 'Error al obtener el calendario.' });
  }
};

module.exports = {
  listar, detalle, crear, actualizar, actualizarEstado,
  agregarAudiencia,
  agregarSeguimiento, actualizarSeguimiento,
  subirArchivo, eliminarArchivo,
  calendario,
};
