import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import RutaProtegida from './components/RutaProtegida';
import Login from './pages/Login';
import ClienteHome from './pages/ClienteHome';
import ConductorHome from './pages/ConductorHome';
import AdminHome from './pages/AdminHome';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/cliente" element={<RutaProtegida rol="CLIENTE"><ClienteHome /></RutaProtegida>} />
        <Route path="/conductor" element={<RutaProtegida rol="CONDUCTOR"><ConductorHome /></RutaProtegida>} />
        <Route path="/admin" element={<RutaProtegida rol="ADMIN"><AdminHome /></RutaProtegida>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
