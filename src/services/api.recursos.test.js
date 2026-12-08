import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { vehiculos, combustible, mantenimiento, catalogo, obtenerMetricasAdmin } from './api';

beforeEach(() => localStorage.setItem('token', 'demo'));
afterEach(() => { vi.unstubAllGlobals(); localStorage.clear(); });

it.each([
  [vehiculos, '/unidades'], [combustible, '/abastecimiento'],
  [mantenimiento, '/revisiones'], [catalogo, '/tarifario'],
])('usa los cuatro verbos con la máscara %s', async (api, ruta) => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ id: 7 }) });
  vi.stubGlobal('fetch', fetchMock);
  await api.listar();
  await api.detalle(7);
  await api.crear({ prueba: true });
  await api.editar(7, { prueba: false });
  fetchMock.mockResolvedValueOnce({ ok: true, status: 204 });
  await api.eliminar(7);
  const llamadas = fetchMock.mock.calls.map(([url, config]) => [url.split('/api/v1')[1], config.method]);
  expect(llamadas).toEqual([[ruta,'GET'],[`${ruta}/7`,'GET'],[ruta,'POST'],[`${ruta}/7`,'PUT'],[`${ruta}/7`,'DELETE']]);
  expect(fetchMock.mock.calls.every(([, config]) => config.headers.Authorization === 'Bearer demo')).toBe(true);
});

it('consulta indicadores mediante analítica', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ totalViajes: 2 }) });
  vi.stubGlobal('fetch', fetchMock);
  await expect(obtenerMetricasAdmin()).resolves.toEqual({ totalViajes: 2 });
  expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/analitica/indicadores'), expect.objectContaining({method:'GET'}));
});
