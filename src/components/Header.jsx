import { cerrarSesion, usuarioActual } from '../services/api';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Button, Container, Form, Nav, Navbar, NavDropdown } from 'react-bootstrap';

export default function Header({ busqueda = "", onBuscar }) {
  const navigate = useNavigate();
  const rol = usuarioActual()?.rol;

  return (
    <Navbar expand="lg" data-bs-theme="dark" className="pp-nav">
      <Container fluid>
        <Navbar.Brand as={Link} to={rol ? `/${rol.toLowerCase()}` : "/"}>
          <img src="/icono.png" alt="" className="pp-logo" />
          Viaje Seguro
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="menu-principal" />

        <Navbar.Collapse id="menu-principal">
          <Nav className="me-auto">
            {rol === "CLIENTE" && <Nav.Link as={NavLink} to="/cliente">Clientes</Nav.Link>}
            {rol === "CONDUCTOR" && <Nav.Link as={NavLink} to="/conductor">Conductores</Nav.Link>}
            {rol === "ADMIN" && <Nav.Link as={NavLink} to="/admin">Administración</Nav.Link>}
            <NavDropdown title="Atención al cliente" id="menu-atencion">
              <NavDropdown.Item href="#preguntas-frecuentes">Preguntas frecuentes</NavDropdown.Item>
              <NavDropdown.Item href="#contacto">Contacto</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item href="#reclamos">Reclamos</NavDropdown.Item>
            </NavDropdown>
          </Nav>

          <div className="d-flex flex-column flex-lg-row gap-2 mt-3 mt-lg-0">
            <Button variant="outline-danger" onClick={() => { cerrarSesion(); navigate('/', { replace: true }); }}>
              Cerrar sesión
            </Button>

            {onBuscar && <Form className="d-flex gap-2" role="search" onSubmit={(e) => e.preventDefault()}>
              <Form.Control type="search" placeholder="Buscar" aria-label="Buscar" value={busqueda} onChange={e => onBuscar(e.target.value)} />
              <Button variant="outline-success" type="button" onClick={() => onBuscar('')}>Limpiar</Button>
            </Form>}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}