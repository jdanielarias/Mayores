require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3001;

connectDB();

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:4173'],
  credentials: true,
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', sistema: 'JEI Kankuamo Atánquez' });
});

app.use('/api/auth',         require('./routes/auth.routes'));
app.use('/api/casos',        require('./routes/casos.routes'));
app.use('/api/personas',     require('./routes/personas.routes'));
app.use('/api/usuarios',     require('./routes/usuarios.routes'));
app.use('/api/estadisticas', require('./routes/estadisticas.routes'));

app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada.' });
});

app.listen(PORT, () => {
  console.log(`Servidor JEI corriendo en http://localhost:${PORT}`);
});
