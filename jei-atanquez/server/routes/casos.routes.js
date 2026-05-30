const router  = require('express').Router();
const {
  listar, detalle, crear, actualizar, actualizarEstado,
  agregarAudiencia,
  agregarSeguimiento, actualizarSeguimiento,
  subirArchivo, eliminarArchivo,
  calendario,
} = require('../controllers/casos.controller');
const { verificarToken }                        = require('../middleware/auth.middleware');
const { puedeEditar, soloCambiaEstado }         = require('../middleware/role.middleware');
const upload                                    = require('../middleware/upload.middleware');

router.use(verificarToken);

router.get('/calendario',              calendario);
router.get('/',                        listar);
router.get('/:id',                     detalle);
router.post('/',                       puedeEditar, crear);
router.put('/:id',                     puedeEditar, actualizar);
router.patch('/:id/estado',            soloCambiaEstado, actualizarEstado);
router.post('/:id/audiencias',         puedeEditar, agregarAudiencia);
router.post('/:id/seguimientos',       puedeEditar, agregarSeguimiento);
router.patch('/:id/seguimientos/:segId', puedeEditar, actualizarSeguimiento);
router.post('/:id/archivos',           puedeEditar, upload.single('archivo'), subirArchivo);
router.delete('/:id/archivos/:archivoId', soloCambiaEstado, eliminarArchivo);

module.exports = router;
