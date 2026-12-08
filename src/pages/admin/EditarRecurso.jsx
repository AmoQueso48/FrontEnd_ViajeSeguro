import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { vehiculos } from '../../services/api';
import CampoFormulario from '../../components/CampoFormulario';
import { recursos } from './recursos';
export default function EditarRecurso({ tipo }) {
    const cfg = recursos[tipo];
    const { id } = useParams();
    const navegar = useNavigate();
    const [datos, setDatos] = useState(cfg.inicial);
    const [unidades, setUnidades] = useState([]);
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(true);
    const [listo, setListo] = useState(false);
    const [ocupado, setOcupado] = useState(false);
    useEffect(() => {
        let activo = true;
        setCargando(true);
        setListo(false);
        setError('');
        Promise.all([id ? cfg.api.detalle(id) : Promise.resolve(cfg.inicial), cfg.campos.some(c => c.tipo === 'vehiculo') ? vehiculos.listar() : Promise.resolve([])])
            .then(([fila, lista]) => { if (activo) {
            setDatos({ ...fila, vehiculoId: fila.vehiculo?.id ?? fila.vehiculoId });
            setUnidades(lista);
            setListo(!cfg.puedeEditar || cfg.puedeEditar(fila));
        } })
            .catch(e => { if (activo)
            setError(e.message); }).finally(() => { if (activo)
            setCargando(false); });
        return () => { activo = false; };
    }, [cfg, id]);
    async function guardar(e) {
        e.preventDefault();
        setError('');
        setOcupado(true);
        const cuerpo = Object.fromEntries(cfg.campos.map(c => {
            const v = datos[c.nombre];
            return [c.nombre, ['number', 'vehiculo'].includes(c.tipo) ? (v === '' || v == null ? null : Number(v)) : c.tipo === 'checkbox' ? !!v : v ?? ''];
        }));
        try {
            if (id)
                await cfg.api.editar(id, cuerpo);
            else
                await cfg.api.crear(cuerpo);
            navegar(`/admin/${tipo}`);
        }
        catch (e) {
            setError(e.message);
        }
        finally {
            setOcupado(false);
        }
    }
    return <section>
      <h1 className="h2">{id ? 'Editar' : 'Crear'} {cfg.singular}</h1>
    {error && <p role="alert" className="alert alert-danger">{error}</p>}
      {cargando && <p>Cargando...</p>}
    {!cargando && !listo && !error && <p className="alert alert-warning">Este registro no se puede editar en su estado actual.</p>}
    {!cargando && listo && <form className="card p-4" onSubmit={guardar}>
        {cfg.campos.map(c => <CampoFormulario key={c.nombre} campo={c} valor={datos[c.nombre]} vehiculos={unidades} cambiar={(k, v) => setDatos(a => ({ ...a, [k]: v }))}/>)}
        <div className="d-flex gap-2">
          <button className="btn btn-primary" disabled={ocupado}>Guardar</button>
          <Link className="btn btn-outline-secondary" to={`/admin/${tipo}`}>Cancelar</Link>
        </div>
      </form>}
    {!listo && <Link to={`/admin/${tipo}`}>Volver al listado</Link>}
  </section>;
}
