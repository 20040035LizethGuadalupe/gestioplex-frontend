import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar.jsx';
import { getCotizaciones, crearCotizacion, actualizarEstatus, duplicarCotizacion } from '../services/api';
import { getClientes } from '../services/api';

const Cotizaciones = () => {
  const [cotizaciones, setCotizaciones] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [modal, setModal] = useState(false);
  const [filtroEstatus, setFiltroEstatus] = useState('Todos');
  const [mensaje, setMensaje] = useState('');
  const [form, setForm] = useState({
    id_cliente: '',
    fecha: new Date().toISOString().split('T')[0],
    notas: '',
    partidas: [{ descripcion: '', cantidad: 1, precio_unitario: 0, descuento: 0 }]
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const [cotRes, cliRes] = await Promise.all([getCotizaciones(), getClientes()]);
    setCotizaciones(cotRes.data);
    setClientes(cliRes.data);
  };

  const cotizacionesFiltradas = filtroEstatus === 'Todos'
    ? cotizaciones
    : cotizaciones.filter(c => c.estatus === filtroEstatus);

  const agregarPartida = () => {
    setForm({ ...form, partidas: [...form.partidas, { descripcion: '', cantidad: 1, precio_unitario: 0, descuento: 0 }] });
  };

  const eliminarPartida = (i) => {
    const partidas = form.partidas.filter((_, idx) => idx !== i);
    setForm({ ...form, partidas });
  };

  const updatePartida = (i, campo, valor) => {
    const partidas = [...form.partidas];
    partidas[i][campo] = valor;
    setForm({ ...form, partidas });
  };

  const calcularTotal = () => {
    const subtotal = form.partidas.reduce((sum, p) => {
      return sum + (p.cantidad * p.precio_unitario * (1 - (p.descuento || 0) / 100));
    }, 0);
    return { subtotal, iva: subtotal * 0.16, total: subtotal * 1.16 };
  };

  const guardar = async () => {
    try {
      await crearCotizacion(form);
      setMensaje('Cotizacion creada correctamente');
      setModal(false);
      setForm({ id_cliente: '', fecha: new Date().toISOString().split('T')[0], notas: '', partidas: [{ descripcion: '', cantidad: 1, precio_unitario: 0, descuento: 0 }] });
      cargarDatos();
      setTimeout(() => setMensaje(''), 3000);
    } catch (error) {
      setMensaje('Error: ' + error.response?.data?.error);
    }
  };

  const cambiarEstatus = async (id, estatus) => {
    await actualizarEstatus(id, estatus);
    cargarDatos();
  };

  const duplicar = async (id) => {
    await duplicarCotizacion(id);
    setMensaje('Cotizacion duplicada correctamente');
    cargarDatos();
    setTimeout(() => setMensaje(''), 3000);
  };

  const colorEstatus = (estatus) => {
    const colores = {
      Borrador: { bg: '#fff3e0', color: '#f39c12' },
      Enviada: { bg: '#e3f2fd', color: '#2980b9' },
      Aceptada: { bg: '#e8f5e9', color: '#27ae60' },
      Rechazada: { bg: '#ffebee', color: '#e74c3c' },
      Cancelada: { bg: '#f5f5f5', color: '#95a5a6' },
    };
    return colores[estatus] || { bg: '#f5f5f5', color: '#666' };
  };

  const { subtotal, iva, total } = calcularTotal();

  return (
    <div style={styles.layout}>
      <Sidebar activo="Cotizaciones" />
      <div style={styles.contenido}>
        <h1 style={styles.titulo}>Cotizaciones</h1>

        {mensaje && <div style={styles.alerta}>{mensaje}</div>}

        <div style={styles.toolbar}>
          <select style={styles.select} value={filtroEstatus} onChange={(e) => setFiltroEstatus(e.target.value)}>
            <option>Todos</option>
            <option>Borrador</option>
            <option>Enviada</option>
            <option>Aceptada</option>
            <option>Rechazada</option>
            <option>Cancelada</option>
          </select>
          <button style={styles.btnPrimary} onClick={() => setModal(true)}>+ Nueva cotizacion</button>
        </div>

        <div style={styles.tabla}>
          <table style={styles.t}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Cliente</th>
                <th style={styles.th}>Fecha</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Estatus</th>
                <th style={styles.th}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cotizacionesFiltradas.map((c) => (
                <tr key={c.id_cotizacion} style={styles.tr}>
                  <td style={styles.td}>COT-{String(c.id_cotizacion).padStart(3,'0')}</td>
                  <td style={styles.td}>{c.Cliente?.nombre || 'N/A'}</td>
                  <td style={styles.td}>{c.fecha}</td>
                  <td style={styles.td}>${parseFloat(c.total).toLocaleString()}</td>
                  <td style={styles.td}>
                    <span style={{...styles.badge, backgroundColor: colorEstatus(c.estatus).bg, color: colorEstatus(c.estatus).color}}>
                      {c.estatus}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <select
                      style={styles.selectSmall}
                      value={c.estatus}
                      onChange={(e) => cambiarEstatus(c.id_cotizacion, e.target.value)}
                    >
                      <option>Borrador</option>
                      <option>Enviada</option>
                      <option>Aceptada</option>
                      <option>Rechazada</option>
                      <option>Cancelada</option>
                    </select>
                    <button style={styles.btnEdit} onClick={() => duplicar(c.id_cotizacion)}>Duplicar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {modal && (
          <div style={styles.overlay}>
            <div style={styles.modal}>
              <h2 style={styles.modalTitulo}>Nueva cotizacion</h2>

              <div style={styles.formGrid}>
                <div style={styles.campo}>
                  <label style={styles.label}>Cliente</label>
                  <select style={styles.input} value={form.id_cliente} onChange={(e) => setForm({...form, id_cliente: e.target.value})}>
                    <option value="">Seleccionar cliente...</option>
                    {clientes.map(c => <option key={c.id_cliente} value={c.id_cliente}>{c.nombre} - {c.empresa}</option>)}
                  </select>
                </div>
                <div style={styles.campo}>
                  <label style={styles.label}>Fecha</label>
                  <input style={styles.input} type="date" value={form.fecha} onChange={(e) => setForm({...form, fecha: e.target.value})} />
                </div>
              </div>

              <div style={styles.campo}>
                <label style={styles.label}>Notas internas</label>
                <input style={styles.input} placeholder="Observaciones opcionales..." value={form.notas} onChange={(e) => setForm({...form, notas: e.target.value})} />
              </div>

              <div style={styles.partidasHeader}>
                <span style={{fontWeight:'500', fontSize:'14px'}}>Partidas</span>
                <button style={styles.btnEdit} onClick={agregarPartida}>+ Agregar</button>
              </div>

              {form.partidas.map((p, i) => (
                <div key={i} style={styles.partidaRow}>
                  <input style={{...styles.input, flex:3}} placeholder="Descripcion" value={p.descripcion} onChange={(e) => updatePartida(i, 'descripcion', e.target.value)} />
                  <input style={{...styles.input, flex:1}} placeholder="Cant." type="number" value={p.cantidad} onChange={(e) => updatePartida(i, 'cantidad', parseFloat(e.target.value))} />
                  <input style={{...styles.input, flex:1}} placeholder="Precio" type="number" value={p.precio_unitario} onChange={(e) => updatePartida(i, 'precio_unitario', parseFloat(e.target.value))} />
                  <input style={{...styles.input, flex:1}} placeholder="Desc.%" type="number" value={p.descuento} onChange={(e) => updatePartida(i, 'descuento', parseFloat(e.target.value))} />
                  <button style={styles.btnDel} onClick={() => eliminarPartida(i)}>X</button>
                </div>
              ))}

              <div style={styles.resumen}>
                <div style={styles.resumenFila}><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                <div style={styles.resumenFila}><span>IVA (16%)</span><span>${iva.toFixed(2)}</span></div>
                <div style={{...styles.resumenFila, fontWeight:'600'}}><span>Total</span><span>${total.toFixed(2)}</span></div>
              </div>

              <div style={styles.modalBtns}>
                <button style={styles.btnSecondary} onClick={() => setModal(false)}>Cancelar</button>
                <button style={styles.btnPrimary} onClick={guardar}>Guardar cotizacion</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  layout: { display: 'flex', minHeight: '100vh', backgroundColor: '#f5f6fa' },
  contenido: { flex: 1, padding: '32px' },
  titulo: { fontSize: '22px', fontWeight: '600', color: '#1F4E79', marginBottom: '24px' },
  toolbar: { display: 'flex', gap: '12px', marginBottom: '16px' },
  select: { padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' },
  selectSmall: { padding: '4px 8px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '12px', marginRight: '6px' },
  btnPrimary: { padding: '8px 16px', backgroundColor: '#1F4E79', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' },
  btnSecondary: { padding: '8px 16px', backgroundColor: '#f0f0f0', color: '#333', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' },
  btnEdit: { padding: '4px 10px', backgroundColor: '#2980b9', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', marginRight: '6px' },
  btnDel: { padding: '4px 8px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' },
  tabla: { backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' },
  t: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: '#f8f9fa' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '13px', color: '#666', fontWeight: '500' },
  tr: { borderTop: '1px solid #f0f0f0' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#333' },
  badge: { padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' },
  alerta: { backgroundColor: '#e8f5e9', color: '#27ae60', padding: '10px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' },
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { backgroundColor: '#fff', borderRadius: '12px', padding: '32px', width: '600px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 4px 24px rgba(0,0,0,0.15)' },
  modalTitulo: { fontSize: '18px', fontWeight: '600', color: '#1F4E79', marginBottom: '20px' },
  modalBtns: { display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  campo: { marginBottom: '12px' },
  label: { display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' },
  input: { width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box' },
  partidasHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', marginTop: '4px' },
  partidaRow: { display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' },
  resumen: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '12px 16px', marginTop: '12px' },
  resumenFila: { display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '4px' },
};

export default Cotizaciones;