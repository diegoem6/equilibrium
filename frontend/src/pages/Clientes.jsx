import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const CLIENTE_VACIO = { nombre: '', apellido: '', telefono: '', email: '', fecha_nacimiento: '', direccion: '', notas: '' };

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState(CLIENTE_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  function cargar(query = '') {
    api.get('/clientes', { params: query ? { buscar: query } : {} }).then((res) => setClientes(res.data));
  }

  useEffect(() => { cargar(); }, []);

  useEffect(() => {
    const t = setTimeout(() => cargar(buscar), 300);
    return () => clearTimeout(t);
  }, [buscar]);

  function abrirNuevo() {
    setForm(CLIENTE_VACIO);
    setError('');
    setModalAbierto(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await api.post('/clientes', form);
      setModalAbierto(false);
      cargar(buscar);
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el cliente.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Clientes</h1>
          <p>Fichas de clientes, patologías e historial de tratamientos.</p>
        </div>
        <button className="btn btn-primary" onClick={abrirNuevo}>+ Nuevo cliente</button>
      </div>

      <div className="search-bar">
        <input type="text" placeholder="Buscar por nombre, teléfono o email…" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.id}>
                  <td>{c.nombre} {c.apellido || ''}</td>
                  <td>{c.telefono || '—'}</td>
                  <td>{c.email || '—'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <Link to={`/clientes/${c.id}`} className="btn btn-ghost btn-sm">Ver ficha</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {clientes.length === 0 && <div className="empty-state">No se encontraron clientes.</div>}
        </div>
      </div>

      {modalAbierto && (
        <div className="modal-backdrop" onClick={() => setModalAbierto(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Nuevo cliente</h3>
            {error && <div className="login-error">{error}</div>}
            <form onSubmit={guardar}>
              <div className="form-grid">
                <div className="input-group">
                  <label>Nombre *</label>
                  <input type="text" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Apellido</label>
                  <input type="text" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Teléfono</label>
                  <input type="tel" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Fecha de nacimiento</label>
                  <input type="date" value={form.fecha_nacimiento} onChange={(e) => setForm({ ...form, fecha_nacimiento: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Dirección</label>
                  <input type="text" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} />
                </div>
                <div className="input-group full">
                  <label>Notas generales</label>
                  <textarea value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalAbierto(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar cliente'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
