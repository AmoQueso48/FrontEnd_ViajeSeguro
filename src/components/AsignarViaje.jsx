import { useState } from 'react';
import { obtenerConductores, obtenerVehiculosDisponibles, asignarViaje } from '../services/api';
import useConsulta from '../hooks/useConsulta';
import EstadoConsulta from './EstadoConsulta';
const cargar = () => Promise.all([obtenerVehiculosDisponibles(), obtenerConductores()]);
export default function AsignarViaje({ viaje, alGuardar }) {
    const consulta = useConsulta(cargar);
    const [vehiculo, setVehiculo] = useState('');
    const [conductor, setConductor] = useState('');
    const [error, setError] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const [unidades, conductores] = consulta.datos ?? [[], []];
    async function asignar(e) { e.preventDefault(); setOcupado(true); setError(''); try {
        await asignarViaje(viaje.id, { vehiculoId: Number(vehiculo), conductorId: Number(conductor) });
        await alGuardar();
    }
    catch (e) {
        setError(e.message);
    }
    finally {
        setOcupado(false);
    } }
    return <form className="card p-3 mb-3" onSubmit={asignar}>
      <h2 className="h5">Asignar recursos</h2>
      <EstadoConsulta {...consulta}/>
      {error && <p className="alert alert-danger">{error}</p>}
    <label htmlFor="unidad" className="form-label">Vehículo</label>
      <select id="unidad" className="form-select mb-3" required value={vehiculo} onChange={e => setVehiculo(e.target.value)}>
        <option value="">Selecciona</option>
        {unidades.filter(v => v.capacidad >= viaje.cantidadPasajeros && v.alertaMantenimiento !== 'VENCIDO').map(v => <option key={v.id} value={v.id}>{v.patente} · {v.modelo}</option>)}
      </select>
    <label htmlFor="chofer" className="form-label">Conductor</label>
      <select id="chofer" className="form-select mb-3" required value={conductor} onChange={e => setConductor(e.target.value)}>
        <option value="">Selecciona</option>
        {conductores.map(c => <option key={c.id} value={c.id}>{c.nombreCompleto}</option>)}
      </select>
    <button className="btn btn-primary" disabled={ocupado || consulta.cargando || !!consulta.error}>Confirmar asignación</button>
  </form>;
}
