const router = require('express').Router();
const { obtener } = require('../controllers/estadisticas.controller');
const { verificarToken } = require('../middleware/auth.middleware');

router.use(verificarToken);

router.get('/', obtener);

module.exports = router;
