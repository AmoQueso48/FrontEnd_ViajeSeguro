const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

export function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
}
export function usuarioActual() {
  try { return JSON.parse(localStorage.getItem('usuario') || 'null'); }
  catch { return null; }
}
function guardarSesion(data) {
  const { token, ...usuario } = data;
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
  return usuario;
}
async function peticion(ruta, method = 'GET', body, publica = false) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}${ruta}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(!publica && token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) {
    if (res.status === 401 && !publica) {
      cerrarSesion();
      window.location.assign('/');
    }
    const error = await res.json().catch(() => ({}));
    throw new Error(error.mensaje || error.message || `Error HTTP ${res.status}`);
  }
  return res.status === 204 ? undefined : res.json();
}
export async function loginUsuario(email, password, rol) {
  return guardarSesion(await peticion('/auth/login', 'POST', { email, password, rol }, true));
}
export const registrarUsuario = usuario => peticion('/auth/register', 'POST', usuario, true);
export async function verificarSesion() {
  const usuario = await peticion('/auth/me');
  localStorage.setItem('usuario', JSON.stringify(usuario));
  return usuario;
}
export async function renovarSesion() { return guardarSesion(await peticion('/auth/refresh', 'POST')); }
export const obtenerConductores = () => peticion('/auth/conductores');
export const obtenerVehiculos = () => peticion('/vehiculos');
export const obtenerVehiculosDisponibles = () => peticion('/vehiculos/disponibles');
export const obtenerMetricasAdmin = () => peticion('/vehiculos/metricas');
export const crearVehiculo = vehiculo => peticion('/vehiculos', 'POST', vehiculo);
export const actualizarVehiculo = (id, vehiculo) => peticion(`/vehiculos/${id}`, 'PUT', vehiculo);
export const eliminarVehiculo = id => peticion(`/vehiculos/${id}`, 'DELETE');
export const obtenerViajes = () => peticion('/viajes');
export const obtenerViajesPendientes = () => peticion('/viajes/pendientes');
export const obtenerMisViajes = () => peticion('/viajes/mis-viajes');
export const crearViaje = viaje => peticion('/viajes', 'POST', viaje);
export const asignarViaje = (id, asignacion) => peticion(`/viajes/${id}/asignar`, 'PUT', asignacion);
export const actualizarEstadoViaje = (id, estado) => peticion(`/viajes/${id}/estado`, 'PUT', { estado });
export const calificarViaje = (id, calificacion) => peticion(`/viajes/${id}/calificar`, 'PUT', { calificacion });
export const eliminarViaje = id => peticion(`/viajes/${id}`, 'DELETE');
export const obtenerNovedades = () => peticion('/novedades');
export const reportarNovedad = novedad => peticion('/novedades', 'POST', novedad);

export const cancelarViaje = id => peticion(`/viajes/${id}/cancelar`, 'PUT');
export const obtenerCombustible = () => peticion('/vehiculos/combustible');
export const registrarCombustible = datos => peticion('/vehiculos/combustible', 'POST', datos);
