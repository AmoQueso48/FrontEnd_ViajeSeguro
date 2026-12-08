import { Link } from 'react-router-dom';
import hero from '../../assets/hero.png';
export default function Inicio() {
    return <>
      <section className="inicio-hero" style={{ backgroundImage: `linear-gradient(90deg, #102a43ee, #102a4355), url(${hero})` }}><div className="container py-5">
          <p className="text-uppercase small">Transporte de pasajeros</p>
          <h1>Tu próximo viaje empieza aquí</h1>
          <p className="lead">Solicita traslados, consulta tus reservas y conoce nuestros servicios.</p>
          <Link className="btn btn-light me-2" to="/login">Solicitar viaje</Link>
          <Link className="btn btn-outline-light" to="/servicios">Ver servicios</Link>
        </div></section>
      <section className="container py-5">
        <h2>Cómo funciona</h2>
        <div className="row g-3 mt-2">{[['1. Solicita', 'Indica el origen, destino, fecha y pasajeros.'], ['2. Coordina', 'El equipo asigna un vehículo y conductor.'], ['3. Viaja', 'Consulta el estado de tu solicitud y califica el traslado.']].map(([t, d]) => <article key={t} className="col-md-4"><div className="card p-4 h-100">
              <h3 className="h5">{t}</h3>
              <p>{d}</p>
            </div></article>)}</div>
      </section>
    </>;
}
