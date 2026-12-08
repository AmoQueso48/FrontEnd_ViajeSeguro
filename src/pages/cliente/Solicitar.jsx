import { useNavigate } from 'react-router-dom';
import FormularioViaje from '../../components/FormularioViaje';
import { crearViaje } from '../../services/api';
export default function Solicitar() {
    const navegar = useNavigate();
    return <section>
      <h1 className="h2">Solicitar viaje</h1>
      <FormularioViaje guardar={async (datos) => { const viaje = await crearViaje(datos); navegar(`/cliente/viajes/${viaje.id}`); }}/>
    </section>;
}
