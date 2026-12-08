import { useState } from 'react';
import { obtenerNovedades, resolverNovedad, eliminarNovedad } from '../../services/api';
import useConsulta from '../../hooks/useConsulta';
import EstadoConsulta from '../../components/EstadoConsulta';
export default function Incidencias() {
    const consulta = useConsulta(obtenerNovedades);
    const [seleccion, setSeleccion] = useState(null);
    const [resolucion, setResolucion] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const [filtro, setFiltro] = useState('');
    async function ejecutar(fn) { setOcupado(true); consulta.setError(''); try {
        await fn();
        setSeleccion(null);
        setResolucion('');
        await consulta.recargar();
    }
    catch (e) {
        consulta.setError(e.message);
    }
    finally {
        setOcupado(false);
    } }
    return <section>
      <h1 className="h2">Gestión de incidencias</h1>
      <EstadoConsulta {...consulta}/>
      <label htmlFor="filtro" className="form-label">Estado</label>
      <select id="filtro" className="form-select mb-3" value={filtro} onChange={e => setFiltro(e.target.value)}>
        <option value="">Todas</option>
        <option>ABIERTA</option>
        <option>RESUELTA</option>
      </select>
    <div className="row g-3">{(consulta.datos ?? []).filter(n => !filtro || n.estado === filtro).map(n => <article key={n.id} className="col-lg-6"><div className="card p-3 h-100">
            <h2 className="h5">{n.tipoNovedad} · #{n.id}</h2>
            <p>Viaje #{n.viaje?.id} · {n.estado}</p>
            <p>{n.descripcion}</p>
            {n.resolucion && <p>
              <strong>Resolución:</strong> {n.resolucion}
            </p>}
            <div className="d-flex gap-2">
              {n.estado === 'ABIERTA' && <button className="btn btn-primary" onClick={() => { setSeleccion(n.id); setResolucion(''); }}>Resolver</button>}
              <button className="btn btn-outline-danger" disabled={ocupado} onClick={() => window.confirm('¿Eliminar incidencia?') && ejecutar(() => eliminarNovedad(n.id))}>Eliminar</button>
            </div>
            {seleccion === n.id && <form className="mt-3" onSubmit={e => { e.preventDefault(); ejecutar(() => resolverNovedad(n.id, resolucion.trim())); }}>
              <label htmlFor={`res-${n.id}`}>Resolución</label>
              <textarea id={`res-${n.id}`} className="form-control my-2" required maxLength={500} value={resolucion} onChange={e => setResolucion(e.target.value)}/>
              <button disabled={ocupado} className="btn btn-primary">Confirmar</button>
            </form>}
          </div></article>)}</div>
    {!consulta.cargando && !(consulta.datos ?? []).length && <p>No hay incidencias.</p>}
  </section>;
}
