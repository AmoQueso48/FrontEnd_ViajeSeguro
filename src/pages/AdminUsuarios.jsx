import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Form, Modal, Table } from 'react-bootstrap';
import FormularioUsuario from '../components/FormularioUsuario';
import { ROLES } from '../utils/validarUsuario';
import {
  obtenerUsuarios, obtenerUsuario, crearUsuario, actualizarUsuario, eliminarUsuario, usuarioActual,
} from '../services/api';

const COLOR_ROL = { ADMIN: 'dark', CLIENTE: 'success', CONDUCTOR: 'info' };


export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('');

  const [formulario, setFormulario] = useState(null);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [aEliminar, setAEliminar] = useState(null);

  const emailActual = usuarioActual()?.email;
  const recargar = async () => {
    try {
      setUsuarios(await obtenerUsuarios());
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => {
    let activo = true;
    obtenerUsuarios()
      .then(lista => { if (activo) setUsuarios(lista); })
      .catch(e => { if (activo) setError(e.message); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, []);

  const abrirNuevo = () => {
    setErrorFormulario('');
    setFormulario({ usuario: null });
  };

  const abrirEdicion = async fila => {
    try {
      const detalle = await obtenerUsuario(fila.id);
      setErrorFormulario('');
      setFormulario({ usuario: detalle });
    } catch (e) {
      setError(e.message);
    }
  };

  const guardar = async datos => {
    setGuardando(true);
    setErrorFormulario('');
    try {
      if (formulario.usuario) {
        await actualizarUsuario(formulario.usuario.id, datos);
        setMensaje('Usuario actualizado correctamente');
      } else {
        await crearUsuario(datos);
        setMensaje('Usuario creado correctamente');
      }
      setFormulario(null);
      await recargar();
    } catch (e) {
      setErrorFormulario(e.message);
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminacion = async () => {
    try {
      await eliminarUsuario(aEliminar.id);
      setMensaje(`Usuario ${aEliminar.email} eliminado`);
      setError('');
      await recargar();
    } catch (e) {
      setError(e.message);
    } finally {
      setAEliminar(null);
    }
  };

  const visibles = usuarios.filter(u => {
    const texto = `${u.nombreCompleto} ${u.email}`.toLowerCase();
    return texto.includes(busqueda.toLowerCase()) && (filtroRol === '' || u.rol === filtroRol);
  });

  return (
    <div className="d-flex flex-column">
      <Form.Control type="search" aria-label="Buscar" placeholder="Buscar usuario" value={busqueda} onChange={e => setBusqueda(e.target.value)} className="mb-3" />

      <div className="mb-4">
        <div className="container">
          <h1 className="fw-bold mb-2">Usuarios del sistema</h1>
          <p className="lead m-0 opacity-75">Crea, edita y elimina las cuentas de clientes, conductores y administradores</p>
        </div>
      </div>

      <div className="flex-grow-1 pb-3">
        {mensaje && <Alert variant="success" dismissible onClose={() => setMensaje('')}>{mensaje}</Alert>}
        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

        <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
          <Form.Select aria-label="Filtrar por rol" value={filtroRol}
            onChange={e => setFiltroRol(e.target.value)} style={{ maxWidth: 220 }}>
            <option value="">Todos los roles</option>
            {ROLES.map(rol => <option key={rol} value={rol}>{rol}</option>)}
          </Form.Select>
          <Button variant="primary" onClick={abrirNuevo}>Nuevo usuario</Button>
        </div>

        {cargando ? <p>Cargando usuarios...</p> : (
          <Table striped hover responsive className="bg-white align-middle">
            <thead>
              <tr><th>Nombre</th><th>Email</th><th>Rol</th><th className="text-end">Acciones</th></tr>
            </thead>
            <tbody>
              {visibles.map(u => (
                <tr key={u.id}>
                  <td>{u.nombreCompleto}</td>
                  <td>{u.email}</td>
                  <td><Badge bg={COLOR_ROL[u.rol] ?? 'secondary'}>{u.rol}</Badge></td>
                  <td className="text-end">
                    <Button size="sm" variant="outline-primary" className="me-2"
                      aria-label={`Editar ${u.email}`} onClick={() => abrirEdicion(u)}>Editar</Button>
                    <Button size="sm" variant="outline-danger" aria-label={`Eliminar ${u.email}`}
                      disabled={u.email === emailActual} onClick={() => setAEliminar(u)}>Eliminar</Button>
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr><td colSpan={4} className="text-center text-muted">No hay usuarios que coincidan</td></tr>
              )}
            </tbody>
          </Table>
        )}
      </div>

      {formulario && (
        <FormularioUsuario
          usuario={formulario.usuario}
          esCuentaPropia={formulario.usuario?.email === emailActual}
          guardando={guardando}
          error={errorFormulario}
          onGuardar={guardar}
          onCerrar={() => setFormulario(null)}
        />
      )}

      <Modal show={!!aEliminar} onHide={() => setAEliminar(null)} animation={false} centered>
        <Modal.Header closeButton><Modal.Title>Eliminar usuario</Modal.Title></Modal.Header>
        <Modal.Body>¿Seguro que quieres eliminar a <strong>{aEliminar?.email}</strong>? Esta acción no se puede deshacer.</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setAEliminar(null)}>Cancelar</Button>
          <Button variant="danger" onClick={confirmarEliminacion}>Sí, eliminar</Button>
        </Modal.Footer>
      </Modal>


    </div>
  );
}
