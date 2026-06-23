import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SuperAdminLogin from './pages/SuperAdminLogin';
import SuperAdminDashboard from './pages/SuperAdminDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default redirect to super admin login */}
        <Route path="/" element={<Navigate to="/super-admin/login" replace />} />

        {/* Super Admin Routes */}
        <Route path="/super-admin/login" element={<SuperAdminLogin />} />
        <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />

        {/* 404 fallback */}
        <Route path="*" element={<Navigate to="/super-admin/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
