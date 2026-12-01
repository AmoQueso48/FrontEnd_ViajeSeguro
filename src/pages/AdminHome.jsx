import { useState, useEffect } from 'react';
import Header from '../components/Header';
import imagenViaje from '../assets/viaje.jpg';
import Footer from '../components/Footer';
import Combustible from '../components/Combustible';
import {
  obtenerMetricasAdmin, obtenerViajes,
  obtenerConductores, actualizarVehiculo,
  obtenerViajesPendientes,
  obtenerVehiculosDisponibles,
  obtenerVehiculos,
  crearVehiculo,
  eliminarVehiculo,
  asignarViaje,
  obtenerNovedades,
} from '../services/api';

const METRICAS_INICIALES = { utilizacionFlota: 0, viajesConRetraso: 0, viajesFinalizados: 0, viajesPendientes: 0, pasajerosTransportados: 0, vehiculosFueraServicio: 0 };

export default function AdminHome() {
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('');
  const [todosViajes, setTodosViajes] = useState([]);
  const [editando, setEditando] = useState(null);
  const [kilometraje, setKilometraje] = useState('');
  const [proximoMantenimiento, setProximoMantenimiento] = useState('');
  const [estadoVehiculo, setEstadoVehiculo] = useState('DISPONIBLE');
  const [viaje, setViaje] = useState('');
  const [vehiculo, setVehiculo] = useState('');
  const [conductor, setConductor] = useState('');

  const [metricas, setMetricas] = useState(METRICAS_INICIALES);
  const [viajesPendientes, setViajesPendientes] = useState([]);
  const [vehiculosDisponibles, setVehiculosDisponibles] = useState([]);
  const [flotaCompleta, setFlotaCompleta] = useState([]);
  const [novedades, setNovedades] = useState([]);
  const [conductores, setConductores] = useState([]);
  const [errorCarga, setErrorCarga] = useState('');
  const [usandoBackend, setUsandoBackend] = useState(false);

  const [patente, setPatente] = useState('');
  const [modelo, setModelo] = useState('');
  const [capacidad, setCapacidad] = useState('');

  const cargarDatosPanel = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const [dataMetricas, dataPendientes, dataDisponibles, dataFlota, dataNovedades, dataConductores, dataViajes] =
        await Promise.all([
          obtenerMetricasAdmin(),
          obtenerViajesPendientes(),
          obtenerVehiculosDisponibles(),
          obtenerVehiculos(),
          obtenerNovedades(),
          obtenerConductores(),
          obtenerViajes(),
        ]);

      setConductores(dataConductores);
      setTodosViajes(dataViajes);
      setErrorCarga('');
      setUsandoBackend(true);

      if (dataMetricas && typeof dataMetricas.utilizacionFlota === 'number') {
        setMetricas(dataMetricas);
      }
      if (Array.isArray(dataPendientes)) {
        setViajesPendientes(dataPendientes);
      }
      if (Array.isArray(dataDisponibles)) {
        setVehiculosDisponibles(
          dataDisponibles.map((v) => ({
            id: String(v.id),
            label: `${v.patente} · ${v.modelo} (${v.capacidad} pax)`,
          }))
        );
      }
      if (Array.isArray(dataFlota)) {
        setFlotaCompleta(dataFlota);
      }
      if (Array.isArray(dataNovedades)) {
        setNovedades(dataNovedades);
      }
    } catch (error) {
      setUsandoBackend(false);
      setErrorCarga('No se pudo cargar el panel: ' + error.message);
    }
  };

  useEffect(() => {
    cargarDatosPanel();
  }, []);

  const handleAsignar = async (e) => {
    e.preventDefault();

    if (!viaje || !vehiculo || !conductor) {
      alert('Error: Debes seleccionar un viaje, un vehículo y un conductor.');
      return;
    }

    if (!usandoBackend) { alert('Backend no disponible'); return; }
    {
      try {
        const conductorIdNum = Number(conductor);
        await asignarViaje(Number(viaje), {
          vehiculoId: Number(vehiculo),
          conductorId: conductorIdNum,
        });
        await cargarDatosPanel();
      } catch (error) {
        console.error('Error al asignar en backend:', error);
        alert(error.message);
        return;
      }
    }

    alert('Vehículo y conductor asignados correctamente al viaje!');

    setViaje('');
    setVehiculo('');
    setConductor('');
  };

  const limpiarVehiculo = () => {
    setEditando(null); setPatente(''); setModelo(''); setCapacidad('');
    setKilometraje(''); setProximoMantenimiento(''); setEstadoVehiculo('DISPONIBLE');
  };
  const editar = v => {
    setEditando(v.id); setPatente(v.patente); setModelo(v.modelo); setCapacidad(v.capacidad);
    setKilometraje(v.kilometraje ?? ''); setProximoMantenimiento(v.proximoMantenimiento ?? ''); setEstadoVehiculo(v.estado);
  };
  const handleCrearVehiculo = async e => {
    e.preventDefault();
    if (!patente.trim() || !modelo.trim() || !capacidad) return;
    if ((kilometraje === '') !== (proximoMantenimiento === '')) { alert('Completa ambos kilometrajes o deja ambos vacíos'); return; }
    const datos = { patente: patente.trim().toUpperCase(), modelo: modelo.trim(), capacidad: Number(capacidad), estado: estadoVehiculo,
      kilometraje: kilometraje === '' ? null : Number(kilometraje), proximoMantenimiento: proximoMantenimiento === '' ? null : Number(proximoMantenimiento) };
    try {
      if (editando !== null) await actualizarVehiculo(editando, datos);
      else await crearVehiculo(datos);
      limpiarVehiculo(); await cargarDatosPanel(); alert('Vehículo guardado correctamente.');
    } catch (error) { alert(error.message); }
  };

  const handleEliminarVehiculo = async (id) => {
    try {
      await eliminarVehiculo(id);
      cargarDatosPanel();
    } catch (error) {
      console.error('Error al eliminar vehículo:', error);
      alert(error.message);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">

      <Header busqueda={busqueda} onBuscar={v => { setBusqueda(v); setViaje(''); }} />
      {errorCarga && <div className="alert alert-danger">{errorCarga} <button onClick={cargarDatosPanel}>Reintentar</button></div>}

      <div className="pp-hero mb-4">
        <div className="container">
          <h1 className="fw-bold mb-2">Panel de administración</h1>
          <p className="lead m-0 opacity-75">
            Visión general de la operación: uso de la flota, estado de los vehículos y asignación de recursos
          </p>
        </div>
      </div>

      <div className="container flex-grow-1 pb-5">

        <div className="row g-3 mb-5">
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3">
              <h2 className="display-5 fw-bold pp-stat mb-1">{metricas.utilizacionFlota}%</h2>
              <span className="text-muted small">Utilización actual de la flota</span>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3">
              <h2 className="display-5 fw-bold pp-stat mb-1">{metricas.viajesConRetraso}%</h2>
              <span className="text-muted small">Viajes con retraso</span>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3">
              <h2 className="display-5 fw-bold pp-stat mb-1">{metricas.viajesFinalizados}</h2>
              <span className="text-muted small">Viajes finalizados</span>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-3">
              <h2 className="display-5 fw-bold pp-stat mb-1">{metricas.vehiculosFueraServicio}%</h2>
              <span className="text-muted small">Vehículos fuera de servicio</span>
            </div>
          </div>
        </div>

        <div className="row g-4 align-items-center mb-5">

          <div className="col-lg-6">
            <div className="card p-4 shadow-sm pp-card-accent">
              <h3 className="mb-4 fw-bold">Asignar vehículo y conductor</h3>

              <form onSubmit={handleAsignar}>
                <div className="mb-3">
                  <label htmlFor="asignar-viaje" className="form-label text-muted small fw-bold">
                    Viaje pendiente
                  </label>
                  <select
                    id="asignar-viaje"
                    className="form-select"
                    value={viaje}
                    onChange={(e) => setViaje(e.target.value)}
                  >
                    <option value="">Selecciona un viaje solicitado</option>
                    {viajesPendientes.filter(v => `${v.origen} ${v.destino}`.toLowerCase().includes(busqueda.trim().toLowerCase())).map((v) => (
                      <option key={v.id} value={String(v.id)}>
                        {v.origen} ➔ {v.destino}{' '}
                        {v.hora
                          ? `(${v.hora})`
                          : v.fechaHora
                          ? `(${new Date(v.fechaHora).toLocaleString('es-CL')})`
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <label htmlFor="asignar-vehiculo" className="form-label text-muted small fw-bold">
                      Vehículo disponible
                    </label>
                    <select
                      id="asignar-vehiculo"
                      className="form-select"
                      value={vehiculo}
                      onChange={(e) => setVehiculo(e.target.value)}
                    >
                      <option value="">Selecciona un vehículo</option>
                      {vehiculosDisponibles.map((bus) => (
                        <option key={bus.id} value={bus.id}>
                          {bus.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="asignar-conductor" className="form-label text-muted small fw-bold">
                      Conductor
                    </label>
                    <select
                      id="asignar-conductor"
                      className="form-select"
                      value={conductor}
                      onChange={(e) => setConductor(e.target.value)}
                    >
                      <option value="">Selecciona un conductor</option>
                      {conductores.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombreCompleto}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary px-4 mt-2 shadow-sm">
                  Asignar
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card shadow-sm border-0 overflow-hidden">
              <img
                src={imagenViaje}
                alt="Bus de transporte"
                className="card-img-top object-fit-cover"
                style={{ height: '360px' }}
              />
            </div>
          </div>
        </div>

        {usandoBackend && (
          <div className="row g-4">

            <div className="col-lg-7">
              <div className="card p-4 shadow-sm border-0 h-100">
                <h4 className="fw-bold mb-3">Gestión de Flota</h4>

                <p className="small text-muted">Mantenimiento: próximo a 1.000 km o menos; vencido al alcanzar el kilometraje programado. Sin datos si no está configurado.</p>
                <form onSubmit={handleCrearVehiculo} className="row g-2 mb-3">
                  <div className="col-sm-3">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Patente (CD5678)"
                      value={patente}
                      onChange={(e) => setPatente(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-sm-4">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Modelo (Ej: Volvo B11R)"
                      value={modelo}
                      onChange={(e) => setModelo(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-sm-3">
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      placeholder="Capacidad"
                      min="1"
                      max="60"
                      value={capacidad}
                      onChange={(e) => setCapacidad(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-sm-2">
                    <button type="submit" className="btn btn-dark btn-sm w-100">
                      {editando !== null ? 'Guardar' : 'Agregar'}
                    </button>
                  </div>
                  <div className="col-md-4"><label htmlFor="km">Kilometraje actual</label><input id="km" type="number" className="form-control form-control-sm" min="0" max="2147483647" step="1" value={kilometraje} onChange={e => setKilometraje(e.target.value)} /></div>
                  <div className="col-md-4"><label htmlFor="prox-km">Próximo mantenimiento (km)</label><input id="prox-km" type="number" className="form-control form-control-sm" min="1" max="2147483647" step="1" value={proximoMantenimiento} onChange={e => setProximoMantenimiento(e.target.value)} /></div>
                  <div className="col-md-4"><label htmlFor="estado-vehiculo">Disponibilidad</label><select id="estado-vehiculo" className="form-select form-select-sm" value={estadoVehiculo} onChange={e => setEstadoVehiculo(e.target.value)}><option>DISPONIBLE</option><option>FUERA_DE_SERVICIO</option></select></div>
                  {editando !== null && <button className="btn btn-secondary btn-sm" type="button" onClick={limpiarVehiculo}>Cancelar edición</button>}
                </form>
                <label htmlFor="filtro-flota">Filtrar flota</label>
                <select id="filtro-flota" className="form-select form-select-sm mb-3" value={filtro} onChange={e => setFiltro(e.target.value)}><option value="">Todos</option>{['DISPONIBLE','EN_RUTA','FUERA_DE_SERVICIO'].map(e => <option key={e}>{e}</option>)}</select>
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Patente</th>
                        <th>Modelo</th>
                        <th>Cap.</th>
                        <th>Estado</th><th>Mantenimiento</th>
                        <th className="text-end">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {flotaCompleta.filter(v => (!filtro || v.estado === filtro) && `${v.patente} ${v.modelo}`.toLowerCase().includes(busqueda.trim().toLowerCase())).map((v) => (
                        <tr key={v.id}>
                          <td className="fw-bold">{v.patente}</td>
                          <td>{v.modelo}</td>
                          <td>{v.capacidad}</td>
                          <td>
                            <span
                              className={`badge ${
                                v.estado === 'DISPONIBLE'
                                  ? 'bg-success'
                                  : v.estado === 'EN_RUTA'
                                  ? 'bg-primary'
                                  : 'bg-secondary'
                              }`}
                            >
                              {v.estado}
                            </span>
                          </td>
                          <td><small>{v.kilometraje ?? '—'} / {v.proximoMantenimiento ?? '—'} km</small><br /><span className={`badge ${v.alertaMantenimiento === 'VENCIDO' ? 'bg-danger' : v.alertaMantenimiento === 'PROXIMO' ? 'bg-warning text-dark' : 'bg-secondary'}`}>{v.alertaMantenimiento}</span></td>
                          <td className="text-end">
                            <button type="button" className="btn btn-outline-primary btn-sm me-1" disabled={v.estado === 'EN_RUTA'} onClick={() => editar(v)}>Editar</button>
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => handleEliminarVehiculo(v.id)}
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="card p-4 shadow-sm border-0 h-100">
                <h4 className="fw-bold mb-3">Novedades Reportadas</h4>
                {novedades.length === 0 ? (
                  <p className="text-muted small mb-0">No hay incidencias reportadas por conductores.</p>
                ) : (
                  <ul className="list-group list-group-flush">
                    {novedades.map((n) => (
                      <li key={n.id} className="list-group-item px-0">
                        <div className="d-flex justify-content-between">
                          <span className="badge bg-danger">{n.tipoNovedad}</span>
                          <small className="text-muted">
                            {new Date(n.fechaReporte).toLocaleString('es-CL')}
                          </small>
                        </div>
                        <p className="mb-1 mt-1 small">{n.descripcion}</p>
                        {n.viaje && (
                          <small className="text-muted">
                            Ruta: {n.viaje.origen} → {n.viaje.destino}
                          </small>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
        {usandoBackend && <>
          <section className="card p-4 shadow-sm border-0 mt-4">
            <h4>Reporte operativo</h4>
            <p>Viajes pendientes: {metricas.viajesPendientes} · Finalizados: {metricas.viajesFinalizados} · Pasajeros en viajes finalizados: {metricas.pasajerosTransportados}</p>
            <div className="table-responsive"><table className="table table-sm"><thead><tr><th>Conductor</th><th>Viajes finalizados</th><th>Pasajeros</th></tr></thead><tbody>{conductores.map(c => {
              const finalizados = todosViajes.filter(v => v.conductor?.id === c.id && v.estado === 'FINALIZADO');
              return <tr key={c.id}><td>{c.nombreCompleto}</td><td>{finalizados.length}</td><td>{finalizados.reduce((sum,v) => sum + v.cantidadPasajeros, 0)}</td></tr>;
            })}</tbody></table></div>
          </section>
          <Combustible flota={flotaCompleta} />
        </>}
      </div>

      <Footer />
    </div>
  );
}