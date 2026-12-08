import { useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerViajes, obtenerMisViajes, obtenerViajesPendientes } from '../services/api';
import useConsulta from '../hooks/useConsulta';
import EstadoConsulta from '../components/EstadoConsulta';
export default function ViajesLista({ rol, asignaciones = false }) {
    const consulta = useConsulta(asignaciones ? obtenerViajesPendientes : rol === 'ADMIN' ? obtenerViajes : obtenerMisViajes);
    const [buscar, setBuscar] = useState('');
    const [estado, setEstado] = useState('');
    const base = `/${rol.toLowerCase()}/viajes`;
    const filas = (consulta.datos ?? []).filter(v => (!estado || v.estado === estado) && `${v.origen} ${v.destino}`.toLowerCase().includes(buscar.toLowerCase()));
    return <section>
      <h1 className="h2 mb-3">{asignaciones ? 'Asignaciones pendientes' : rol === 'ADMIN' ? 'Gestión de viajes' : rol === 'CONDUCTOR' ? 'Órdenes de viaje' : 'Mis viajes'}</h1>
      <EstadoConsulta {...consulta}/>
    <div className="tabla-panel">
        <div className="row g-2 mb-3">
          <div className="col-md"><input className="form-control" type="search" aria-label="Buscar viaje" placeholder="Origen o destino" value={buscar} onChange={e => setBuscar(e.target.value)}/></div>
          <div className="col-md"><select className="form-select" aria-label="Estado" value={estado} onChange={e => setEstado(e.target.value)}>
              <option value="">Todos los estados</option>
              {['PENDIENTE', 'ASIGNADO', 'EN_CURSO', 'CON_RETRASO', 'FINALIZADO', 'CANCELADO'].map(s => <option key={s}>{s}</option>)}
            </select></div>
        </div>
      <div className="table-responsive"><table className="table align-middle">
              <thead><tr>
                  <th>Ruta</th>
                  <th>Fecha</th>
                  <th>Pasajeros</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr></thead>
              <tbody>{filas.map(v => <tr key={v.id}>
                  <td>{v.origen} → {v.destino}</td>
                  <td>{v.fechaHora?.replace('T', ' ')}</td>
                  <td>{v.cantidadPasajeros}</td>
                  <td><span className="badge text-bg-secondary">{v.estado}</span></td>
                  <td><Link className="btn btn-sm btn-outline-primary" to={`${base}/${v.id}`}>{asignaciones ? 'Asignar' : 'Ver detalle'}</Link></td>
                </tr>)}</tbody>
            </table></div>
      {!filas.length && !consulta.cargando && <p>No hay viajes que coincidan.</p>}
    </div>
    </section>;
}
