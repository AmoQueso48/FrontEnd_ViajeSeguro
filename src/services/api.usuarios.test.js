import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { obtenerUsuarios, obtenerUsuario, crearUsuario, actualizarUsuario, eliminarUsuario } from './api';

function simularRespuesta(cuerpo, extra = {}) {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => cuerpo, ...extra });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

beforeEach(() => localStorage.setItem('token', 'tokenAdmin'));
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('administración de usuarios (alias /personas)', () => {
  it('GET: lista los usuarios enviando el token', async () => {
    const fetchMock = simularRespuesta([]);
    await obtenerUsuarios();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/personas'),
      expect.objectContaining({ method: 'GET', headers: expect.objectContaining({ Authorization: 'Bearer tokenAdmin' }) }),
    );
  });

  it('GET: pide el detalle de un usuario por id', async () => {
    const fetchMock = simularRespuesta({ id: 5 });
    await obtenerUsuario(5);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/personas/5'), expect.objectContaining({ method: 'GET' }));
  });

  it('POST: crea un usuario con el cuerpo en JSON', async () => {
    const datos = { nombreCompleto: 'Ana', email: 'ana@test.cl', password: 'secreto1', rol: 'CLIENTE' };
    const fetchMock = simularRespuesta({ id: 9 });
    await crearUsuario(datos);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/personas'),
      expect.objectContaining({ method: 'POST', body: JSON.stringify(datos) }),
    );
  });

  it('PUT: actualiza un usuario por id', async () => {
    const fetchMock = simularRespuesta({ id: 9 });
    await actualizarUsuario(9, { nombreCompleto: 'Ana Editada' });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/personas/9'),
      expect.objectContaining({ method: 'PUT', body: JSON.stringify({ nombreCompleto: 'Ana Editada' }) }),
    );
  });

  it('DELETE: elimina por id y acepta la respuesta 204 sin cuerpo', async () => {
    const fetchMock = simularRespuesta(undefined, { status: 204 });
    await expect(eliminarUsuario(9)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/personas/9'), expect.objectContaining({ method: 'DELETE' }));
  });

  it('muestra el mensaje que envía el servidor cuando hay un conflicto', async () => {
    simularRespuesta({ mensaje: 'El email ya está registrado' }, { ok: false, status: 409 });
    await expect(crearUsuario({})).rejects.toThrow('El email ya está registrado');
  });
});
