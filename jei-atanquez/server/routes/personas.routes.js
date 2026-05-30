const router = require('express').Router();
const { listar, crear } = require('../controllers/personas.controller');
const { verificarToken } = require('../middleware/auth.middleware');

router.use(verificarToken);

router.get('/',  listar);
router.post('/', crear);

module.exports = router;
