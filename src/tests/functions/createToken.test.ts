import { createToken } from '../../lib/auth/jwt';

describe('probar que funciona con los datos a utilizar', () => {
  test('no lanza error con datos validos', () => {
    expect(createToken(['user'], 5, '24h')).toBeDefined();
  });

  test('no lanza errores con datos validos mas complejos', () => {
    expect(createToken(['user', 'admin'], 10, '100h')).toBeDefined();
  });
});

describe('createToken type checks', () => {
  test('acepta scope como string[]', () => {
    const token = createToken(['user'], 10, '24h');
    expect(typeof token).toBe('string');
  });
  test('rechaza objeto en el primer parámetro (type test)', () => {
    // @ts-expect-error primer parámetro debe ser string[] | undefined
    createToken({ scope: 'user' }, 10, 24);
    // Este expect es solo para que Jest tenga una aserción runtime
    expect(true).toBe(true);
  });
});
