import { useEffect, useState, useCallback } from 'react';
export default function useConsulta(cargar) {
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(true);
    const recargar = useCallback(async () => {
        setCargando(true);
        setError('');
        try {
            setDatos(await cargar());
        }
        catch (e) {
            setError(e.message);
        }
        finally {
            setCargando(false);
        }
    }, [cargar]);
    useEffect(() => { recargar(); }, [recargar]);
    return { datos, error, cargando, recargar, setError };
}
