import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerViaje, obtenerMisViajes, cancelarViaje, eliminarViaje, actualizarEstadoViaje, calificarViaje, editarViaje } from '../services/api';
import useConsulta from '../hooks/useConsulta';
import EstadoConsulta from '../components/EstadoConsulta';
import AsignarViaje from '../components/AsignarViaje';
import FormularioViaje from '../components/FormularioViaje';
export default function ViajeDetalle({ rol }) {
    const { id } = useParams();
    const navegar = useNavigate();
    const cargar = useCallback(async () => rol === 'ADMIN' ? obtenerViaje(id) : (await obtenerMisViajes()).find(v => String(v.id) === id), [rol, id]);
    const consulta = useConsulta(cargar);
    const viaje = consulta.datos;
    const [ocupado, setOcupado] = useState(false);
    const [editar, setEditar] = useState(false);
    const [nota, setNota] = useState('5');
    const base = `/${rol.toLowerCase()}/viajes`;
    async function ejecutar(fn) { setOcupado(true); consulta.setError(''); try {
        await fn();
        await consulta.recargar();
    }
    catch (e) {
        consulta.setError(e.message);
    }
    finally {
        setOcupado(false);
    } }
    if (!viaje)
        return <>
          <EstadoConsulta {...consulta}/>
          {!consulta.cargando && !consulta.error && <p>Viaje no encontrado o no autorizado.</p>}
          <Link to={base}>Volver</Link>
        </>;
    const pendiente = viaje.estado === 'PENDIENTE', activo = ['EN_CURSO', 'CON_RETRASO'].includes(viaje.estado);
    return <section>
      <Link to={base}>Volver a viajes</Link>
      <h1 className="h2 mt-3">Viaje #{viaje.id}</h1>
      <EstadoConsulta {...consulta}/>
    <div className="card p-4 mb-3">
        <h2 className="h5">{viaje.origen} → {viaje.destino}</h2>
        <p>Estado: <strong>{viaje.estado}</strong></p>
        <dl className="row mb-0">{[['Fecha', viaje.fechaHora?.replace('T', ' ')], ['Pasajeros', viaje.cantidadPasajeros], ['Servicio', viaje.tipoServicio], ['Kilómetros estimados', viaje.kmEstimados ?? 'Sin registro'], ['Costo estimado', viaje.costoTotal == null ? 'Sin registro' : Number(viaje.costoTotal).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' })], ['Vehículo', viaje.vehiculo?.patente], ['Conductor', viaje.conductor?.nombreCompleto], ['Calificación', viaje.calificacion]].map(([k, v]) => <div className="col-md-6 mb-2" key={k}>
            <dt>{k}</dt>
            <dd>{v ?? 'Sin asignar'}</dd>
          </div>)}</dl>
      </div>
    {rol === 'ADMIN' && pendiente && <>
        <AsignarViaje viaje={viaje} alGuardar={consulta.recargar}/>
        <button className="btn btn-outline-primary mb-3" onClick={() => setEditar(!editar)}>{editar ? 'Cerrar edición' : 'Editar solicitud'}</button>
        {editar && <FormularioViaje viaje={viaje} guardar={async (datos) => { await editarViaje(id, datos); setEditar(false); await consulta.recargar(); }}/>}
      </>}
    <div className="d-flex flex-wrap gap-2 my-3">
      {rol !== 'CONDUCTOR' && ['PENDIENTE', 'ASIGNADO'].includes(viaje.estado) && <button disabled={ocupado} className="btn btn-outline-danger" onClick={() => window.confirm('¿Cancelar el viaje?') && ejecutar(() => cancelarViaje(id))}>Cancelar viaje</button>}
      {rol === 'ADMIN' && pendiente && <button disabled={ocupado} className="btn btn-danger" onClick={() => window.confirm('¿Eliminar solicitud?') && ejecutar(async () => { await eliminarViaje(id); navegar(base); })}>Eliminar solicitud</button>}
      {rol !== 'CLIENTE' && viaje.estado === 'ASIGNADO' && <button disabled={ocupado} className="btn btn-primary" onClick={() => ejecutar(() => actualizarEstadoViaje(id, 'EN_CURSO'))}>Iniciar viaje</button>}
      {rol !== 'CLIENTE' && activo && <>{(viaje.estado === 'EN_CURSO' ? ['CON_RETRASO', 'FINALIZADO'] : ['EN_CURSO', 'FINALIZADO']).map(s => <button key={s} disabled={ocupado} className="btn btn-primary" onClick={() => ejecutar(() => actualizarEstadoViaje(id, s))}>{s === 'FINALIZADO' ? 'Finalizar viaje' : s === 'CON_RETRASO' ? 'Marcar retraso' : 'Reanudar viaje'}</button>)}</>}
      {rol === 'CONDUCTOR' && activo && <Link className="btn btn-outline-primary" to={`/conductor/incidencias/nueva?viaje=${id}`}>Reportar incidencia</Link>}
    </div>
    {rol === 'CLIENTE' && viaje.estado === 'FINALIZADO' && viaje.calificacion == null && <form className="card p-3" onSubmit={e => { e.preventDefault(); ejecutar(() => calificarViaje(id, Number(nota))); }}>
        <label htmlFor="nota">Califica el servicio</label>
        <select id="nota" className="form-select my-2" value={nota} onChange={e => setNota(e.target.value)}>{[1, 2, 3, 4, 5].map(n => <option key={n}>{n}</option>)}</select>
        <button className="btn btn-primary" disabled={ocupado}>Enviar calificación</button>
      </form>}
  </section>;
}
