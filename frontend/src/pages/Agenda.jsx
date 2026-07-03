import { useEffect, useState } from 'react';
import api from '../api';

function isoDate(d) { return d.toISOString().slice(0, 10); }

function formatARS(n) {
  return new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 0 }).format(n || 0);
}

const TURNO_VACIO = { cliente_id: '', tratamiento_id: '', hora_inicio: '', notas: '' };

export default function Agenda() {
  const [fecha, setFecha] = useState(new Date());
  const [turnos, setTurnos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [tratamientos, setTratamientos] = useState([]);

  const [modalTurno, setModalTurno] = useState(false);
  const [form, setForm] = useState(TURNO_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [clienteQuery, setClienteQuery] = useState('');
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);

  const [modalCobro, setModalCobro] = useState(null); // turno seleccionado para cobrar
  const [cobroForm, setCobroForm] = useState({ tratamiento_id: '', precio_cobrado: '', metodo_pago: 'efectivo' });

  const fechaISO = isoDate(fecha);

  function cargarTurnos() {
    api.get('/turnos', { params: { desde: fechaISO, hasta: fechaISO } }).then((res) => setTurnos(res.data));
  }

  useEffect(() => { cargarTurnos(); }, [fechaISO]);
  useEffect(() => {
    api.get('/clientes').then((res) => setClientes(res.data));
    api.get('/tratamientos').then((res) => setTratamientos(res.data));
  }, []);

  function cambiarDia(delta) {
    const nueva = new Date(fecha);
    nueva.setDate(nueva.getDate() + delta);
    setFecha(nueva);
  }

  function irAFecha(valor) {
    if (!valor) return;
    const [y, m, d] = valor.split('-').map(Number);
    setFecha(new Date(y, m - 1, d));
  }

  function abrirNuevoTurno() {
    setForm(TURNO_VACIO);
    setClienteQuery('');
    setModalTurno(true);
  }

  const clientesFiltrados = clientes.filter((c) =>
    `${c.nombre} ${c.apellido || ''}`.toLowerCase().includes(clienteQuery.toLowerCase())
  );

  function seleccionarCliente(c) {
    setForm({ ...form, cliente_id: c.id });
    setClienteQuery(`${c.nombre} ${c.apellido || ''}`.trim());
    setMostrarSugerencias(false);
  }

  async function guardarTurno(e) {
    e.preventDefault();
    if (!form.cliente_id) {
      alert('Seleccioná un cliente de la lista.');
      return;
    }
    setGuardando(true);
    try {
      await api.post('/turnos', { ...form, fecha: fechaISO });
      setModalTurno(false);
      cargarTurnos();
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(turno, estado) {
    await api.put(`/turnos/${turno.id}`, { estado });
    cargarTurnos();
  }

  async function eliminarTurno(turno) {
    if (!confirm('¿Eliminar este turno de la agenda?')) return;
    await api.delete(`/turnos/${turno.id}`);
    cargarTurnos();
  }

  function abrirCobro(turno) {
    setModalCobro(turno);
    setCobroForm({
      tratamiento_id: turno.tratamiento_id || '',
      precio_cobrado: turno.tratamiento_precio || '',
      metodo_pago: 'efectivo'
    });
  }

  async function confirmarCobro(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      await api.post('/sesiones', {
        cliente_id: modalCobro.cliente_id,
        tratamiento_id: cobroForm.tratamiento_id,
        turno_id: modalCobro.id,
        fecha: fechaISO,
        precio_cobrado: cobroForm.precio_cobrado,
        metodo_pago: cobroForm.metodo_pago
      });
      setModalCobro(null);
      cargarTurnos();
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Agenda</h1>
          <p>Reservá horas y registrá el cobro cuando se realiza el tratamiento.</p>
        </div>
        <button className="btn btn-primary" onClick={abrirNuevoTurno}>+ Nueva reserva</button>
      </div>

      <div className="agenda-day-nav">
        <button className="btn btn-ghost btn-sm" onClick={() => cambiarDia(-1)}>← Día anterior</button>
        <div className="day-label" style={{ textTransform: 'capitalize' }}>
          {fecha.toLocaleDateString('es-UY', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => cambiarDia(1)}>Día siguiente →</button>
        <button className="btn btn-ghost btn-sm" onClick={() => setFecha(new Date())}>Hoy</button>
        <input
          type="date"
          className="agenda-date-picker"
          value={fechaISO}
          onChange={(e) => irAFecha(e.target.value)}
        />
      </div>

      {turnos.length === 0 ? (
        <div className="card"><div className="empty-state">No hay turnos reservados para este día.</div></div>
      ) : (
        turnos.map((t) => (
          <div className="turno-row" key={t.id}>
            <div className="turno-hora">{t.hora_inicio?.slice(0, 5)}</div>
            <div className="turno-info">
              <div className="cliente">{t.cliente_nombre} {t.cliente_apellido || ''}</div>
              <div className="detalle">{t.tratamiento_nombre || 'Sin tratamiento asignado'} {t.cliente_telefono ? `· ${t.cliente_telefono}` : ''}</div>
            </div>
            <span className={`badge badge-${t.estado}`}>{t.estado}</span>
            <div className="turno-actions">
              {t.estado !== 'realizado' && t.estado !== 'cancelado' && (
                <>
                  <button className="btn btn-primary btn-sm" onClick={() => abrirCobro(t)}>Registrar cobro</button>
                  {t.estado === 'pendiente' && (
                    <button className="btn btn-ghost btn-sm" onClick={() => cambiarEstado(t, 'confirmado')}>Confirmar</button>
                  )}
                  <button className="btn btn-danger btn-sm" onClick={() => cambiarEstado(t, 'cancelado')}>Cancelar</button>
                </>
              )}
              <button className="btn btn-ghost btn-sm" onClick={() => eliminarTurno(t)}>Eliminar</button>
            </div>
          </div>
        ))
      )}

      {modalTurno && (
        <div className="modal-backdrop" onClick={() => setModalTurno(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Nueva reserva — {fecha.toLocaleDateString('es-UY')}</h3>
            <form onSubmit={guardarTurno}>
              <div className="input-group" style={{ position: 'relative' }}>
                <label>Cliente *</label>
                <input
                  type="text"
                  placeholder="Buscar cliente por nombre…"
                  autoComplete="off"
                  value={clienteQuery}
                  onChange={(e) => {
                    setClienteQuery(e.target.value);
                    setForm({ ...form, cliente_id: '' });
                    setMostrarSugerencias(true);
                  }}
                  onFocus={() => setMostrarSugerencias(true)}
                  onBlur={() => setTimeout(() => setMostrarSugerencias(false), 150)}
                />
                {mostrarSugerencias && clienteQuery && (
                  <div className="autocomplete-list">
                    {clientesFiltrados.length === 0 ? (
                      <div className="autocomplete-empty">Sin resultados</div>
                    ) : (
                      clientesFiltrados.map((c) => (
                        <div key={c.id} className="autocomplete-item" onMouseDown={() => seleccionarCliente(c)}>
                          {c.nombre} {c.apellido || ''}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
              <div className="input-group">
                <label>Tratamiento</label>
                <select value={form.tratamiento_id} onChange={(e) => setForm({ ...form, tratamiento_id: e.target.value })}>
                  <option value="">Sin definir todavía</option>
                  {tratamientos.map((t) => <option key={t.id} value={t.id}>{t.nombre} — {formatARS(t.precio)}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Hora *</label>
                <input type="time" required value={form.hora_inicio} onChange={(e) => setForm({ ...form, hora_inicio: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Notas</label>
                <textarea value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalTurno(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando…' : 'Reservar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalCobro && (
        <div className="modal-backdrop" onClick={() => setModalCobro(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Registrar cobro</h3>
            <p style={{ color: 'var(--color-text-soft)', marginTop: '-10px' }}>
              {modalCobro.cliente_nombre} {modalCobro.cliente_apellido || ''}
            </p>
            <form onSubmit={confirmarCobro}>
              <div className="input-group">
                <label>Tratamiento realizado *</label>
                <select
                  required
                  value={cobroForm.tratamiento_id}
                  onChange={(e) => {
                    const trat = tratamientos.find((t) => String(t.id) === e.target.value);
                    setCobroForm({ ...cobroForm, tratamiento_id: e.target.value, precio_cobrado: trat ? trat.precio : cobroForm.precio_cobrado });
                  }}
                >
                  <option value="">Seleccionar…</option>
                  {tratamientos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="input-group">
                  <label>Precio cobrado *</label>
                  <input type="number" min="0" step="1" required value={cobroForm.precio_cobrado} onChange={(e) => setCobroForm({ ...cobroForm, precio_cobrado: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Método de pago</label>
                  <select value={cobroForm.metodo_pago} onChange={(e) => setCobroForm({ ...cobroForm, metodo_pago: e.target.value })}>
                    <option value="efectivo">Efectivo</option>
                    <option value="tarjeta">Tarjeta</option>
                    <option value="transferencia">Transferencia</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalCobro(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando…' : 'Confirmar cobro'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
