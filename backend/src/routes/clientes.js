const express = require('express');
const pool = require('../db/pool');
const router = express.Router();

// GET /api/clientes?buscar=texto — lista clientes, con búsqueda opcional
router.get('/', async (req, res) => {
  const { buscar } = req.query;
  try {
    let result;
    if (buscar) {
      result = await pool.query(
        `SELECT * FROM clientes
         WHERE activo = true AND (nombre ILIKE $1 OR apellido ILIKE $1 OR telefono ILIKE $1 OR email ILIKE $1)
         ORDER BY nombre, apellido`,
        [`%${buscar}%`]
      );
    } else {
      result = await pool.query(`SELECT * FROM clientes WHERE activo = true ORDER BY nombre, apellido`);
    }
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener los clientes.' });
  }
});

// GET /api/clientes/:id — detalle de un cliente
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clientes WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado.' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener el cliente.' });
  }
});

// POST /api/clientes — crear cliente
router.post('/', async (req, res) => {
  const { nombre, apellido, telefono, email, fecha_nacimiento, direccion, notas } = req.body;
  if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio.' });

  try {
    const result = await pool.query(
      `INSERT INTO clientes (nombre, apellido, telefono, email, fecha_nacimiento, direccion, notas)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [nombre, apellido || null, telefono || null, email || null, fecha_nacimiento || null, direccion || null, notas || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear el cliente.' });
  }
});

// PUT /api/clientes/:id — editar cliente
router.put('/:id', async (req, res) => {
  const { nombre, apellido, telefono, email, fecha_nacimiento, direccion, notas } = req.body;
  try {
    const result = await pool.query(
      `UPDATE clientes SET nombre=$1, apellido=$2, telefono=$3, email=$4, fecha_nacimiento=$5,
       direccion=$6, notas=$7, updated_at=now() WHERE id=$8 RETURNING *`,
      [nombre, apellido || null, telefono || null, email || null, fecha_nacimiento || null, direccion || null, notas || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado.' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar el cliente.' });
  }
});

// DELETE /api/clientes/:id — baja lógica (no se borra, se marca inactivo)
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('UPDATE clientes SET activo = false WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar el cliente.' });
  }
});

// ---- Patologías del cliente ----

// GET /api/clientes/:id/patologias
router.get('/:id/patologias', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM patologias WHERE cliente_id = $1 ORDER BY fecha DESC, id DESC',
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener las patologías.' });
  }
});

// POST /api/clientes/:id/patologias
router.post('/:id/patologias', async (req, res) => {
  const { descripcion, fecha } = req.body;
  if (!descripcion) return res.status(400).json({ error: 'La descripción es obligatoria.' });
  try {
    const result = await pool.query(
      'INSERT INTO patologias (cliente_id, descripcion, fecha) VALUES ($1,$2,COALESCE($3, CURRENT_DATE)) RETURNING *',
      [req.params.id, descripcion, fecha || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear la patología.' });
  }
});

// PUT /api/patologias/:patologiaId — se maneja aparte, ver abajo con router propio si hace falta
router.put('/patologias/:patologiaId', async (req, res) => {
  const { descripcion, activa } = req.body;
  try {
    const result = await pool.query(
      'UPDATE patologias SET descripcion = COALESCE($1, descripcion), activa = COALESCE($2, activa) WHERE id = $3 RETURNING *',
      [descripcion || null, typeof activa === 'boolean' ? activa : null, req.params.patologiaId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Patología no encontrada.' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar la patología.' });
  }
});

// DELETE patología
router.delete('/patologias/:patologiaId', async (req, res) => {
  try {
    await pool.query('DELETE FROM patologias WHERE id = $1', [req.params.patologiaId]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar la patología.' });
  }
});

// GET /api/clientes/:id/historial — historial de tratamientos realizados a un cliente
router.get('/:id/historial', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.*, t.nombre AS tratamiento_nombre
       FROM sesiones s JOIN tratamientos t ON t.id = s.tratamiento_id
       WHERE s.cliente_id = $1
       ORDER BY s.fecha DESC, s.id DESC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener el historial.' });
  }
});

module.exports = router;
