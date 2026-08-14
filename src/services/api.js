import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
  headers: {
    'ngrok-skip-browser-warning': 'true'
  }
});

// Agregar token automáticamente a cada request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const login = (datos) => API.post('/auth/login', datos);
export const registrar = (datos) => API.post('/auth/registrar', datos);

// Clientes
export const getClientes = () => API.get('/clientes');
export const getCliente = (id) => API.get(`/clientes/${id}`);
export const crearCliente = (datos) => API.post('/clientes', datos);
export const editarCliente = (id, datos) => API.put(`/clientes/${id}`, datos);
export const darDeBaja = (id) => API.patch(`/clientes/${id}/baja`);
export const buscarClientes = (q) => API.get(`/clientes/buscar?q=${q}`);

// Cotizaciones
export const getCotizaciones = () => API.get('/cotizaciones');
export const getCotizacion = (id) => API.get(`/cotizaciones/${id}`);
export const crearCotizacion = (datos) => API.post('/cotizaciones', datos);
export const actualizarEstatus = (id, estatus) => API.patch(`/cotizaciones/${id}/estatus`, { estatus });
export const duplicarCotizacion = (id) => API.post(`/cotizaciones/${id}/duplicar`);

// Ventas
export const getVentas = () => API.get('/ventas');
export const getVenta = (id) => API.get(`/ventas/${id}`);
export const ventaDirecta = (datos) => API.post('/ventas/directa', datos);
export const ventaDeCotizacion = (id) => API.post(`/ventas/cotizacion/${id}`);
export const getReporte = (inicio, fin) => API.get(`/ventas/reporte?inicio=${inicio}&fin=${fin}`);

export default API;