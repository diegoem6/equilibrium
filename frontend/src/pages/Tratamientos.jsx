import { useEffect, useState } from 'react';
import api from '../api';

const VACIO = { nombre: '', descripcion: '', precio: '', duracion_minutos: 60 };

function formatARS(n) {
  return new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 0 }).format(n || 0);
}

export default function Tratamientos() {
  const [tratamientos, setTratamientos] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);

  function cargar() {
    api.get('/tratamientos').then((res) => setTratamientos(res.data));
  }
  useEffect(() => { cargar(); }, []);

  function abrirNuevo() {
    setEditando(null);
    setForm(VACIO);
    setModalAbierto(true);
  }

  function abrirEditar(t) {
    setEditando(t);
    setForm({ nombre: t.nombre, descripcion: t.descripcion || '', precio: Number(t.precio), duracion_minutos: t.duracion_minutos });
    setModalAbierto(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      if (editando) {
        await api.put(`/tratamientos/${editando.id}`, form);
      } else {
        await api.post('/tratamientos', form);
      }
      setModalAbierto(false);
      cargar();
    } finally {
      setGuardando(false);
    }
  }

  async function eliminar(t) {
    if (!confirm(`¿Dar de baja "${t.nombre}"?`)) return;
    await api.delete(`/tratamientos/${t.id}`);
    cargar();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Tratamientos y masajes</h1>
          <p>Catálogo de servicios con su precio y duración.</p>
        </div>
        <button className="btn btn-primary" onClick={abrirNuevo}>+ Nuevo tratamiento</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Duración</th>
                <th>Precio</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tratamientos.map((t) => (
                <tr key={t.id}>
                  <td>
                    <strong>{t.nombre}</strong>
                    {t.descripcion && <div style={{ fontSize: '0.82rem', color: 'var(--color-text-soft)' }}>{t.descripcion}</div>}
                  </td>
                  <td>{t.duracion_minutos} min</td>
                  <td>{formatARS(t.precio)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => abrirEditar(t)}>Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => eliminar(t)}>Baja</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tratamientos.length === 0 && <div className="empty-state">Todavía no cargaste tratamientos.</div>}
        </div>
      </div>

      {modalAbierto && (
        <div className="modal-backdrop" onClick={() => setModalAbierto(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editando ? 'Editar tratamiento' : 'Nuevo tratamiento'}</h3>
            <form onSubmit={guardar}>
              <div className="input-group">
                <label>Nombre *</label>
                <input type="text" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Descripción</label>
                <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
              </div>
              <div className="form-grid">
                <div className="input-group">
                  <label>Precio *</label>
                  <input type="number" min="0" step="1" required value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Duración (minutos)</label>
                  <input type="number" min="5" step="5" value={form.duracion_minutos} onChange={(e) => setForm({ ...form, duracion_minutos: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalAbierto(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
