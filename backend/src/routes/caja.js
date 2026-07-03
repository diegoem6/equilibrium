const express = require('express');
const pool = require('../db/pool');
const router = express.Router();

// GET /api/caja?fecha=YYYY-MM-DD — cierre de caja diario
router.get('/', async (req, res) => {
  const fecha = req.query.fecha || new Date().toISOString().slice(0, 10);
  try {
    const detalle = await pool.query(
      `SELECT s.id, s.fecha, s.precio_cobrado, s.metodo_pago, s.notas,
              c.nombre AS cliente_nombre, c.apellido AS cliente_apellido,
              t.nombre AS tratamiento_nombre
       FROM sesiones s
       JOIN clientes c ON c.id = s.cliente_id
       JOIN tratamientos t ON t.id = s.tratamiento_id
       WHERE s.fecha = $1
       ORDER BY s.id`,
      [fecha]
    );

    const porTratamiento = await pool.query(
      `SELECT t.id AS tratamiento_id, t.nombre AS tratamiento_nombre,
              COUNT(s.id) AS cantidad, SUM(s.precio_cobrado) AS total
       FROM sesiones s
       JOIN tratamientos t ON t.id = s.tratamiento_id
       WHERE s.fecha = $1
       GROUP BY t.id, t.nombre
       ORDER BY total DESC`,
      [fecha]
    );

    const porMetodoPago = await pool.query(
      `SELECT metodo_pago, COUNT(*) AS cantidad, SUM(precio_cobrado) AS total
       FROM sesiones WHERE fecha = $1 GROUP BY metodo_pago`,
      [fecha]
    );

    const totalGeneral = detalle.rows.reduce((acc, s) => acc + Number(s.precio_cobrado), 0);

    const totalMes = await pool.query(
      `SELECT COALESCE(SUM(precio_cobrado), 0) AS total, COUNT(*) AS cantidad
       FROM sesiones
       WHERE date_trunc('month', fecha) = date_trunc('month', $1::date)`,
      [fecha]
    );

    res.json({
      fecha,
      total_general: totalGeneral,
      cantidad_sesiones: detalle.rows.length,
      por_tratamiento: porTratamiento.rows,
      por_metodo_pago: porMetodoPago.rows,
      detalle: detalle.rows,
      total_mes: Number(totalMes.rows[0].total),
      cantidad_sesiones_mes: Number(totalMes.rows[0].cantidad)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al generar el cierre de caja.' });
  }
});

module.exports = router;
