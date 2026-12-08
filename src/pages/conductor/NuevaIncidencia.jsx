import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { obtenerMisViajes, reportarNovedad } from '../../services/api';
import useConsulta from '../../hooks/useConsulta';
import EstadoConsulta from '../../components/EstadoConsulta';
export default function NuevaIncidencia() {
    const [params] = useSearchParams();
    const navegar = useNavigate();
    const consulta = useConsulta(obtenerMisViajes);
    const [id, setId] = useState(params.get('viaje') ?? '');
    const [tipo, setTipo] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const [error, setError] = useState('');
    const viajes = (consulta.datos ?? []).filter(v => ['EN_CURSO', 'CON_RETRASO'].includes(v.estado));
    async function guardar(e) { e.preventDefault(); setOcupado(true); setError(''); try {
        await reportarNovedad({ viajeId: Number(id), tipoNovedad: tipo.trim(), descripcion: descripcion.trim() });
        navegar(`/conductor/viajes/${id}`);
    }
    catch (e) {
        setError(e.message);
    }
    finally {
        setOcupado(false);
    } }
    return <section>
      <h1 className="h2">Reportar incidencia</h1>
      <EstadoConsulta {...consulta}/>
      {error && <p className="alert alert-danger">{error}</p>}
      <form className="card p-4" onSubmit={guardar}>
    <label htmlFor="viaje" className="form-label">Viaje activo</label>
        <select id="viaje" required className="form-select mb-3" value={id} onChange={e => setId(e.target.value)}>
          <option value="">Selecciona</option>
          {viajes.map(v => <option key={v.id} value={v.id}>{v.origen} → {v.destino}</option>)}
        </select>
    <label htmlFor="tipo" className="form-label">Tipo de incidencia</label>
        <input id="tipo" required className="form-control mb-3" value={tipo} onChange={e => setTipo(e.target.value)}/>
    <label htmlFor="descripcion" className="form-label">Descripción</label>
        <textarea id="descripcion" required maxLength={500} className="form-control mb-3" rows={4} value={descripcion} onChange={e => setDescripcion(e.target.value)}/>
    <button className="btn btn-primary" disabled={ocupado || !viajes.some(v => String(v.id) === id)}>Enviar reporte</button>
  </form>
    </section>;
}
