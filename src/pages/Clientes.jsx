import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar.jsx';
import { getClientes, crearCliente, editarCliente, darDeBaja, buscarClientes } from '../services/api';

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({ nombre: '', empresa: '', telefono: '', correo: '', direccion: '' });
  const [mensaje, setMensaje] = useState('');

  useEffect(() => { cargarClientes(); }, []);

  const cargarClientes = async () => {
    const res = await getClientes();
    setClientes(res.data);
  };

  const buscar = async (q) => {
    setBusqueda(q);
    if (q.length > 1) {
      const res = await buscarClientes(q);
      setClientes(res.data);
    } else {
      cargarClientes();
    }
  };

  const abrirModal = (cliente = null) => {
    setEditando(cliente);
    setForm(cliente || { nombre: '', empresa: '', telefono: '', correo: '', direccion: '' });
    setModal(true);
  };

  const cerrarModal = () => { setModal(false); setEditando(null); };

  const guardar = async () => {
    try {
      if (editando) {
        await editarCliente(editando.id_cliente, form);
        setMensaje('Cliente actualizado correctamente');
      } else {
        await crearCliente(form);
        setMensaje('Cliente registrado correctamente');
      }
      cerrarModal();
      cargarClientes();
      setTimeout(() => setMensaje(''), 3000);
    } catch (error) {
      setMensaje('Error: ' + error.response?.data?.error);
    }
  };

  const baja = async (id) => {
    if (window.confirm('Dar de baja este cliente?')) {
      await darDeBaja(id);
      cargarClientes();
    }
  };

  return (
    <div style={styles.layout}>
      <Sidebar activo="Clientes" />
      <div style={styles.contenido}>
        <h1 style={styles.titulo}>Cartera de clientes</h1>

        {mensaje && <div style={styles.alerta}>{mensaje}</div>}

        <div style={styles.toolbar}>
          <input
            style={styles.buscador}
            placeholder="Buscar cliente..."
            value={busqueda}
            onChange={(e) => buscar(e.target.value)}
          />
          <button style={styles.btnPrimary} onClick={() => abrirModal()}>+ Nuevo cliente</button>
        </div>

        <div style={styles.tabla}>
          <table style={styles.t}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Nombre</th>
                <th style={styles.th}>Empresa</th>
                <th style={styles.th}>Telefono</th>
                <th style={styles.th}>Correo</th>
                <th style={styles.th}>Estatus</th>
                <th style={styles.th}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.id_cliente} style={styles.tr}>
                  <td style={styles.td}>{c.nombre}</td>
                  <td style={styles.td}>{c.empresa}</td>
                  <td style={styles.td}>{c.telefono}</td>
                  <td style={styles.td}>{c.correo}</td>
                  <td style={styles.td}>
                    <span style={{...styles.badge, backgroundColor: '#e8f5e9', color: '#27ae60'}}>{c.estatus}</span>
                  </td>
                  <td style={styles.td}>
                    <button style={styles.btnEdit} onClick={() => abrirModal(c)}>Editar</button>
                    <button style={styles.btnDel} onClick={() => baja(c.id_cliente)}>Baja</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {modal && (
          <div style={styles.overlay}>
            <div style={styles.modal}>
              <h2 style={styles.modalTitulo}>{editando ? 'Editar cliente' : 'Nuevo cliente'}</h2>
              {['nombre', 'empresa', 'telefono', 'correo', 'direccion'].map((campo) => (
                <div key={campo} style={styles.campo}>
                  <label style={styles.label}>{campo.charAt(0).toUpperCase() + campo.slice(1)}</label>
                  <input
                    style={styles.input}
                    value={form[campo]}
                    onChange={(e) => setForm({...form, [campo]: e.target.value})}
                    placeholder={campo}
                  />
                </div>
              ))}
              <div style={styles.modalBtns}>
                <button style={styles.btnSecondary} onClick={cerrarModal}>Cancelar</button>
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
  toolbar: { display: 'flex', gap: '12px', marginBottom: '16px' },
  buscador: { flex: 1, maxWidth: '280px', padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' },
  btnPrimary: { padding: '8px 16px', backgroundColor: '#1F4E79', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' },
  btnSecondary: { padding: '8px 16px', backgroundColor: '#f0f0f0', color: '#333', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' },
  btnEdit: { padding: '4px 10px', backgroundColor: '#2980b9', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', marginRight: '6px' },
  btnDel: { padding: '4px 10px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' },
  tabla: { backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' },
  t: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: '#f8f9fa' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '13px', color: '#666', fontWeight: '500' },
  tr: { borderTop: '1px solid #f0f0f0' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#333' },
  badge: { padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' },
  alerta: { backgroundColor: '#e8f5e9', color: '#27ae60', padding: '10px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' },
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { backgroundColor: '#fff', borderRadius: '12px', padding: '32px', width: '440px', boxShadow: '0 4px 24px rgba(0,0,0,0.15)' },
  modalTitulo: { fontSize: '18px', fontWeight: '600', color: '#1F4E79', marginBottom: '20px' },
  modalBtns: { display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' },
  campo: { marginBottom: '12px' },
  label: { display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' },
  input: { width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box' },
};

export default Clientes;