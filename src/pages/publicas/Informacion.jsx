import { Link } from 'react-router-dom';
export function ServiciosPublicos() {
    return <section className="container py-5">
      <h1>Nuestros servicios</h1>
      <div className="row g-3 mt-3">{['Transporte escolar', 'Transporte turístico', 'Transporte corporativo', 'Servicio especial'].map(nombre => <article key={nombre} className="col-md-6"><div className="card p-4">
            <h2 className="h4">{nombre}</h2>
            <Link to="/login">Consultar catálogo y tarifas</Link>
          </div></article>)}</div>
    </section>;
}
export function Nosotros() {
    return <section className="container py-5">
      <h1>Sobre ViajeSeguro</h1>
      <p>Plataforma de gestión de transporte escolar, turístico, corporativo y especial. Conecta clientes, conductores y administración para coordinar cada traslado.</p>
      <Link to="/servicios">Conoce nuestros servicios</Link>
    </section>;
}
