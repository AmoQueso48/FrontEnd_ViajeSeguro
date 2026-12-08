import useConsulta from '../../hooks/useConsulta';
import EstadoConsulta from '../../components/EstadoConsulta';
import { catalogo } from '../../services/api';
export default function Catalogo() {
    const consulta = useConsulta(catalogo.listar);
    return <section>
      <h1 className="h2">Catálogo de servicios</h1>
      <p className="text-secondary">Tarifas informativas. No constituyen un cobro automático de la reserva.</p>
      <EstadoConsulta {...consulta}/>
      <div className="row g-3">{(consulta.datos ?? []).filter(s => s.activo).map(s => <article key={s.id} className="col-md-6 col-xl-4"><div className="card p-4 h-100">
            <small>{s.codigo}</small>
            <h2 className="h5">{s.nombre}</h2>
            <p>{s.descripcion}</p>
            <p className="mb-1">Base: ${Number(s.precioBase).toLocaleString('es-CL')}</p>
            <p>Por km: ${Number(s.precioPorKm).toLocaleString('es-CL')}</p>
          </div></article>)}</div>
    </section>;
}
