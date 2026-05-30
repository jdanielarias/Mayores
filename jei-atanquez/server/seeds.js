require('dotenv').config();
const mongoose = require('mongoose');
const User    = require('./models/User.model');
const Persona = require('./models/Persona.model');
const Caso    = require('./models/Caso.model');

// ── Datos de prueba ──────────────────────────────────────────────────────────

const usuarios = [
  {
    nombre:   'Administrador Sistema',
    email:    'admin@jei.com',
    password: 'admin123',
    rol:      'admin',
  },
  {
    nombre:   'Secretaria Consejo',
    email:    'secretaria@jei.com',
    password: 'secretaria123',
    rol:      'secretario',
  },
  {
    nombre:   'Gilberto Izquierdo Maestre',
    email:    'gilberto.izquierdo@jei.com',
    password: 'mayor123',
    rol:      'mayor',
  },
];

const personas = [
  {
    nombre:        'Armando',
    apellido:      'Arias Montero',
    cedula:        '10723456',
    comunidad:     'Atánquez',
    telefono:      '3114567890',
    observaciones: 'Agricultor. Reside en el sector La Loma.',
  },
  {
    nombre:        'Lucinda',
    apellido:      'Maestre Izquierdo',
    cedula:        '49823100',
    comunidad:     'Atánquez',
    telefono:      '3005678901',
    observaciones: 'Tejedora. Referente en la vereda El Raizal.',
  },
  {
    nombre:        'Evaristo',
    apellido:      'Molina Arias',
    cedula:        '10798321',
    comunidad:     'Atánquez',
    telefono:      '3167894532',
    observaciones: 'Jornalero. Involucrado en disputa de linderos.',
  },
  {
    nombre:        'Carmen Rosa',
    apellido:      'Arias Villazón',
    cedula:        '57812345',
    comunidad:     'Los Haticos',
    telefono:      '3209871234',
    observaciones: 'Comerciante. Familiar de segundo grado de Armando Arias.',
  },
];

