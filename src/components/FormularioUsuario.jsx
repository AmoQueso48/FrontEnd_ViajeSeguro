import { useState } from 'react';
import { Alert, Button, Form, Modal } from 'react-bootstrap';
import { ROLES, validarUsuario } from '../utils/validarUsuario';


export default function FormularioUsuario({ usuario, esCuentaPropia, guardando, error, onGuardar, onCerrar }) {
  const [datos, setDatos] = useState({
    nombreCompleto: usuario?.nombreCompleto ?? '',
    email: usuario?.email ?? '',
    password: '',
    rol: usuario?.rol ?? 'CLIENTE',
  });
  const [errores, setErrores] = useState({});

  const cambiar = campo => e => setDatos({ ...datos, [campo]: e.target.value });

  const enviar = e => {
    e.preventDefault();
    const encontrados = validarUsuario(datos, !usuario);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    const envio = {
      nombreCompleto: datos.nombreCompleto.trim(),
      email: datos.email.trim(),
      rol: datos.rol,
    };
    if (datos.password) envio.password = datos.password;
    onGuardar(envio);
  };

  return (
    <Modal show onHide={onCerrar} animation={false} centered>
      <Form onSubmit={enviar} noValidate>
        <Modal.Header closeButton>
          <Modal.Title>{usuario ? 'Editar usuario' : 'Nuevo usuario'}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <Form.Group className="mb-3" controlId="usuario-nombre">
            <Form.Label>Nombre completo</Form.Label>
            <Form.Control value={datos.nombreCompleto} onChange={cambiar('nombreCompleto')}
              isInvalid={!!errores.nombreCompleto} />
            <Form.Control.Feedback type="invalid">{errores.nombreCompleto}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="usuario-email">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" value={datos.email} onChange={cambiar('email')}
              isInvalid={!!errores.email} />
            <Form.Control.Feedback type="invalid">{errores.email}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="usuario-password">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control type="password" value={datos.password} onChange={cambiar('password')}
              isInvalid={!!errores.password} autoComplete="new-password" />
            <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
            <Form.Text muted>
              {usuario ? 'Déjala vacía para conservar la actual' : 'Entre 6 y 72 caracteres'}
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-1" controlId="usuario-rol">
            <Form.Label>Rol</Form.Label>
            <Form.Select value={datos.rol} onChange={cambiar('rol')}
              disabled={esCuentaPropia} isInvalid={!!errores.rol}>
              {ROLES.map(rol => <option key={rol} value={rol}>{rol}</option>)}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errores.rol}</Form.Control.Feedback>
            {esCuentaPropia && <Form.Text muted>No puedes cambiar tu propio rol</Form.Text>}
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onCerrar}>Cancelar</Button>
          <Button variant="primary" type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
