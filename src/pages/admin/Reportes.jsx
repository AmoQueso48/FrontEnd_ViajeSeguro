import useConsulta from '../../hooks/useConsulta';
import EstadoConsulta from '../../components/EstadoConsulta';
import { obtenerMetricasAdmin } from '../../services/api';
const grupos = [
    ['Flota', [['totalVehiculos', 'Vehículos'], ['vehiculosDisponibles', 'Disponibles'], ['vehiculosEnRuta', 'En ruta'], ['vehiculosFueraServicio', 'Fuera de servicio'], ['utilizacionFlotaPct', 'Utilización (%)']]],
    ['Viajes', [['totalViajes', 'Viajes'], ['viajesPendientes', 'Pendientes'], ['viajesAsignados', 'Asignados'], ['viajesEnCurso', 'En curso'], ['viajesConRetraso', 'Con retraso'], ['viajesFinalizados', 'Finalizados'], ['viajesCancelados', 'Cancelados'], ['pasajerosTransportados', 'Pasajeros'], ['calificacionPromedio', 'Calificación promedio']]],
    ['Costos y novedades', [['costoCombustibleTotal', 'Combustible ($)'], ['litrosCombustibleTotal', 'Litros'], ['costoMantenimientoTotal', 'Mantenimiento ($)'], ['mantencionesProgramadas', 'Programadas'], ['mantencionesEnTaller', 'En taller'], ['mantencionesRealizadas', 'Realizadas'], ['novedadesAbiertas', 'Incidencias abiertas'], ['novedadesResueltas', 'Incidencias resueltas']]],
];
export default function Reportes({ resumen = false }) {
    const consulta = useConsulta(obtenerMetricasAdmin);
    const datos = consulta.datos ?? {};
    function exportar() {
        const filas = grupos.flatMap(([, items]) => items.map(([k, l]) => `${l};${datos[k] ?? ''}`));
        const url = URL.createObjectURL(new Blob(['\uFEFFIndicador;Valor\n' + filas.join('\n')], { type: 'text/csv;charset=utf-8' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'indicadores-viajeseguro.csv';
        a.click();
        URL.revokeObjectURL(url);
    }
    return <section>
      <div className="d-flex gap-2 justify-content-between flex-wrap mb-3">
        <h1 className="h2">{resumen ? 'Panel de control' : 'Reportes operativos'}</h1>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-primary" onClick={consulta.recargar}>Actualizar</button>
          {!resumen && <button className="btn btn-primary" disabled={!consulta.datos} onClick={exportar}>Exportar CSV</button>}
        </div>
      </div>
      <EstadoConsulta {...consulta}/>
    {consulta.datos && (resumen ? [['Resumen', [['totalViajes', 'Viajes'], ['vehiculosDisponibles', 'Vehículos disponibles'], ['novedadesAbiertas', 'Incidencias abiertas'], ['viajesPendientes', 'Solicitudes pendientes']]]] : grupos).map(([titulo, items]) => <section key={titulo} className="mb-4">
        <h2 className="h5">{titulo}</h2>
        <div className="row g-3">{items.map(([k, l]) => <div key={k} className="col-sm-6 col-xl-3"><div className="card p-3 h-100">
              <span className="text-secondary">{l}</span>
              <strong className="fs-3 pp-stat">{datos[k] == null ? '—' : Number(datos[k]).toLocaleString('es-CL', { maximumFractionDigits: 2 })}</strong>
            </div></div>)}</div>
      </section>)}
  </section>;
}
