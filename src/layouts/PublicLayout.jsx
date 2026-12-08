import { Link, Outlet } from 'react-router-dom';
import Footer from '../components/Footer';
export default function PublicLayout() {
    return <>
      <header className="public-nav">
        <Link className="marca" to="/"><img src="/icono.png" alt=""/> ViajeSeguro</Link>
        <nav aria-label="Navegación pública">
          <Link to="/servicios">Servicios</Link>
          <Link to="/nosotros">Nosotros</Link>
          <Link to="/login">Ingresar</Link>
          <Link className="btn btn-light" to="/registro">Registrarse</Link>
        </nav>
      </header>
      <main className="flex-grow-1"><Outlet /></main>
      <Footer />
    </>;
}
