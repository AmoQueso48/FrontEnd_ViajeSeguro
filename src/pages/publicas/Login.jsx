import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUsuario } from '../../services/api';
export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rol, setRol] = useState('CLIENTE');
    const [error, setError] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const navegar = useNavigate();
    async function ingresar(e) {
        e.preventDefault();
        setOcupado(true);
        setError('');
        try {
            const usuario = await loginUsuario(email.trim(), password, rol);
            navegar(`/${usuario.rol.toLowerCase()}`);
        }
        catch (e) {
            setError(e.message);
        }
        finally {
            setOcupado(false);
        }
    }
    return <section className="auth-wrap"><form className="card p-4 auth-card" onSubmit={ingresar}>
    <h1 className="h3">Iniciar sesión</h1>
    {error && <p role="alert" className="alert alert-danger">{error}</p>}
    <label htmlFor="email" className="form-label">Correo electrónico</label>
        <input id="email" type="email" autoComplete="username" required className="form-control mb-3" value={email} onChange={e => setEmail(e.target.value)}/>
    <label htmlFor="password" className="form-label">Contraseña</label>
        <input id="password" type="password" autoComplete="current-password" required className="form-control mb-3" value={password} onChange={e => setPassword(e.target.value)}/>
    <label htmlFor="rol" className="form-label">Perfil</label>
        <select id="rol" className="form-select mb-4" value={rol} onChange={e => setRol(e.target.value)}>{['CLIENTE', 'CONDUCTOR', 'ADMIN'].map(r => <option key={r}>{r}</option>)}</select>
    <button className="btn btn-primary" disabled={ocupado}>{ocupado ? 'Ingresando...' : 'Ingresar'}</button>
        <Link className="mt-3" to="/registro">Crear una cuenta</Link>
  </form></section>;
}
