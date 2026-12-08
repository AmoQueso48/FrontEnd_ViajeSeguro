import { describe, expect, it } from 'vitest';
import { validarUsuario } from './validarUsuario';

const valido = { nombreCompleto: 'Ana Pérez', email: 'ana@test.cl', password: 'secreto1', rol: 'CLIENTE' };

describe('validarUsuario', () => {
  it('no marca errores cuando los datos son correctos', () => {
    expect(validarUsuario(valido, true)).toEqual({});
  });

  it('exige nombre y email', () => {
    const errores = validarUsuario({ ...valido, nombreCompleto: '  ', email: '' }, true);
    expect(errores.nombreCompleto).toBe('El nombre es obligatorio');
    expect(errores.email).toBe('El email es obligatorio');
  });

  it('rechaza un email sin dominio', () => {
    expect(validarUsuario({ ...valido, email: 'ana@test' }, true).email).toBe('El email no es válido');
  });

  it('exige contraseña al crear pero no al editar', () => {
    const sinClave = { ...valido, password: '' };
    expect(validarUsuario(sinClave, true).password).toBe('La contraseña es obligatoria');
    expect(validarUsuario(sinClave, false).password).toBeUndefined();
  });

  it('rechaza una contraseña demasiado corta', () => {
    expect(validarUsuario({ ...valido, password: '123' }, true).password).toMatch(/entre 6 y 72/);
  });

  it('solo acepta los roles del sistema', () => {
    expect(validarUsuario({ ...valido, rol: 'SUPERHEROE' }, true).rol).toBe('Selecciona un rol válido');
  });
});
