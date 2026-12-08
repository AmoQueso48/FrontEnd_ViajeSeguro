import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import RutaProtegida from './components/RutaProtegida';
import PortalLayout from './layouts/PortalLayout';
import PublicLayout from './layouts/PublicLayout';
import Inicio from './pages/publicas/Inicio';
import Login from './pages/publicas/Login';
import Registro from './pages/publicas/Registro';
import { ServiciosPublicos, Nosotros } from './pages/publicas/Informacion';
import AdminUsuarios from './pages/AdminUsuarios';
import ListaRecurso from './pages/admin/ListaRecurso';
import EditarRecurso from './pages/admin/EditarRecurso';
import Reportes from './pages/admin/Reportes';
import Incidencias from './pages/admin/Incidencias';
import Solicitar from './pages/cliente/Solicitar';
import Catalogo from './pages/cliente/Catalogo';
import NuevaIncidencia from './pages/conductor/NuevaIncidencia';
import ViajesLista from './pages/ViajesLista';
import ViajeDetalle from './pages/ViajeDetalle';
import Resumen, { Perfil } from './pages/Resumen';
function portal(rol) { return <RutaProtegida rol={rol}><PortalLayout rol={rol}/></RutaProtegida>; }
export default function App() {
    return <BrowserRouter><Routes>
    <Route element={<PublicLayout />}>
      <Route index element={<Inicio />}/>
          <Route path="servicios" element={<ServiciosPublicos />}/>
      <Route path="nosotros" element={<Nosotros />}/>
          <Route path="login" element={<Login />}/>
          <Route path="registro" element={<Registro />}/>
    </Route>
    <Route path="admin" element={portal('ADMIN')}>
      <Route index element={<Reportes resumen/>}/>
          <Route path="usuarios" element={<AdminUsuarios />}/>
      {['vehiculos', 'combustible', 'mantenimiento', 'servicios'].flatMap(tipo => [
            <Route key={tipo} path={tipo} element={<ListaRecurso tipo={tipo}/>}/>,
            <Route key={`${tipo}-nuevo`} path={`${tipo}/nuevo`} element={<EditarRecurso key={`${tipo}-nuevo`} tipo={tipo}/>}/>,
            <Route key={`${tipo}-editar`} path={`${tipo}/:id/editar`} element={<EditarRecurso key={`${tipo}-editar`} tipo={tipo}/>}/>,
        ])}
      <Route path="viajes" element={<ViajesLista rol="ADMIN"/>}/>
          <Route path="viajes/:id" element={<ViajeDetalle rol="ADMIN"/>}/>
      <Route path="asignaciones" element={<ViajesLista rol="ADMIN" asignaciones/>}/>
          <Route path="incidencias" element={<Incidencias />}/>
      <Route path="reportes" element={<Reportes />}/>
          <Route path="perfil" element={<Perfil />}/>
    </Route>
    <Route path="cliente" element={portal('CLIENTE')}>
      <Route index element={<Resumen rol="CLIENTE"/>}/>
          <Route path="solicitar" element={<Solicitar />}/>
      <Route path="viajes" element={<ViajesLista rol="CLIENTE"/>}/>
          <Route path="viajes/:id" element={<ViajeDetalle rol="CLIENTE"/>}/>
      <Route path="servicios" element={<Catalogo />}/>
          <Route path="perfil" element={<Perfil />}/>
    </Route>
    <Route path="conductor" element={portal('CONDUCTOR')}>
      <Route index element={<Resumen rol="CONDUCTOR"/>}/>
          <Route path="viajes" element={<ViajesLista rol="CONDUCTOR"/>}/>
      <Route path="viajes/:id" element={<ViajeDetalle rol="CONDUCTOR"/>}/>
          <Route path="incidencias/nueva" element={<NuevaIncidencia />}/>
          <Route path="perfil" element={<Perfil />}/>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></BrowserRouter>;
}
