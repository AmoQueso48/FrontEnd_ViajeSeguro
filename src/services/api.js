const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
export function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
}
export function usuarioActual() {
    try {
        return JSON.parse(localStorage.getItem('usuario') || 'null');
    }
    catch {
        return null;
    }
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
            window.location.assign('/login');
        }
        const error = await res.json().catch(() => ({}));
        throw new Error(error.mensaje || error.message || `Error HTTP ${res.status}`);
    }
    return res.status === 204 ? undefined : res.json();
}
export async function loginUsuario(email, password, rol) {
    return guardarSesion(await peticion('/acceso/login', 'POST', { email, password, rol }, true));
}
export const registrarUsuario = usuario => peticion('/acceso/register', 'POST', usuario, true);
export async function verificarSesion() {
    const usuario = await peticion('/acceso/me');
    localStorage.setItem('usuario', JSON.stringify(usuario));
    return usuario;
}
export async function renovarSesion() { return guardarSesion(await peticion('/acceso/refresh', 'POST')); }
export const obtenerConductores = () => peticion('/acceso/conductores');
export const obtenerVehiculos = () => peticion('/unidades');
export const obtenerVehiculosDisponibles = () => peticion('/unidades/disponibles');
export const obtenerMetricasAdmin = () => peticion('/analitica/indicadores');
export const crearVehiculo = vehiculo => peticion('/unidades', 'POST', vehiculo);
export const actualizarVehiculo = (id, vehiculo) => peticion(`/unidades/${id}`, 'PUT', vehiculo);
export const eliminarVehiculo = id => peticion(`/unidades/${id}`, 'DELETE');
export const obtenerViajes = () => peticion('/reservas');
export const obtenerViajesPendientes = () => peticion('/reservas/pendientes');
export const obtenerMisViajes = () => peticion('/reservas/mis-viajes');
export const crearViaje = viaje => peticion('/reservas', 'POST', viaje);
export const asignarViaje = (id, asignacion) => peticion(`/reservas/${id}/asignar`, 'PUT', asignacion);
export const actualizarEstadoViaje = (id, estado) => peticion(`/reservas/${id}/estado`, 'PUT', { estado });
export const calificarViaje = (id, calificacion) => peticion(`/reservas/${id}/calificar`, 'PUT', { calificacion });
export const eliminarViaje = id => peticion(`/reservas/${id}`, 'DELETE');
export const obtenerNovedades = () => peticion('/alertas');
export const reportarNovedad = novedad => peticion('/alertas', 'POST', novedad);
export const cancelarViaje = id => peticion(`/reservas/${id}/cancelar`, 'PUT');
export const obtenerCombustible = () => peticion('/abastecimiento');
export const registrarCombustible = datos => peticion('/abastecimiento', 'POST', datos);
export const obtenerUsuarios = () => peticion('/personas');
export const obtenerUsuario = id => peticion(`/personas/${id}`);
export const crearUsuario = usuario => peticion('/personas', 'POST', usuario);
export const actualizarUsuario = (id, usuario) => peticion(`/personas/${id}`, 'PUT', usuario);
export const eliminarUsuario = id => peticion(`/personas/${id}`, 'DELETE');
export const obtenerViaje = id => peticion(`/reservas/${id}`);
export const editarViaje = (id, datos) => peticion(`/reservas/${id}`, 'PUT', datos);
export const resolverNovedad = (id, resolucion) => peticion(`/alertas/${id}/resolver`, 'PUT', { resolucion });
export const eliminarNovedad = id => peticion(`/alertas/${id}`, 'DELETE');
export function recurso(ruta) {
    return {
        listar: () => peticion(ruta),
        detalle: id => peticion(`${ruta}/${id}`),
        crear: datos => peticion(ruta, 'POST', datos),
        editar: (id, datos) => peticion(`${ruta}/${id}`, 'PUT', datos),
        eliminar: id => peticion(`${ruta}/${id}`, 'DELETE'),
    };
}
export const vehiculos = recurso('/unidades');
export const combustible = recurso('/abastecimiento');
export const mantenimiento = recurso('/revisiones');
export const catalogo = recurso('/tarifario');
