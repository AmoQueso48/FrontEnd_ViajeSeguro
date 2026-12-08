import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { verificarSesion, renovarSesion } from '../services/api';
export default function RutaProtegida({ rol, children }) {
    const [estado, setEstado] = useState('cargando');
    useEffect(() => {
        let activo = true;
        if (!localStorage.getItem('token')) {
            setEstado('sinSesion');
            return;
        }
        verificarSesion().then(async (usuario) => {
            if (usuario.rol === rol)
                await renovarSesion();
            if (activo)
                setEstado(usuario.rol === rol ? 'autorizado' : 'denegado');
        }).catch(() => { if (activo)
            setEstado('sinSesion'); });
        const timer = setInterval(() => verificarSesion().then(usuario => { if (usuario.rol === rol)
            return renovarSesion(); if (activo)
            setEstado('denegado'); }).catch(() => { if (activo)
            setEstado('sinSesion'); }), 30 * 60 * 1000);
        return () => { activo = false; clearInterval(timer); };
    }, [rol]);
    if (estado === 'cargando')
        return <p className="p-4">Verificando sesión...</p>;
    if (estado === 'denegado')
        return <div className="p-4">
          <h2>Acceso denegado</h2>
          <a href="/">Volver al inicio</a>
        </div>;
    if (estado !== 'autorizado')
        return <Navigate to="/login" replace/>;
    return children;
}
