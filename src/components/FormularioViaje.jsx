import { useState } from 'react';
import { catalogo } from '../services/api';
import useConsulta from '../hooks/useConsulta';
import EstadoConsulta from './EstadoConsulta';

const inicial = {
    origen: '',
    destino: '',
    cantidadPasajeros: 1,
    tipoServicio: '',
    fechaHora: '',
    kmEstimados: ''
};

export default function FormularioViaje({ viaje, guardar }) {
    const [datos, setDatos] = useState(viaje ? {
        ...inicial,
        ...viaje,
        fechaHora: viaje.fechaHora?.slice(0, 16),
        kmEstimados: viaje.kmEstimados ?? ''
    } : inicial);

    const [error, setError] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const consulta = useConsulta(catalogo.listar);
    const servicios = (consulta.datos ?? []).filter(s => s.activo);

    function cambiar(e) {
        setDatos(d => ({ ...d, [e.target.name]: e.target.value }));
    }

    async function enviar(e) {
        e.preventDefault();
        setError('');

        if (datos.origen.trim().toLowerCase() === datos.destino.trim().toLowerCase())
            return setError('Origen y destino deben ser distintos');

        if (new Date(datos.fechaHora) <= new Date())
            return setError('Selecciona una fecha futura');

        const km = Number(datos.kmEstimados);

        if (!Number.isFinite(km) || km < 0.1)
            return setError('Ingresa una distancia de al menos 0.1 km');

        setOcupado(true);

        try {
            await guardar({
                origen: datos.origen.trim(),
                destino: datos.destino.trim(),
                cantidadPasajeros: Number(datos.cantidadPasajeros),
                tipoServicio: datos.tipoServicio,
                fechaHora: datos.fechaHora,
                kmEstimados: km
            });
        }
        catch (e) {
            setError(e.message);
        }
        finally {
            setOcupado(false);
        }
    }

    return <form className="card p-4" onSubmit={enviar}>
        <EstadoConsulta {...consulta}/>

        {error && <p className="alert alert-danger" role="alert">{error}</p>}

        {[
            ['origen', 'Origen', 'text'],
            ['destino', 'Destino', 'text'],
            ['cantidadPasajeros', 'Pasajeros', 'number'],
            ['kmEstimados', 'Kilómetros estimados', 'number'],
            ['fechaHora', 'Fecha y hora', 'datetime-local']
        ].map(([k, l, t]) => <div key={k} className="mb-3">
            <label htmlFor={k} className="form-label">{l}</label>
            <input
                id={k}
                name={k}
                required
                type={t}
                min={k === 'kmEstimados' ? 0.1 : k === 'cantidadPasajeros' ? 1 : undefined}
                max={k === 'cantidadPasajeros' ? 50 : undefined}
                step={k === 'kmEstimados' ? 0.1 : undefined}
                className="form-control"
                value={datos[k]}
                onChange={cambiar}
            />
        </div>)}

        <label htmlFor="tipoServicio" className="form-label">Tipo de servicio</label>
        <select
            id="tipoServicio"
            name="tipoServicio"
            required
            className="form-select mb-3"
            value={datos.tipoServicio}
            onChange={cambiar}
        >
            <option value="">Selecciona</option>
            {servicios.map(s => <option key={s.id} value={s.codigo}>{s.nombre}</option>)}
        </select>

        <button
            className="btn btn-primary"
            disabled={ocupado || consulta.cargando || !!consulta.error}
        >
            Guardar solicitud
        </button>
    </form>;
}