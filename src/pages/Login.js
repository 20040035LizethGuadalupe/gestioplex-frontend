import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { login } from '../services/api';

const Login = () => {
  const { iniciarSesion } = useAuth();
  const [form, setForm] = useState({ correo: '', contrasena: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');
    try {
      const res = await login(form);
      iniciarSesion(res.data.token, res.data.usuario);
      window.location.href = '/dashboard';
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.titulo}>GestioPlex</h1>
        <p style={styles.subtitulo}>Lorplex · Sistema administrativo</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.campo}>
            <label style={styles.label}>Correo electrónico</label>
            <input
              type="email"
              name="correo"
              value={form.correo}
              onChange={handleChange}
              style={styles.input}
              placeholder=""
              required
            />
          </div>
          <div style={styles.campo}>
            <label style={styles.label}>Contraseña</label>
            <input
              type="password"
              name="contrasena"
              value={form.contrasena}
              onChange={handleChange}
              style={styles.input}
              placeholder=""
              required
            />
          </div>
          <button type="submit" style={styles.boton} disabled={cargando}>
            {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f2f5'
  },
  card: {
    backgroundColor: '#fff',
    padding: '40px',
    borderRadius: '12px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.1)',
    width: '360px'
  },
  titulo: {
    textAlign: 'center',
    fontSize: '24px',
    fontWeight: '600',
    color: '#1F4E79',
    margin: '0 0 4px'
  },
  subtitulo: {
    textAlign: 'center',
    fontSize: '13px',
    color: '#888',
    marginBottom: '28px'
  },
  campo: { marginBottom: '16px' },
  label: { display: 'block', fontSize: '13px', color: '#555', marginBottom: '6px' },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #ddd',
    fontSize: '14px',
    boxSizing: 'border-box',
    outline: 'none'
  },
  boton: {
    width: '100%',
    padding: '11px',
    backgroundColor: '#1F4E79',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    marginTop: '8px'
  },
  error: {
    backgroundColor: '#fff0f0',
    color: '#c0392b',
    padding: '10px',
    borderRadius: '8px',
    fontSize: '13px',
    marginBottom: '16px',
    textAlign: 'center'
  }
};

export default Login;