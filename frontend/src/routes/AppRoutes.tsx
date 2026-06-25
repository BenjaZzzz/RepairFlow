import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../modules/auth/pages/LoginPage';
import DashboardPage from '../modules/dashboard/pages/DashboardPage';
import EquiposPage from '../modules/equipos/pages/EquiposPage';
import MainLayout from '../layout/MainLayout';
import ProtectedRoute from './ProtectedRoute';
import ReparacionesPage from '../modules/reparaciones/pages/ReparacionesPage';
import ClientesPage from '../modules/clientes/pages/ClientesPage';
import InventarioPage from '../modules/inventario/pages/InventarioPage';
import ReportesPage from '../modules/reportes/pages/ReportesPage';
import FacturacionPage from '../modules/facturacion/pages/FacturacionPage';
import ConfiguracionPage from '../modules/configuracion/pages/ConfiguracionPage';
import TecnicosPage from '../modules/tecnicos/pages/TecnicosPage';

function GuestRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token');
  if (token) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />

        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="equipos" element={<EquiposPage />} />
          <Route path="reparaciones" element={<ReparacionesPage />} />
          <Route path="clientes" element={<ClientesPage />} />
          <Route path="inventario" element={<InventarioPage />} />
          <Route path="reportes" element={<ReportesPage />} />
          <Route path="facturacion" element={<FacturacionPage />} />
          <Route path="configuracion" element={<ConfiguracionPage />} />
          <Route path="tecnicos" element={<TecnicosPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}