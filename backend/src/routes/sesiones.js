const express = require('express');
const pool = require('../db/pool');
const router = express.Router();

// POST /api/sesiones — registrar un tratamiento/masaje realizado (cobro)
router.post('/', async (req, res) => {
  const { cliente_id, tratamiento_id, turno_id, fecha, precio_cobrado, metodo_pago, notas } = req.body;
  if (!cliente_id || !tratamiento_id || precio_cobrado === undefined) {
    return res.status(400).json({ error: 'Cliente, tratamiento y precio cobrado son obligatorios.' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO sesiones (cliente_id, tratamiento_id, turno_id, fecha, precio_cobrado, metodo_pago, notas)
       VALUES ($1,$2,$3,COALESCE($4, CURRENT_DATE),$5,$6,$7) RETURNING *`,
      [cliente_id, tratamiento_id, turno_id || null, fecha || null, precio_cobrado, metodo_pago || 'efectivo', notas || null]
    );

    // Si viene de un turno, lo marcamos como realizado
    if (turno_id) {
      await pool.query(`UPDATE turnos SET estado = 'realizado' WHERE id = $1`, [turno_id]);
    }

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al registrar la sesión.' });
  }
});

// PUT /api/sesiones/:id — corregir una sesión ya cargada
router.put('/:id', async (req, res) => {
  const { tratamiento_id, precio_cobrado, metodo_pago, notas } = req.body;
  try {
    const result = await pool.query(
      `UPDATE sesiones SET tratamiento_id=COALESCE($1,tratamiento_id), precio_cobrado=COALESCE($2,precio_cobrado),
       metodo_pago=COALESCE($3,metodo_pago), notas=$4 WHERE id=$5 RETURNING *`,
      [tratamiento_id || null, precio_cobrado ?? null, metodo_pago || null, notas || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Sesión no encontrada.' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar la sesión.' });
  }
});

// DELETE /api/sesiones/:id — anular un registro de cobro
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM sesiones WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar la sesión.' });
  }
});

module.exports = router;
