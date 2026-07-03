import { useAuth } from '../context/AuthContext';

const Sidebar = ({ activo }) => {
  const { cerrarSesion, usuario } = useAuth();
  const menu = [
    { nombre: 'Dashboard', ruta: '/dashboard' },
    { nombre: 'Clientes', ruta: '/clientes' },
    { nombre: 'Cotizaciones', ruta: '/cotizaciones' },
    { nombre: 'Ventas', ruta: '/ventas' },
  ];
  return (
    <div style={styles.sidebar}>
      <div style={styles.logo}>
        <div style={styles.logoTexto}>GestioPlex</div>
        <div style={styles.logoSub}>Lorplex</div>
      </div>
      <nav>
        {menu.map((item) => (
          <a key={item.ruta} href={item.ruta} style={activo === item.nombre ? {...styles.item, ...styles.itemActivo} : styles.item}>
            {item.nombre}
          </a>
        ))}
      </nav>
      <div style={styles.footer}>
        <div style={styles.usuario}>{usuario && usuario.nombre}</div>
        <button onClick={cerrarSesion} style={styles.cerrar}>Cerrar sesion</button>
      </div>
    </div>
  );
};

const styles = {
  sidebar: { width: '200px', minHeight: '100vh', backgroundColor: '#1F4E79', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  logo: { padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  logoTexto: { color: '#fff', fontSize: '18px', fontWeight: '600' },
  logoSub: { color: 'rgba(255,255,255,0.6)', fontSize: '12px', marginTop: '2px' },
  item: { display: 'block', padding: '12px 20px', color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: '14px' },
  itemActivo: { backgroundColor: 'rgba(255,255,255,0.15)', color: '#fff', borderLeft: '3px solid #fff' },
  footer: { marginTop: 'auto', padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' },
  usuario: { color: 'rgba(255,255,255,0.7)', fontSize: '12px', marginBottom: '10px' },
  cerrar: { width: '100%', padding: '8px', backgroundColor: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }
};

export default Sidebar;