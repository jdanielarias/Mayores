const Persona = require('../models/Persona.model');

const listar = async (req, res) => {
  try {
    const { search } = req.query;
    const filtro = search
      ? {
          $or: [
            { nombre:   { $regex: search, $options: 'i' } },
            { apellido: { $regex: search, $options: 'i' } },
            { cedula:   { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const personas = await Persona.find(filtro).sort({ apellido: 1, nombre: 1 });
    res.json(personas);
  } catch {
    res.status(500).json({ message: 'Error al obtener las personas.' });
  }
};

const crear = async (req, res) => {
  try {
    const persona = await Persona.create(req.body);
    res.status(201).json(persona);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Ya existe una persona registrada con esa cédula.' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Error al crear la persona.' });
  }
};

module.exports = { listar, crear };
