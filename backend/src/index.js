require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const clientesRoutes = require('./routes/clientes');
const tratamientosRoutes = require('./routes/tratamientos');
const turnosRoutes = require('./routes/turnos');
const sesionesRoutes = require('./routes/sesiones');
const cajaRoutes = require('./routes/caja');
const { requireAuth } = require('./middleware/auth');

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Login es público, el resto requiere sesión iniciada
app.use('/api/auth', authRoutes);
app.use('/api/clientes', requireAuth, clientesRoutes);
app.use('/api/tratamientos', requireAuth, tratamientosRoutes);
app.use('/api/turnos', requireAuth, turnosRoutes);
app.use('/api/sesiones', requireAuth, sesionesRoutes);
app.use('/api/caja', requireAuth, cajaRoutes);

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API corriendo en el puerto ${PORT}`));
