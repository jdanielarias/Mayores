const mongoose = require('mongoose');

const personaSchema = new mongoose.Schema(
  {
    nombre:        { type: String, required: true, trim: true },
    apellido:      { type: String, required: true, trim: true },
    cedula:        { type: String, unique: true, sparse: true, trim: true },
    comunidad:     { type: String, default: 'Atánquez', trim: true },
    telefono:      { type: String, trim: true },
    observaciones: { type: String, trim: true },
  },
  { timestamps: true }
);

// Índice de texto para búsqueda por nombre
personaSchema.index({ nombre: 'text', apellido: 'text' });

module.exports = mongoose.model('Persona', personaSchema);
