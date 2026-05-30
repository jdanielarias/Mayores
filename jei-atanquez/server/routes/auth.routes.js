const router = require('express').Router();
const { login, me } = require('../controllers/auth.controller');
const { verificarToken } = require('../middleware/auth.middleware');

router.post('/login', login);
router.get('/me', verificarToken, me);

module.exports = router;
