import { useEffect, useState } from 'react';
import { obtenerCombustible, registrarCombustible } from '../services/api';

export default function Combustible({ flota }) {
  const [registros, setRegistros] = useState([]);
  const [vehiculoId, setVehiculoId] = useState('');
  const [litros, setLitros] = useState('');
  const [costo, setCosto] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const cargar = async () => {
    try { setRegistros(await obtenerCombustible()); setError(''); }
    catch (e) { setError(e.message); }
  };
  useEffect(() => { cargar(); }, []);
  const guardar = async e => {
    e.preventDefault();
    setEnviando(true);
    try {
      await registrarCombustible({ vehiculoId: Number(vehiculoId), litros: Number(litros), costo: Number(costo) });
      setLitros(''); setCosto(''); await cargar();
    } catch (e) { setError(e.message); }
    finally { setEnviando(false); }
  };
  return <section className="card p-4 shadow-sm border-0 mt-4">
    <h4>Registro de combustible</h4>
    <p>Total registrado: {registros.reduce((s,r) => s + Number(r.litros), 0).toLocaleString('es-CL')} L · $ {registros.reduce((s,r) => s + Number(r.costo), 0).toLocaleString('es-CL')} CLP</p>
    {error && <div className="alert alert-danger">{error}</div>}
    <form className="row g-2 mb-3" onSubmit={guardar}>
      <div className="col-md-4"><label htmlFor="comb-veh">Vehículo</label><select id="comb-veh" className="form-select" required value={vehiculoId} onChange={e => setVehiculoId(e.target.value)}><option value="">Seleccionar</option>{flota.map(v => <option key={v.id} value={v.id}>{v.patente}</option>)}</select></div>
      <div className="col-md-3"><label htmlFor="comb-litros">Litros</label><input id="comb-litros" type="number" min="0.01" max="1000000" step="0.01" required className="form-control" value={litros} onChange={e => setLitros(e.target.value)} /></div>
      <div className="col-md-3"><label htmlFor="comb-costo">Costo CLP</label><input id="comb-costo" type="number" min="0.01" max="1000000000" step="0.01" required className="form-control" value={costo} onChange={e => setCosto(e.target.value)} /></div>
      <div className="col-md-2 align-self-end"><button className="btn btn-dark" disabled={enviando}>Registrar</button></div>
    </form>
    <div className="table-responsive"><table className="table table-sm"><thead><tr><th>Vehículo</th><th>Fecha</th><th>Litros</th><th>Costo CLP</th></tr></thead><tbody>{registros.map(r => <tr key={r.id}><td>{r.vehiculo.patente}</td><td>{new Date(r.fecha).toLocaleString('es-CL')}</td><td>{r.litros}</td><td>{r.costo}</td></tr>)}</tbody></table></div>
  </section>;
}
