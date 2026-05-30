const verificarRol = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'No autenticado.' });
  }
  if (!roles.includes(req.user.rol)) {
    return res.status(403).json({ message: 'No tienes permisos para realizar esta acción.' });
  }
  next();
};

// Puede registrar y editar, pero no cambiar estados ni gestionar usuarios
const puedeEditar   = verificarRol('admin', 'mayor', 'secretario');
// Solo administradores y mayores cambian el estado de un caso
const soloCambiaEstado = verificarRol('admin', 'mayor');
// Solo admin gestiona usuarios
const soloAdmin     = verificarRol('admin');

module.exports = { verificarRol, puedeEditar, soloCambiaEstado, soloAdmin };
