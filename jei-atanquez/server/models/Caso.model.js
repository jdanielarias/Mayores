const mongoose = require('mongoose');

const audienciaSchema = new mongoose.Schema(
  {
    fecha:       { type: Date, required: true },
    descripcion: { type: String, required: true },
    acuerdos:    { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const seguimientoSchema = new mongoose.Schema(
  {
    fecha:           { type: Date, required: true, default: Date.now },
    descripcion:     { type: String, required: true, trim: true },
    cumplido:        { type: Boolean, default: false },
    registrado_por:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const archivoSchema = new mongoose.Schema(
  {
    nombre_original: { type: String, required: true },
    nombre_archivo:  { type: String, required: true },
    tipo:            { type: String },
    tamaño:          { type: Number },
    subido_por:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const casoSchema = new mongoose.Schema(
  {
    numero_caso: { type: Number, unique: true },
    fecha_apertura: { type: Date, default: Date.now },
    tipo_desarmonia: {
      type: String,
      required: true,
      enum: [
        'conflicto_familiar',
        'conflicto_tierras',
        'conflicto_comunidad',
        'violencia',
        'otro',
      ],
    },
    descripcion: { type: String, required: true, trim: true },
    estado: {
      type: String,
      enum: ['abierto', 'en_proceso', 'resuelto', 'archivado'],
      default: 'abierto',
    },
    fecha_resolucion:    { type: Date },
    resolucion_aplicada: { type: String, trim: true },
    mayor_responsable:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    involucrados:        [{ type: mongoose.Schema.Types.ObjectId, ref: 'Persona' }],
    audiencias:          [audienciaSchema],
    seguimientos:        [seguimientoSchema],
    archivos:            [archivoSchema],
  },
  { timestamps: true }
);

// Autoincremento de numero_caso antes de guardar
casoSchema.pre('save', async function (next) {
  if (this.isNew) {
    const ultimo = await this.constructor.findOne({}, {}, { sort: { numero_caso: -1 } });
    this.numero_caso = ultimo ? ultimo.numero_caso + 1 : 1;
  }
  next();
});

casoSchema.index({ estado: 1, fecha_apertura: -1 });
casoSchema.index({ tipo_desarmonia: 1 });

module.exports = mongoose.model('Caso', casoSchema);
