import { useEffect, useState } from 'react';
import api from '../api';

function isoDate(d) { return d.toISOString().slice(0, 10); }
function formatARS(n) {
  return new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 0 }).format(n || 0);
}

export default function Caja() {
  const [fecha, setFecha] = useState(isoDate(new Date()));
  const [caja, setCaja] = useState(null);
  const [cargando, setCargando] = useState(true);

  function cargar() {
    setCargando(true);
    api.get('/caja', { params: { fecha } }).then((res) => setCaja(res.data)).finally(() => setCargando(false));
  }

  useEffect(() => { cargar(); }, [fecha]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Cierre de caja</h1>
          <p>Total de ingresos por día, discriminado por tratamiento y forma de pago.</p>
        </div>
        <div className="input-group" style={{ marginBottom: 0 }}>
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </div>
      </div>

      {cargando || !caja ? (
        <p style={{ color: 'var(--color-text-soft)' }}>Cargando…</p>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">Total ingresado</div>
              <div className="stat-value">{formatARS(caja.total_general)}</div>
            </div>
            <div className="stat-card clay">
              <div className="stat-label">Tratamientos realizados</div>
              <div className="stat-value">{caja.cantidad_sesiones}</div>
            </div>
            <div className="stat-card soft">
              <div className="stat-label">Ticket promedio</div>
              <div className="stat-value" style={{ fontSize: '1.5rem' }}>
                {formatARS(caja.cantidad_sesiones ? caja.total_general / caja.cantidad_sesiones : 0)}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total del mes (todos los medios de pago)</div>
              <div className="stat-value">{formatARS(caja.total_mes)}</div>
            </div>
          </div>

          <div className="section-title">Totales por tratamiento</div>
          <div className="card" style={{ padding: 0, marginBottom: '24px' }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Tratamiento</th><th>Cantidad</th><th>Total</th></tr>
                </thead>
                <tbody>
                  {caja.por_tratamiento.map((row) => (
                    <tr key={row.tratamiento_id}>
                      <td>{row.tratamiento_nombre}</td>
                      <td>{row.cantidad}</td>
                      <td>{formatARS(row.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {caja.por_tratamiento.length === 0 && <div className="empty-state">No hay tratamientos registrados este día.</div>}
            </div>
          </div>

          <div className="section-title">Totales por forma de pago</div>
          <div className="card" style={{ padding: 0, marginBottom: '24px' }}>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Método</th><th>Cantidad</th><th>Total</th></tr></thead>
                <tbody>
                  {caja.por_metodo_pago.map((row) => (
                    <tr key={row.metodo_pago}>
                      <td style={{ textTransform: 'capitalize' }}>{row.metodo_pago}</td>
                      <td>{row.cantidad}</td>
                      <td>{formatARS(row.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {caja.por_metodo_pago.length === 0 && <div className="empty-state">Sin movimientos este día.</div>}
            </div>
          </div>

          <div className="section-title">Detalle de movimientos</div>
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Cliente</th><th>Tratamiento</th><th>Pago</th><th>Monto</th></tr></thead>
                <tbody>
                  {caja.detalle.map((s) => (
                    <tr key={s.id}>
                      <td>{s.cliente_nombre} {s.cliente_apellido || ''}</td>
                      <td>{s.tratamiento_nombre}</td>
                      <td style={{ textTransform: 'capitalize' }}>{s.metodo_pago}</td>
                      <td>{formatARS(s.precio_cobrado)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {caja.detalle.length === 0 && <div className="empty-state">No hay movimientos para mostrar.</div>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
