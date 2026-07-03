import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar.jsx';
import { getVentas, ventaDirecta, getReporte } from '../services/api';
import { getClientes } from '../services/api';
import API from '../services/api';

const Ventas = () => {
  const [ventas, setVentas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [reporte, setReporte] = useState({ total_ventas: 0, num_transacciones: 0, cliente_top: 'N/A' });
  const [modal, setModal] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [form, setForm] = useState({
    id_cliente: '',
    fecha: new Date().toISOString().split('T')[0],
    total: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const hoy = new Date();
      const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString().split('T')[0];
      const fin = hoy.toISOString().split('T')[0];
      const [ventasRes, clientesRes, reporteRes] = await Promise.all([
        getVentas(),
        getClientes(),
        getReporte(inicio, fin)
      ]);
      setVentas(ventasRes.data);
      setClientes(clientesRes.data);
      setReporte(reporteRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const cambiarOrigen = async (id, origen) => {
    try {
      await API.patch(`/ventas/${id}/origen`, { origen });
      cargarDatos();
      setMensaje('Origen actualizado correctamente');
      setTimeout(() => setMensaje(''), 3000);
    } catch (error) {
      setMensaje('Error al actualizar origen');
    }
  };

  const guardar = async () => {
    try {
      await ventaDirecta(form);
      setMensaje('Venta registrada correctamente');
      setModal(false);
      setForm({ id_cliente: '', fecha: new Date().toISOString().split('T')[0], total: '' });
      cargarDatos();
      setTimeout(() => setMensaje(''), 3000);
    } catch (error) {
      setMensaje('Error: ' + error.response?.data?.error);
    }
  };

  return (
    <div style={styles.layout}>
      <Sidebar activo="Ventas" />
      <div style={styles.contenido}>
        <h1 style={styles.titulo}>Ventas</h1>

        {mensaje && <div style={styles.alerta}>{mensaje}</div>}

        <div style={styles.grid}>
          <div style={styles.card}>
            <div style={styles.cardVal}>${parseFloat(reporte.total_ventas || 0).toLocaleString()}</div>
            <div style={styles.cardLbl}>Total del mes</div>
          </div>
          <div style={styles.card}>
            <div style={styles.cardVal}>{reporte.num_transacciones}</div>
            <div style={styles.cardLbl}>Transacciones</div>
          </div>
          <div style={styles.card}>
            <div style={styles.cardVal} style={{fontSize:'16px'}}>{reporte.cliente_top}</div>
            <div style={styles.cardLbl}>Cliente top</div>
          </div>
        </div>

        <div style={styles.toolbar}>
          <button style={styles.btnPrimary} onClick={() => setModal(true)}>+ Registrar venta directa</button>
        </div>

        <div style={styles.tabla}>
          <table style={styles.t}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Cliente</th>
                <th style={styles.th}>Fecha</th>
                <th style={styles.th}>Origen</th>
                <th style={styles.th}>Total</th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((v) => (
                <tr key={v.id_venta} style={styles.tr}>
                  <td style={styles.td}>VTA-{String(v.id_venta).padStart(3,'0')}</td>
                  <td style={styles.td}>{v.Cliente?.nombre || 'N/A'}</td>
                  <td style={styles.td}>{v.fecha}</td>
                  <td style={styles.td}>
                    <select
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: '1px solid #ddd',
                        fontSize: '12px',
                        backgroundColor: v.origen === 'Cotizacion' ? '#e3f2fd' : '#f3e5f5',
                        color: v.origen === 'Cotizacion' ? '#2980b9' : '#8e44ad',
                        cursor: 'pointer'
                      }}
                      value={v.origen}
                      onChange={(e) => cambiarOrigen(v.id_venta, e.target.value)}
                    >
                      <option value="Cotizacion">Cotizacion</option>
                      <option value="Directa">Directa</option>
                    </select>
                  </td>
                  <td style={styles.td}>${parseFloat(v.total).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {modal && (
          <div style={styles.overlay}>
            <div style={styles.modal}>
              <h2 style={styles.modalTitulo}>Registrar venta directa</h2>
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
              <div style={styles.campo}>
                <label style={styles.label}>Total</label>
                <input style={styles.input} type="number" placeholder="0.00" value={form.total} onChange={(e) => setForm({...form, total: e.target.value})} />
              </div>
              <div style={styles.modalBtns}>
                <button style={styles.btnSecondary} onClick={() => setModal(false)}>Cancelar</button>
                <button style={styles.btnPrimary} onClick={guardar}>Guardar</button>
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
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' },
  card: { backgroundColor: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', textAlign: 'center' },
  cardVal: { fontSize: '24px', fontWeight: '700', color: '#1F4E79' },
  cardLbl: { fontSize: '13px', color: '#888', marginTop: '4px' },
  toolbar: { marginBottom: '16px' },
  btnPrimary: { padding: '8px 16px', backgroundColor: '#1F4E79', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' },
  btnSecondary: { padding: '8px 16px', backgroundColor: '#f0f0f0', color: '#333', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' },
  tabla: { backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' },
  t: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: '#f8f9fa' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '13px', color: '#666', fontWeight: '500' },
  tr: { borderTop: '1px solid #f0f0f0' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#333' },
  alerta: { backgroundColor: '#e8f5e9', color: '#27ae60', padding: '10px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' },
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { backgroundColor: '#fff', borderRadius: '12px', padding: '32px', width: '440px', boxShadow: '0 4px 24px rgba(0,0,0,0.15)' },
  modalTitulo: { fontSize: '18px', fontWeight: '600', color: '#1F4E79', marginBottom: '20px' },
  modalBtns: { display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' },
  campo: { marginBottom: '12px' },
  label: { display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' },
  input: { width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box' },
};

export default Ventas;