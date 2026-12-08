import { vehiculos, combustible, mantenimiento, catalogo } from '../../services/api';
const campo = (nombre, etiqueta, tipo = 'text', opciones = {}) => ({ nombre, etiqueta, tipo, ...opciones });
const vehiculo = campo('vehiculoId', 'Vehículo', 'vehiculo');
const numero = (nombre, etiqueta, min = 0, step = 1, extra = {}) => campo(nombre, etiqueta, 'number', { min, step, ...extra });
const seleccion = (nombre, etiqueta, valores) => campo(nombre, etiqueta, 'select', { valores });
export const recursos = {
    vehiculos: {
        titulo: 'Vehículos', singular: 'vehículo', api: vehiculos,
        columnas: [['patente', 'Patente'], ['modelo', 'Modelo'], ['capacidad', 'Capacidad'], ['estado', 'Estado'], ['kilometraje', 'Kilometraje'], ['alertaMantenimiento', 'Alerta']],
        campos: [campo('patente', 'Patente'), campo('modelo', 'Modelo'), numero('capacidad', 'Capacidad', 1, 1, { max: 60 }),
            seleccion('estado', 'Estado', ['DISPONIBLE', 'FUERA_DE_SERVICIO']), numero('kilometraje', 'Kilometraje'), numero('proximoMantenimiento', 'Próxima revisión (km)', 1)],
        inicial: { estado: 'DISPONIBLE', kilometraje: 0, proximoMantenimiento: 10000 },
        puedeEditar: fila => fila.estado !== 'EN_RUTA',
    },
    combustible: {
        titulo: 'Combustible', singular: 'registro de combustible', api: combustible,
        columnas: [['vehiculo.patente', 'Vehículo'], ['fecha', 'Fecha'], ['litros', 'Litros'], ['costo', 'Costo ($)']],
        campos: [vehiculo, numero('litros', 'Litros', 0.01, 0.01), numero('costo', 'Costo ($)', 0.01, 0.01)], inicial: {},
    },
    mantenimiento: {
        titulo: 'Mantenimiento', singular: 'mantenimiento', api: mantenimiento,
        columnas: [['vehiculo.patente', 'Vehículo'], ['fecha', 'Fecha'], ['tipo', 'Tipo'], ['estado', 'Estado'], ['descripcion', 'Descripción'], ['costo', 'Costo ($)']],
        campos: [vehiculo, campo('fecha', 'Fecha', 'date'), campo('descripcion', 'Descripción', 'textarea', { maxLength: 500 }),
            seleccion('tipo', 'Tipo', ['PREVENTIVO', 'CORRECTIVO']), seleccion('estado', 'Estado', ['PROGRAMADO', 'EN_TALLER', 'REALIZADO']),
            numero('kilometraje', 'Kilometraje', 0, 1, { opcional: true }), numero('proximoMantenimiento', 'Próxima revisión (km)', 1, 1, { opcional: true }), numero('costo', 'Costo ($)', 0, 0.01, { opcional: true })],
        inicial: { tipo: 'PREVENTIVO', estado: 'PROGRAMADO' },
    },
    servicios: {
        titulo: 'Catálogo de servicios', singular: 'servicio', api: catalogo,
        columnas: [['codigo', 'Código'], ['nombre', 'Nombre'], ['precioBase', 'Precio base ($)'], ['precioPorKm', 'Precio/km ($)'], ['activo', 'Activo']],
        campos: [campo('codigo', 'Código', 'text', { pattern: 'SR[0-9]{3}' }), campo('nombre', 'Nombre'), campo('descripcion', 'Descripción', 'textarea', { maxLength: 500, opcional: true }),
            numero('precioBase', 'Precio base ($)', 0, 0.01), numero('precioPorKm', 'Precio por km ($)', 0, 0.01), campo('activo', 'Servicio activo', 'checkbox')], inicial: { activo: true },
    },
};
export function valorColumna(fila, ruta) {
    const valor = ruta.split('.').reduce((obj, clave) => obj?.[clave], fila);
    return typeof valor === 'boolean' ? (valor ? 'Sí' : 'No') : valor ?? '—';
}
