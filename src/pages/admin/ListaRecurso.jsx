import { useState } from 'react';
import { Link } from 'react-router-dom';
import useConsulta from '../../hooks/useConsulta';
import EstadoConsulta from '../../components/EstadoConsulta';
import { recursos, valorColumna } from './recursos';
export default function ListaRecurso({ tipo }) {
    const cfg = recursos[tipo];
    const consulta = useConsulta(cfg.api.listar);
    const [busqueda, setBusqueda] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const filas = (consulta.datos ?? []).filter(f => cfg.columnas.some(([k]) => String(valorColumna(f, k)).toLowerCase().includes(busqueda.toLowerCase())));
    async function eliminar(id) {
        if (!window.confirm(`¿Eliminar este ${cfg.singular}?`))
            return;
        setOcupado(true);
        setMensaje('');
        try {
            await cfg.api.eliminar(id);
            await consulta.recargar();
            setMensaje('Registro eliminado');
        }
        catch (e) {
            consulta.setError(e.message);
        }
        finally {
            setOcupado(false);
        }
    }
    return <section>
      <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
        <h1 className="h2">{cfg.titulo}</h1>
        <Link className="btn btn-primary" to="nuevo">Nuevo {cfg.singular}</Link>
      </div>
    <EstadoConsulta {...consulta}/>
      {mensaje && <p className="alert alert-success">{mensaje}</p>}
    <div className="tabla-panel">
        <input type="search" aria-label="Buscar registros" className="form-control mb-3" placeholder="Buscar..." value={busqueda} onChange={e => setBusqueda(e.target.value)}/>
      <div className="table-responsive">
            <table className="table align-middle">
              <thead><tr>
                  {cfg.columnas.map(([k, l]) => <th key={k}>{l}</th>)}
                  <th>Acciones</th>
                </tr></thead>
              <tbody>
        {filas.map(f => <tr key={f.id}>
                    {cfg.columnas.map(([k]) => <td key={k}>{valorColumna(f, k)}</td>)}
                    <td><div className="d-flex gap-2">
                        {(!cfg.puedeEditar || cfg.puedeEditar(f)) && <Link className="btn btn-sm btn-outline-primary" to={`${f.id}/editar`}>Editar</Link>}
                        <button disabled={ocupado} className="btn btn-sm btn-outline-danger" onClick={() => eliminar(f.id)}>Eliminar</button>
                      </div></td>
                  </tr>)}
      </tbody>
            </table>
            {!filas.length && !consulta.cargando && <p className="text-secondary">No hay registros.</p>}
          </div>
    </div>
    </section>;
}
