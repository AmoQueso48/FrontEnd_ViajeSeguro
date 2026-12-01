import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { loginUsuario, cerrarSesion, obtenerMisViajes, registrarUsuario, cancelarViaje, registrarCombustible } from './api';
beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());
it('guarda la sesión y luego la elimina', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ok:true, json:async()=>({token:'test',rol:'CLIENTE',id:1})}));
  await loginUsuario('cliente@test.cl','123456','CLIENTE');
  expect(localStorage.getItem('token')).toBe('test');
  expect(JSON.parse(localStorage.getItem('usuario')).rol).toBe('CLIENTE');
  cerrarSesion(); expect(localStorage.getItem('token')).toBeNull();
});
it('envía el token y consulta solo mis viajes', async () => {
  localStorage.setItem('token','test');
  const fetchMock=vi.fn().mockResolvedValue({ok:true,json:async()=>[]}); vi.stubGlobal('fetch',fetchMock);
  await obtenerMisViajes();
  expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/api/v1/viajes/mis-viajes'),expect.objectContaining({headers:expect.objectContaining({Authorization:'Bearer test'})}));
});
it('registro usa la ruta register', async () => {
  const fetchMock=vi.fn().mockResolvedValue({ok:true,json:async()=>({rol:'CLIENTE'})}); vi.stubGlobal('fetch',fetchMock);
  await registrarUsuario({email:'demo@test.cl'});
  expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/auth/register'),expect.objectContaining({method:'POST'}));
});
it('no presenta un 403 como éxito', async () => {
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:false,status:403,json:async()=>({})}));
  await expect(obtenerMisViajes()).rejects.toThrow('403');
});

it('cancela una solicitud mediante PUT autenticado', async () => {
  localStorage.setItem('token', 'test');
  const mock = vi.fn().mockResolvedValue({ok:true, json:async()=>({estado:'CANCELADO'})});
  vi.stubGlobal('fetch', mock);
  await cancelarViaje(7);
  expect(mock).toHaveBeenCalledWith(expect.stringContaining('/viajes/7/cancelar'), expect.objectContaining({method:'PUT', headers:expect.objectContaining({Authorization:'Bearer test'})}));
});
it('envía litros y costo al registrar combustible', async () => {
  const datos = {vehiculoId: 1, litros: 30, costo: 30000};
  const mock = vi.fn().mockResolvedValue({ok:true, json:async()=>datos});
  vi.stubGlobal('fetch', mock);
  await registrarCombustible(datos);
  expect(mock).toHaveBeenCalledWith(expect.stringContaining('/vehiculos/combustible'), expect.objectContaining({method:'POST', body: JSON.stringify(datos)}));
});
