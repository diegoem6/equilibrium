const express = require('express');
const pool = require('../db/pool');
const router = express.Router();

// GET /api/turnos?desde=YYYY-MM-DD&hasta=YYYY-MM-DD — agenda por rango de fechas
router.get('/', async (req, res) => {
  const { desde, hasta } = req.query;
  try {
    const fechaDesde = desde || new Date().toISOString().slice(0, 10);
    const fechaHasta = hasta || fechaDesde;

    const result = await pool.query(
      `SELECT tu.*, c.nombre AS cliente_nombre, c.apellido AS cliente_apellido, c.telefono AS cliente_telefono,
              t.nombre AS tratamiento_nombre, t.precio AS tratamiento_precio, t.duracion_minutos
       FROM turnos tu
       JOIN clientes c ON c.id = tu.cliente_id
       LEFT JOIN tratamientos t ON t.id = tu.tratamiento_id
       WHERE tu.fecha BETWEEN $1 AND $2
       ORDER BY tu.fecha, tu.hora_inicio`,
      [fechaDesde, fechaHasta]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener la agenda.' });
  }
});

// POST /api/turnos — crear turno/reserva
router.post('/', async (req, res) => {
  const { cliente_id, tratamiento_id, fecha, hora_inicio, hora_fin, notas } = req.body;
  if (!cliente_id || !fecha || !hora_inicio) {
    return res.status(400).json({ error: 'Cliente, fecha y hora de inicio son obligatorios.' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO turnos (cliente_id, tratamiento_id, fecha, hora_inicio, hora_fin, notas)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [cliente_id, tratamiento_id || null, fecha, hora_inicio, hora_fin || null, notas || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear el turno.' });
  }
});

// PUT /api/turnos/:id — editar turno (incluye cambiar estado)
router.put('/:id', async (req, res) => {
  const { cliente_id, tratamiento_id, fecha, hora_inicio, hora_fin, estado, notas } = req.body;
  try {
    const result = await pool.query(
      `UPDATE turnos SET cliente_id=COALESCE($1,cliente_id), tratamiento_id=$2, fecha=COALESCE($3,fecha),
       hora_inicio=COALESCE($4,hora_inicio), hora_fin=$5, estado=COALESCE($6,estado), notas=$7
       WHERE id=$8 RETURNING *`,
      [cliente_id || null, tratamiento_id || null, fecha || null, hora_inicio || null, hora_fin || null, estado || null, notas || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Turno no encontrado.' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar el turno.' });
  }
});

// DELETE /api/turnos/:id — cancelar/eliminar turno
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM turnos WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar el turno.' });
  }
});

module.exports = router;
