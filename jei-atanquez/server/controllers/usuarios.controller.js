const User = require('../models/User.model');

const listar = async (req, res) => {
  try {
    const usuarios = await User.find().sort({ createdAt: -1 });
    res.json(usuarios);
  } catch {
    res.status(500).json({ message: 'Error al obtener los usuarios.' });
  }
};

// Accesible para cualquier usuario autenticado: retorna solo mayores y admins
const listarMayores = async (req, res) => {
  try {
    const usuarios = await User.find({ rol: { $in: ['mayor', 'admin'] } }).sort({ nombre: 1 });
    res.json(usuarios);
  } catch {
    res.status(500).json({ message: 'Error al obtener los mayores.' });
  }
};

const crear = async (req, res) => {
  try {
    const usuario = await new User(req.body).save();
    res.status(201).json(usuario);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Ya existe un usuario con ese correo electrónico.' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Error al crear el usuario.' });
  }
};

const actualizar = async (req, res) => {
  try {
    const { nombre, email, rol, password } = req.body;
    const usuario = await User.findById(req.params.id);
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });

    if (nombre)  usuario.nombre = nombre;
    if (email)   usuario.email  = email;
    if (rol)     usuario.rol    = rol;
    if (password && password.trim().length >= 6) usuario.password = password;

    await usuario.save();
    res.json(usuario);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Ya existe un usuario con ese correo electrónico.' });
    }
    res.status(500).json({ message: 'Error al actualizar el usuario.' });
  }
};

const eliminar = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'No puedes eliminar tu propia cuenta.' });
    }
    const usuario = await User.findByIdAndDelete(req.params.id);
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json({ message: 'Usuario eliminado.' });
  } catch {
    res.status(500).json({ message: 'Error al eliminar el usuario.' });
  }
};

module.exports = { listar, listarMayores, crear, actualizar, eliminar };
