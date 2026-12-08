import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderConRouter } from '../test/utils';
import AdminUsuarios from './AdminUsuarios';
import * as api from '../services/api';

vi.mock('../services/api', async importOriginal => ({
  ...(await importOriginal()),
  obtenerUsuarios: vi.fn(),
  obtenerUsuario: vi.fn(),
  crearUsuario: vi.fn(),
  actualizarUsuario: vi.fn(),
  eliminarUsuario: vi.fn(),
  usuarioActual: vi.fn(),
}));

const ADMIN = { id: 1, nombreCompleto: 'Admin Flota', email: 'admin@test.cl', rol: 'ADMIN' };
const CLIENTE = { id: 2, nombreCompleto: 'Colegio Sur', email: 'cliente@test.cl', rol: 'CLIENTE' };
const CONDUCTOR = { id: 3, nombreCompleto: 'Carlos Pérez', email: 'conductor@test.cl', rol: 'CONDUCTOR' };

async function abrirPagina() {
  renderConRouter(<AdminUsuarios />);
  await screen.findByText('Colegio Sur');
  return userEvent.setup();
}

beforeEach(() => {
  vi.clearAllMocks();
  api.usuarioActual.mockReturnValue(ADMIN);
  api.obtenerUsuarios.mockResolvedValue([ADMIN, CLIENTE, CONDUCTOR]);
  api.obtenerUsuario.mockImplementation(async id => [ADMIN, CLIENTE, CONDUCTOR].find(u => u.id === id));
});

describe('AdminUsuarios', () => {
  it('GET: muestra los usuarios que entrega la API', async () => {
    await abrirPagina();
    expect(api.obtenerUsuarios).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Carlos Pérez')).toBeInTheDocument();
    expect(screen.getByText('conductor@test.cl')).toBeInTheDocument();
  });

  it('filtra la tabla por rol', async () => {
    const user = await abrirPagina();
    await user.selectOptions(screen.getByLabelText('Filtrar por rol'), 'CONDUCTOR');
    expect(screen.getByText('Carlos Pérez')).toBeInTheDocument();
    expect(screen.queryByText('Colegio Sur')).not.toBeInTheDocument();
  });

  it('no deja eliminar la propia cuenta', async () => {
    await abrirPagina();
    expect(screen.getByRole('button', { name: 'Eliminar admin@test.cl' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Eliminar cliente@test.cl' })).toBeEnabled();
  });

  it('POST: crea un usuario y vuelve a cargar la lista', async () => {
    api.crearUsuario.mockResolvedValue({ id: 4 });
    const user = await abrirPagina();

    await user.click(screen.getByRole('button', { name: 'Nuevo usuario' }));
    await user.type(screen.getByLabelText('Nombre completo'), 'Nuevo Conductor');
    await user.type(screen.getByLabelText('Email'), 'nuevo@test.cl');
    await user.type(screen.getByLabelText('Contraseña'), 'secreto1');
    await user.selectOptions(screen.getByLabelText('Rol'), 'CONDUCTOR');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(api.crearUsuario).toHaveBeenCalledWith({
      nombreCompleto: 'Nuevo Conductor', email: 'nuevo@test.cl', password: 'secreto1', rol: 'CONDUCTOR',
    });
    expect(await screen.findByText('Usuario creado correctamente')).toBeInTheDocument();
    expect(api.obtenerUsuarios).toHaveBeenCalledTimes(2);
  });

  it('valida el formulario antes de llamar a la API', async () => {
    const user = await abrirPagina();
    await user.click(screen.getByRole('button', { name: 'Nuevo usuario' }));
    await user.type(screen.getByLabelText('Email'), 'correo-malo');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('El email no es válido')).toBeInTheDocument();
    expect(screen.getByText('La contraseña es obligatoria')).toBeInTheDocument();
    expect(api.crearUsuario).not.toHaveBeenCalled();
  });

  it('PUT: edita un usuario y no envía la contraseña si queda vacía', async () => {
    api.actualizarUsuario.mockResolvedValue({ ...CLIENTE, nombreCompleto: 'Colegio Sur Editado' });
    const user = await abrirPagina();

    await user.click(screen.getByRole('button', { name: 'Editar cliente@test.cl' }));
    const campoNombre = await screen.findByLabelText('Nombre completo');
    expect(campoNombre).toHaveValue('Colegio Sur');
    await user.clear(campoNombre);
    await user.type(campoNombre, 'Colegio Sur Editado');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(api.obtenerUsuario).toHaveBeenCalledWith(2);
    expect(api.actualizarUsuario).toHaveBeenCalledWith(2, {
      nombreCompleto: 'Colegio Sur Editado', email: 'cliente@test.cl', rol: 'CLIENTE',
    });
    expect(await screen.findByText('Usuario actualizado correctamente')).toBeInTheDocument();
  });

  it('al editar tu propia cuenta no puedes cambiar tu rol', async () => {
    const user = await abrirPagina();
    await user.click(screen.getByRole('button', { name: 'Editar admin@test.cl' }));
    expect(await screen.findByLabelText('Rol')).toBeDisabled();
  });

  it('DELETE: pide confirmación y elimina el usuario', async () => {
    api.eliminarUsuario.mockResolvedValue(undefined);
    const user = await abrirPagina();

    await user.click(screen.getByRole('button', { name: 'Eliminar cliente@test.cl' }));
    expect(api.eliminarUsuario).not.toHaveBeenCalled();
    await user.click(await screen.findByRole('button', { name: 'Sí, eliminar' }));

    expect(api.eliminarUsuario).toHaveBeenCalledWith(2);
    expect(await screen.findByText('Usuario cliente@test.cl eliminado')).toBeInTheDocument();
  });

  it('muestra el error que devuelve el servidor al guardar', async () => {
    api.crearUsuario.mockRejectedValue(new Error('El email ya está registrado'));
    const user = await abrirPagina();

    await user.click(screen.getByRole('button', { name: 'Nuevo usuario' }));
    await user.type(screen.getByLabelText('Nombre completo'), 'Repetido');
    await user.type(screen.getByLabelText('Email'), 'cliente@test.cl');
    await user.type(screen.getByLabelText('Contraseña'), 'secreto1');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('El email ya está registrado')).toBeInTheDocument();
  });
});
