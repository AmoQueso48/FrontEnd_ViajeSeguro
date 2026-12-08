import { Link } from 'react-router-dom';
import useConsulta from '../hooks/useConsulta';
import EstadoConsulta from '../components/EstadoConsulta';
import { obtenerMisViajes, usuarioActual } from '../services/api';
export default function Resumen({ rol }) {
    const consulta = useConsulta(obtenerMisViajes);
    const viajes = consulta.datos ?? [];
    const base = `/${rol.toLowerCase()}`;
    return <section>
      <h1 className="h2">Hola, {usuarioActual()?.nombreCompleto}</h1>
      <p>Resumen de tus viajes.</p>
      <EstadoConsulta {...consulta}/>
      <div className="row g-3 mb-4">{[['Total', viajes.length], ['Activos', viajes.filter(v => ['ASIGNADO', 'EN_CURSO', 'CON_RETRASO'].includes(v.estado)).length], ['Finalizados', viajes.filter(v => v.estado === 'FINALIZADO').length]].map(([l, n]) => <div key={l} className="col-md-4"><div className="card p-3">
            <span>{l}</span>
            <strong className="fs-2 pp-stat">{consulta.datos ? n : '—'}</strong>
          </div></div>)}</div>
      <Link className="btn btn-primary me-2" to={`${base}/viajes`}>Ver viajes</Link>
      {rol === 'CLIENTE' && <Link className="btn btn-outline-primary" to={`${base}/solicitar`}>Solicitar viaje</Link>}
    </section>;
}
export function Perfil() { const u = usuarioActual(); return <section>
  <h1 className="h2">Mi perfil</h1>
  <div className="card p-4"><dl>
      <dt>Nombre</dt>
      <dd>{u?.nombreCompleto}</dd>
      <dt>Correo</dt>
      <dd>{u?.email}</dd>
      <dt>Rol</dt>
      <dd>{u?.rol}</dd>
    </dl></div>
</section>; }
