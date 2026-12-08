import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { cerrarSesion, usuarioActual } from '../services/api';
const menus = {
    ADMIN: [['', 'Resumen'], ['usuarios', 'Usuarios'], ['vehiculos', 'Vehículos'], ['servicios', 'Catálogo'], ['viajes', 'Viajes'], ['asignaciones', 'Asignaciones'], ['combustible', 'Combustible'], ['mantenimiento', 'Mantenimiento'], ['incidencias', 'Incidencias'], ['reportes', 'Reportes']],
    CLIENTE: [['', 'Resumen'], ['solicitar', 'Solicitar viaje'], ['viajes', 'Mis viajes'], ['servicios', 'Catálogo']],
    CONDUCTOR: [['', 'Resumen'], ['viajes', 'Órdenes de viaje'], ['incidencias/nueva', 'Reportar incidencia']],
};
export default function PortalLayout({ rol }) {
    const navegar = useNavigate();
    const base = `/${rol.toLowerCase()}`;
    return <div className="portal">
    <aside className="portal-menu">
      <NavLink to={base} className="marca"><img src="/icono.png" alt=""/> ViajeSeguro</NavLink>
      <p className="small text-white-50 mt-3">{rol}</p>
      <nav aria-label="Menú del portal">
        {[...menus[rol], ['perfil', 'Mi perfil']].map(([ruta, nombre]) => <NavLink key={ruta} end={!ruta} to={ruta ? `${base}/${ruta}` : base}>{nombre}</NavLink>)}
      </nav>
      <button className="btn btn-outline-light mt-4" onClick={() => { cerrarSesion(); navegar('/login', { replace: true }); }}>Cerrar sesión</button>
    </aside>
    <div className="portal-contenido">
      <header className="portal-barra">
            <span>Plataforma de transporte</span>
            <strong>{usuarioActual()?.nombreCompleto}</strong>
          </header>
      <main className="p-3 p-lg-4"><Outlet /></main>
      <footer className="px-4 py-3 text-secondary small">ViajeSeguro · Gestión de transporte</footer>
    </div>
  </div>;
}
