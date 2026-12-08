import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registrarUsuario } from '../../services/api';
import { validarUsuario } from '../../utils/validarUsuario';
export default function Registro() {
    const [datos, setDatos] = useState({ nombreCompleto: '', email: '', password: '', rol: 'CLIENTE' });
    const [confirmacion, setConfirmacion] = useState('');
    const [error, setError] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const navegar = useNavigate();
    async function guardar(e) {
        e.preventDefault();
        setError('');
        const errores = Object.values(validarUsuario(datos, true));
        if (datos.password !== confirmacion)
            errores.push('Las contraseñas no coinciden');
        if (errores.length)
            return setError(errores.join('. '));
        setOcupado(true);
        try {
            await registrarUsuario({ ...datos, nombreCompleto: datos.nombreCompleto.trim(), email: datos.email.trim() });
            navegar('/login');
        }
        catch (e) {
            setError(e.message);
        }
        finally {
            setOcupado(false);
        }
    }
    return <section className="auth-wrap"><form className="card p-4 auth-card" onSubmit={guardar}>
    <h1 className="h3">Registro de cliente</h1>
        {error && <p role="alert" className="alert alert-danger">{error}</p>}
    {[['nombreCompleto', 'Nombre completo', 'text', 'name'], ['email', 'Correo electrónico', 'email', 'email'], ['password', 'Contraseña', 'password', 'new-password']].map(([k, l, t, a]) => <div key={k} className="mb-3">
          <label htmlFor={k} className="form-label">{l}</label>
          <input id={k} type={t} autoComplete={a} required className="form-control" value={datos[k]} onChange={e => setDatos({ ...datos, [k]: e.target.value })}/>
        </div>)}
    <label htmlFor="confirmar" className="form-label">Confirmar contraseña</label>
        <input id="confirmar" className="form-control mb-3" type="password" autoComplete="new-password" required value={confirmacion} onChange={e => setConfirmacion(e.target.value)}/>
    <button className="btn btn-primary" disabled={ocupado}>Registrarse</button>
        <Link className="mt-3" to="/login">Volver al inicio de sesión</Link>
  </form></section>;
}
