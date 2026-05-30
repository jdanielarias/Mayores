import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout      from './components/Layout';
import OfflineIndicator from './components/OfflineIndicator';
import Login       from './pages/Login';
import Dashboard   from './pages/Dashboard';
import ListaCasos  from './pages/casos/ListaCasos';
import NuevoCaso   from './pages/casos/NuevoCaso';
import DetalleCaso from './pages/casos/DetalleCaso';
import Personas    from './pages/Personas';
import Usuarios    from './pages/Usuarios';
import Calendario  from './pages/Calendario';
import NotFound    from './pages/NotFound';

function RaizRedireccion() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

export default function App() {
  return (
    <>
    <Routes>
      {/* Pública */}
      <Route path="/"      element={<RaizRedireccion />} />
      <Route path="/login" element={<Login />} />

      {/* Privadas — envueltas en Layout con sidebar */}
      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/casos"     element={<ListaCasos />} />
        <Route
          path="/casos/nuevo"
          element={
            <PrivateRoute roles={['admin', 'mayor', 'secretario']}>
              <NuevoCaso />
            </PrivateRoute>
          }
        />
        <Route path="/casos/:id" element={<DetalleCaso />} />
        <Route path="/personas"    element={<Personas />} />
        <Route path="/calendario" element={<Calendario />} />
        <Route
          path="/usuarios"
          element={
            <PrivateRoute roles={['admin']}>
              <Usuarios />
            </PrivateRoute>
          }
        />
      </Route>

      {/* Página 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
    <OfflineIndicator />
    </>
  );
}
