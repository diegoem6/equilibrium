import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';

function formatARS(n) {
  return new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 0 }).format(n || 0);
}

export default function ClienteDetalle() {
  const { id } = useParams();
  const [cliente, setCliente] = useState(null);
  const [patologias, setPatologias] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [nuevaPatologia, setNuevaPatologia] = useState('');
  const [guardandoPatologia, setGuardandoPatologia] = useState(false);
  const [tab, setTab] = useState('patologias');

  function cargarTodo() {
    api.get(`/clientes/${id}`).then((res) => setCliente(res.data));
    api.get(`/clientes/${id}/patologias`).then((res) => setPatologias(res.data));
    api.get(`/clientes/${id}/historial`).then((res) => setHistorial(res.data));
  }

  useEffect(() => { cargarTodo(); }, [id]);

  async function agregarPatologia(e) {
    e.preventDefault();
    if (!nuevaPatologia.trim()) return;
    setGuardandoPatologia(true);
    try {
      await api.post(`/clientes/${id}/patologias`, { descripcion: nuevaPatologia });
      setNuevaPatologia('');
      cargarTodo();
    } finally {
      setGuardandoPatologia(false);
    }
  }

  async function borrarPatologia(patId) {
    if (!confirm('¿Eliminar esta patología?')) return;
    await api.delete(`/clientes/patologias/${patId}`);
    cargarTodo();
  }

  if (!cliente) return <p style={{ color: 'var(--color-text-soft)' }}>Cargando…</p>;

  const totalGastado = historial.reduce((acc, s) => acc + Number(s.precio_cobrado), 0);

  return (
    <div>
      <Link to="/clientes" className="btn btn-ghost btn-sm" style={{ marginBottom: '18px' }}>← Volver a clientes</Link>

      <div className="page-header">
        <div>
          <h1>{cliente.nombre} {cliente.apellido || ''}</h1>
          <p>{cliente.telefono || 'Sin teléfono'} {cliente.email ? `· ${cliente.email}` : ''}</p>
        </div>
      </div>

      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
        <div className="stat-card soft">
          <div className="stat-label">Sesiones realizadas</div>
          <div className="stat-value">{historial.length}</div>
        </div>
        <div className="stat-card soft">
          <div className="stat-label">Total histórico</div>
          <div className="stat-value" style={{ fontSize: '1.5rem' }}>{formatARS(totalGastado)}</div>
        </div>
        <div className="stat-card soft">
          <div className="stat-label">Patologías activas</div>
          <div className="stat-value">{patologias.filter((p) => p.activa).length}</div>
        </div>
      </div>

      {cliente.notas && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <strong>Notas generales:</strong> {cliente.notas}
        </div>
      )}

      <div className="pill-tabs">
        <button className={`pill-tab ${tab === 'patologias' ? 'active' : ''}`} onClick={() => setTab('patologias')}>Patologías</button>
        <button className={`pill-tab ${tab === 'historial' ? 'active' : ''}`} onClick={() => setTab('historial')}>Historial de tratamientos</button>
      </div>

      {tab === 'patologias' && (
        <div className="card">
          <form onSubmit={agregarPatologia} style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
            <input
              type="text"
              placeholder="Ej: dolor lumbar crónico, contractura cervical…"
              value={nuevaPatologia}
              onChange={(e) => setNuevaPatologia(e.target.value)}
              style={{ flex: 1 }}
            />
            <button className="btn btn-primary" disabled={guardandoPatologia}>Agregar</button>
          </form>

          {patologias.length === 0 ? (
            <div className="empty-state">Todavía no se registraron patologías.</div>
          ) : (
            patologias.map((p) => (
              <div className="turno-row" key={p.id}>
                <div className="turno-info">
                  <div className="cliente">{p.descripcion}</div>
                  <div className="detalle">Registrada el {new Date(p.fecha).toLocaleDateString('es-UY')}</div>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => borrarPatologia(p.id)}>Eliminar</button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'historial' && (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Tratamiento</th>
                  <th>Precio cobrado</th>
                  <th>Pago</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((s) => (
                  <tr key={s.id}>
                    <td>{new Date(s.fecha).toLocaleDateString('es-UY')}</td>
                    <td>{s.tratamiento_nombre}</td>
                    <td>{formatARS(s.precio_cobrado)}</td>
                    <td style={{ textTransform: 'capitalize' }}>{s.metodo_pago}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {historial.length === 0 && <div className="empty-state">Todavía no hay tratamientos registrados para este cliente.</div>}
          </div>
        </div>
      )}
    </div>
  );
}
