export default function EstadoConsulta({ cargando, error }) {
    return <>{cargando && <p role="status">Cargando...</p>}{error && <p role="alert" className="alert alert-danger">{error}</p>}</>;
}
