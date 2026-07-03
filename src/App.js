import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes.jsx';
import Cotizaciones from './pages/Cotizaciones.jsx';
import Ventas from './pages/Ventas.jsx';

const RutaProtegida = ({ children }) => {
  const { usuario, cargando } = useAuth();
  if (cargando) return <div>Cargando...</div>;
  return usuario ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={
            <RutaProtegida>
              <Dashboard />
            </RutaProtegida>
          } />
          <Route path="/clientes" element={
            <RutaProtegida>
              <Clientes />
            </RutaProtegida>
          } />
          <Route path="/cotizaciones" element={
            <RutaProtegida>
              <Cotizaciones />
            </RutaProtegida>
          } />
          <Route path="/ventas" element={
            <RutaProtegida>
              <Ventas />
            </RutaProtegida>
          } />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;