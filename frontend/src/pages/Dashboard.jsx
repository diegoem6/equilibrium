import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

function formatARS(n) {
  return new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 0 }).format(n || 0);
}

export default function Dashboard() {
  const [turnos, setTurnos] = useState([]);
  const [caja, setCaja] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const fecha = hoyISO();
    Promise.all([
      api.get('/turnos', { params: { desde: fecha, hasta: fecha } }),
      api.get('/caja', { params: { fecha } })
    ])
      .then(([turnosRes, cajaRes]) => {
        setTurnos(turnosRes.data);
        setCaja(cajaRes.data);
      })
      .finally(() => setCargando(false));
  }, []);

  const pendientes = turnos.filter((t) => t.estado !== 'cancelado' && t.estado !== 'realizado');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Buen día</h1>
          <p>Resumen de hoy, {new Date().toLocaleDateString('es-UY', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Turnos de hoy</div>
          <div className="stat-value">{turnos.length}</div>
        </div>
        <div className="stat-card clay">
          <div className="stat-label">Por atender</div>
          <div className="stat-value">{pendientes.length}</div>
        </div>
        <div className="stat-card soft">
          <div className="stat-label">Ingresos de hoy</div>
          <div className="stat-value">{formatARS(caja?.total_general)}</div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ margin: 0 }}>Agenda de hoy</h3>
          <Link to="/agenda" className="btn btn-ghost btn-sm">Ver agenda completa</Link>
        </div>

        {cargando ? (
          <p style={{ color: 'var(--color-text-soft)' }}>Cargando…</p>
        ) : turnos.length === 0 ? (
          <div className="empty-state">Todavía no hay turnos cargados para hoy.</div>
        ) : (
          turnos.map((t) => (
            <div className="turno-row" key={t.id}>
              <div className="turno-hora">{t.hora_inicio?.slice(0, 5)}</div>
              <div className="turno-info">
                <div className="cliente">{t.cliente_nombre} {t.cliente_apellido || ''}</div>
                <div className="detalle">{t.tratamiento_nombre || 'Sin tratamiento asignado'}</div>
              </div>
              <span className={`badge badge-${t.estado}`}>{t.estado}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
