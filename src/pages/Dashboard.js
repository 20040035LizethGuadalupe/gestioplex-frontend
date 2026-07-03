import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { getClientes } from '../services/api';
import { getCotizaciones } from '../services/api';
import { getReporte } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    clientes: 0,
    cotizaciones: 0,
    ventas: '0.00'
  });
  const [actividad, setActividad] = useState([]);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [clientesRes, cotizacionesRes, reporteRes] = await Promise.all([
        getClientes(),
        getCotizaciones(),
        getReporte(
          new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            .toISOString().split('T')[0],
          new Date().toISOString().split('T')[0]
        )
      ]);

      setStats({
        clientes: clientesRes.data.length,
        cotizaciones: cotizacionesRes.data.filter(c =>
          c.estatus === 'Borrador' || c.estatus === 'Enviada'
        ).length,
        ventas: reporteRes.data.total_ventas
      });

      // Actividad reciente combinada
      const cotRecientes = cotizacionesRes.data.slice(0, 3).map(c => ({
        fecha: c.createdAt?.split('T')[0],
        tipo: 'Cotización',
        descripcion: `Cliente ID: ${c.id_cliente}`,
        estatus: c.estatus
      }));
      setActividad(cotRecientes);
    } catch (error) {
      console.error(error);
    }
  };

  const colorEstatus = (estatus) => {
    const colores = {
      Borrador: '#f39c12',
      Enviada: '#2980b9',
      Aceptada: '#27ae60',
      Rechazada: '#e74c3c',
      Cancelada: '#95a5a6'
    };
    return colores[estatus] || '#95a5a6';
  };

  return (
    <div style={styles.layout}>
      <Sidebar activo="Dashboard" />
      <div style={styles.contenido}>
        <h1 style={styles.titulo}>Panel principal</h1>

        {/* Tarjetas métricas */}
        <div style={styles.grid}>
          <div style={styles.card}>
            <div style={styles.cardIcono}>👥</div>
            <div style={styles.cardVal}>{stats.clientes}</div>
            <div style={styles.cardLbl}>Clientes activos</div>
          </div>
          <div style={styles.card}>
            <div style={styles.cardIcono}>📄</div>
            <div style={styles.cardVal}>{stats.cotizaciones}</div>
            <div style={styles.cardLbl}>Cotizaciones pendientes</div>
          </div>
          <div style={styles.card}>
            <div style={styles.cardIcono}>💰</div>
            <div style={styles.cardVal}>${parseFloat(stats.ventas).toLocaleString()}</div>
            <div style={styles.cardLbl}>Ventas del mes</div>
          </div>
        </div>

        {/* Actividad reciente */}
        <h2 style={styles.subtitulo}>Actividad reciente</h2>
        <div style={styles.tabla}>
          <table style={styles.t}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Fecha</th>
                <th style={styles.th}>Tipo</th>
                <th style={styles.th}>Descripción</th>
                <th style={styles.th}>Estatus</th>
              </tr>
            </thead>
            <tbody>
              {actividad.map((a, i) => (
                <tr key={i} style={styles.tr}>
                  <td style={styles.td}>{a.fecha}</td>
                  <td style={styles.td}>{a.tipo}</td>
                  <td style={styles.td}>{a.descripcion}</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      backgroundColor: colorEstatus(a.estatus) + '22',
                      color: colorEstatus(a.estatus)
                    }}>
                      {a.estatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const styles = {
  layout: { display: 'flex', minHeight: '100vh', backgroundColor: '#f5f6fa' },
  contenido: { flex: 1, padding: '32px' },
  titulo: { fontSize: '22px', fontWeight: '600', color: '#1F4E79', marginBottom: '24px' },
  subtitulo: { fontSize: '16px', fontWeight: '600', color: '#333', margin: '24px 0 12px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' },
  card: {
    backgroundColor: '#fff', borderRadius: '12px', padding: '24px',
    boxShadow: '0 1px 6px rgba(0,0,0,0.06)', textAlign: 'center'
  },
  cardIcono: { fontSize: '28px', marginBottom: '8px' },
  cardVal: { fontSize: '28px', fontWeight: '700', color: '#1F4E79' },
  cardLbl: { fontSize: '13px', color: '#888', marginTop: '4px' },
  tabla: { backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' },
  t: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: '#f8f9fa' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '13px', color: '#666', fontWeight: '500' },
  tr: { borderTop: '1px solid #f0f0f0' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#333' },
  badge: { padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' }
};

export default Dashboard;