// ── Lógica de siembra ────────────────────────────────────────────────────────

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB Atlas\n');

    // Limpiar colecciones
    await Promise.all([
      User.deleteMany({}),
      Persona.deleteMany({}),
      Caso.deleteMany({}),
    ]);
    console.log('Colecciones limpiadas.');

    // Insertar usuarios (el hook pre-save hashea las contraseñas)
    const usersCreados = await Promise.all(
      usuarios.map((u) => new User(u).save())
    );
    const [, , mayor1] = usersCreados;
    console.log(`Usuarios creados: ${usersCreados.length}`);

    // Insertar personas
    const personasCreadas = await Persona.insertMany(personas);
    const [armando, lucinda, evaristo, carmen] = personasCreadas;
    console.log(`Personas creadas: ${personasCreadas.length}`);

    // Insertar casos (pre-save asignará numero_caso 1-5)
    const casosData = [
      {
        fecha_apertura:  new Date('2025-03-10'),
        tipo_desarmonia: 'conflicto_tierras',
        descripcion:
          'Disputa de linderos entre Armando Arias Montero y Evaristo Molina Arias por el trazado del cerco en la parcela conocida como "El Salitre". Vecinos reportaron altercado verbal el 8 de marzo.',
        estado:            'en_proceso',
        mayor_responsable: mayor1._id,
        involucrados:      [armando._id, evaristo._id],
        audiencias: [
          {
            fecha:       new Date('2025-03-15'),
            descripcion: 'Primera audiencia de escucha. Ambas partes expusieron sus argumentos. Se solicitó inspección ocular del terreno.',
            acuerdos:    'Las partes acordaron no interferir con la producción del otro hasta la próxima audiencia.',
          },
          {
            fecha:       new Date('2025-04-02'),
            descripcion: 'Inspección ocular realizada por el Consejo. Se midió el terreno con la participación de los involucrados.',
            acuerdos:    'Se fijó un segundo punto de referencia aceptado por ambas partes. Pendiente formalización.',
          },
        ],
      },
      {
        fecha_apertura:  new Date('2025-04-20'),
        tipo_desarmonia: 'conflicto_familiar',
        descripcion:
          'Conflicto entre Carmen Rosa Arias Villazón y su hermano por el uso de la vivienda familiar heredada. La situación ha generado tensión en el núcleo familiar y afecta a tres menores de edad.',
        estado:            'abierto',
        mayor_responsable: mayor1._id,
        involucrados:      [carmen._id],
        audiencias: [],
      },
      {
        fecha_apertura:  new Date('2025-01-08'),
        tipo_desarmonia: 'conflicto_comunidad',
        descripcion:
          'Grupo de comuneros se opone al trazado de una trocha vehicular que atraviesa zona de reserva ancestral. El proyecto fue autorizado sin consulta previa a las autoridades tradicionales.',
        estado:          'resuelto',
        fecha_resolucion: new Date('2025-02-28'),
        resolucion_aplicada:
          'El Consejo emitió concepto vinculante ordenando la suspensión de la obra. Se acordó mesa de diálogo con la alcaldía municipal para rediseñar el trazado respetando la zona sagrada.',
        mayor_responsable: mayor1._id,
        involucrados:      [armando._id, lucinda._id],
        audiencias: [
          {
            fecha:       new Date('2025-01-15'),
            descripcion: 'Reunión ampliada con comuneros afectados. Se recogieron testimonios sobre el valor cultural del área.',
            acuerdos:    'Se nombró una comisión de cinco comuneros para acompañar el proceso.',
          },
          {
            fecha:       new Date('2025-02-10'),
            descripcion: 'Reunión con representante de la alcaldía. El Consejo presentó el concepto vinculante.',
            acuerdos:    'La alcaldía aceptó suspender la obra y convocar mesa de diálogo intercultural.',
          },
        ],
      },
      {
        fecha_apertura:  new Date('2025-05-05'),
        tipo_desarmonia: 'violencia',
        descripcion:
          'Denuncia de Lucinda Maestre Izquierdo por agresión verbal y amenazas por parte de un vecino no identificado, ocurridas en el camino entre Atánquez y el sector El Raizal el día 3 de mayo.',
        estado:            'en_proceso',
        mayor_responsable: mayor1._id,
        involucrados:      [lucinda._id],
        audiencias: [
          {
            fecha:       new Date('2025-05-08'),
            descripcion: 'Recepción del relato de la afectada. Se tomó declaración y se notificó a la comunidad sobre el caso.',
            acuerdos:    'Se designó una guardia comunitaria para acompañar a Lucinda en sus desplazamientos.',
          },
        ],
      },
      {
        fecha_apertura:  new Date('2024-11-12'),
        tipo_desarmonia: 'otro',
        descripcion:
          'Solicitud de mediación por uso inadecuado del agua de la acequia comunal durante la temporada seca. Tres familias en conflicto por el turno de riego.',
        estado:          'archivado',
        fecha_resolucion: new Date('2024-12-20'),
        resolucion_aplicada:
          'Se estableció un calendario de riego equitativo por turnos semanales. El acuerdo fue firmado por los representantes de las tres familias y avalado por el Consejo.',
        mayor_responsable: mayor1._id,
        involucrados:      [armando._id, evaristo._id, carmen._id],
        audiencias: [
          {
            fecha:       new Date('2024-11-20'),
            descripcion: 'Primera audiencia. Se presentaron las tres familias. Se expuso la situación de escasez hídrica.',
            acuerdos:    'Las familias aceptaron participar en una segunda reunión con propuesta de calendario.',
          },
          {
            fecha:       new Date('2024-12-05'),
            descripcion: 'Se presentó y discutió el borrador del calendario de riego elaborado por el Consejo.',
            acuerdos:    'Se aprobó el calendario con ajuste en los días de la familia Molina.',
          },
          {
            fecha:       new Date('2024-12-20'),
            descripcion: 'Firma del acuerdo comunitario de uso del agua. Acto realizado en la Casa del Consejo.',
            acuerdos:    'Acuerdo firmado. Caso cerrado. Se revisará el cumplimiento en seis meses.',
          },
        ],
      },
    ];

    // Guardar uno a uno para que el hook pre-save numere correctamente
    const casosCreados = [];
    for (const data of casosData) {
      const caso = await new Caso(data).save();
      casosCreados.push(caso);
    }
    console.log(`Casos creados: ${casosCreados.length}`);

    console.log('\n✓ Seed completado exitosamente.');
    console.log('  admin@jei.com                  / admin123');
    console.log('  secretaria@jei.com             / secretaria123');
    console.log('  gilberto.izquierdo@jei.com    / mayor123');
  } catch (err) {
    console.error('Error en seed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Desconectado de MongoDB.');
  }
}

seed();
