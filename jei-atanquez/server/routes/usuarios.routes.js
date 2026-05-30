const router = require('express').Router();
const { listar, listarMayores, crear, actualizar, eliminar } = require('../controllers/usuarios.controller');
const { verificarToken } = require('../middleware/auth.middleware');
const { verificarRol }   = require('../middleware/role.middleware');

router.use(verificarToken);

// Accesible a cualquier rol autenticado
router.get('/mayores', listarMayores);

// Solo admin
router.use(verificarRol('admin'));
router.get('/',        listar);
router.post('/',       crear);
router.put('/:id',    actualizar);
router.delete('/:id', eliminar);

module.exports = router;
