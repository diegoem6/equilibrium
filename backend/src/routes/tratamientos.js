const express = require('express');
const pool = require('../db/pool');
const router = express.Router();

// GET /api/tratamientos — lista (por defecto solo activos)
router.get('/', async (req, res) => {
  const { todos } = req.query;
  try {
    const result = todos
      ? await pool.query('SELECT * FROM tratamientos ORDER BY nombre')
      : await pool.query('SELECT * FROM tratamientos WHERE activo = true ORDER BY nombre');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener los tratamientos.' });
  }
});

// POST /api/tratamientos
router.post('/', async (req, res) => {
  const { nombre, descripcion, precio, duracion_minutos } = req.body;
  if (!nombre || precio === undefined) {
    return res.status(400).json({ error: 'El nombre y el precio son obligatorios.' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO tratamientos (nombre, descripcion, precio, duracion_minutos)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [nombre, descripcion || null, precio, duracion_minutos || 60]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear el tratamiento.' });
  }
});

// PUT /api/tratamientos/:id
router.put('/:id', async (req, res) => {
  const { nombre, descripcion, precio, duracion_minutos, activo } = req.body;
  try {
    const result = await pool.query(
      `UPDATE tratamientos SET nombre=$1, descripcion=$2, precio=$3, duracion_minutos=$4,
       activo=COALESCE($5, activo) WHERE id=$6 RETURNING *`,
      [nombre, descripcion || null, precio, duracion_minutos || 60, typeof activo === 'boolean' ? activo : null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Tratamiento no encontrado.' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar el tratamiento.' });
  }
});

// DELETE /api/tratamientos/:id — baja lógica
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('UPDATE tratamientos SET activo = false WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar el tratamiento.' });
  }
});

module.exports = router;
