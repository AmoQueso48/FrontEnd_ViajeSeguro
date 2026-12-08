const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const ROLES = ['ADMIN', 'CLIENTE', 'CONDUCTOR'];
export function validarUsuario(datos, esNuevo) {
    const errores = {};
    const nombre = datos.nombreCompleto.trim();
    const email = datos.email.trim();
    if (!nombre)
        errores.nombreCompleto = 'El nombre es obligatorio';
    else if (nombre.length > 100)
        errores.nombreCompleto = 'El nombre no puede superar los 100 caracteres';
    if (!email)
        errores.email = 'El email es obligatorio';
    else if (!EMAIL.test(email))
        errores.email = 'El email no es válido';
    const hayClave = datos.password.length > 0;
    if (esNuevo && !hayClave) {
        errores.password = 'La contraseña es obligatoria';
    }
    else if (hayClave && (datos.password.length < 6 || datos.password.length > 72)) {
        errores.password = 'La contraseña debe tener entre 6 y 72 caracteres';
    }
    if (!ROLES.includes(datos.rol))
        errores.rol = 'Selecciona un rol válido';
    return errores;
}
