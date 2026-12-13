import { describe, expect, it } from 'vitest';
import { ErrorHttp } from '../src/errores.js';
import { calcularTotal, siguienteEstado, validarCambioDeEstado, validarConsultaProductos, validarItems, validarProducto } from '../src/reglas.js';

function statusDe(fn: () => unknown): number | undefined {
  try {
    fn();
  } catch (error) {
    if (error instanceof ErrorHttp) return error.status;
  }
  return undefined;
}

describe('estados del pedido', () => {
  it('avanza en orden', () => {
    expect(siguienteEstado('recibido')).toBe('preparado');
    expect(siguienteEstado('preparado')).toBe('entregado');
    expect(siguienteEstado('entregado')).toBeNull();
  });

  it('acepta solo el estado siguiente', () => {
    expect(validarCambioDeEstado('recibido', 'preparado')).toBe('preparado');
  });

  it.each([
    ['recibido', 'entregado'], // saltear
    ['entregado', 'recibido'], // retroceder
    ['preparado', 'preparado'], // quedarse igual
    ['entregado', 'entregado'],
    ['recibido', 'cancelado'], // no existe
    ['recibido', undefined],
  ] as const)('de %s a %s → 400', (actual, nuevo) => {
    expect(statusDe(() => validarCambioDeEstado(actual, nuevo))).toBe(400);
  });
});

describe('validarItems', () => {
  it('junta productos repetidos', () => {
    expect(
      validarItems({ items: [{ productoId: 1, cantidad: 2 }, { productoId: 1, cantidad: 1 }, { productoId: 2, cantidad: 1 }] }),
    ).toEqual([
      { productoId: 1, cantidad: 3 },
      { productoId: 2, cantidad: 1 },
    ]);
  });

  it.each([
    [{ items: [] }],
    [{}],
    [null],
    [{ items: [{ productoId: 1, cantidad: 0 }] }],
    [{ items: [{ productoId: 1, cantidad: -1 }] }],
    [{ items: [{ productoId: 1, cantidad: 1.5 }] }],
    [{ items: [{ productoId: 1, cantidad: '2' }] }],
    [{ items: [{ cantidad: 1 }] }],
    [{ items: [null] }],
  ])('rechaza %j con 400', (body) => {
    expect(statusDe(() => validarItems(body))).toBe(400);
  });
});

describe('calcularTotal', () => {
  it('suma cantidad × precio', () => {
    expect(calcularTotal([{ cantidad: 2, precioUnitario: 3500 }, { cantidad: 1, precioUnitario: 4200 }])).toBe(11200);
  });
  it('no arrastra errores de redondeo', () => {
    expect(calcularTotal([{ cantidad: 1, precioUnitario: 0.1 }, { cantidad: 1, precioUnitario: 0.2 }])).toBe(0.3);
  });
  it('lista vacía da 0', () => {
    expect(calcularTotal([])).toBe(0);
  });
});

describe('validarProducto', () => {
  it('alta completa', () => {
    expect(validarProducto({ nombre: ' Mermelada ', precio: 3200, stock: 10 }, true)).toEqual({
      nombre: 'Mermelada',
      precio: 3200,
      stock: 10,
    });
  });
  it('precio 0 y stock 0 son válidos (borde)', () => {
    expect(validarProducto({ nombre: 'x', precio: 0, stock: 0 }, true)).toMatchObject({ precio: 0, stock: 0 });
  });
  it.each([
    [{ nombre: 'x', precio: -1, stock: 1 }],
    [{ nombre: 'x', precio: '100', stock: 1 }],
    [{ nombre: '', precio: 1, stock: 1 }],
    [{ nombre: 'x', precio: 1, stock: 1.5 }],
    [{ precio: 1, stock: 1 }],
  ])('alta inválida %j → 400', (body) => {
    expect(statusDe(() => validarProducto(body, true))).toBe(400);
  });
  it('edición parcial devuelve solo lo que vino', () => {
    expect(validarProducto({ stock: 5 }, false)).toEqual({ stock: 5 });
  });
  it('edición vacía → 400', () => {
    expect(statusDe(() => validarProducto({}, false))).toBe(400);
  });
});

describe('validarConsultaProductos', () => {
  it('acepta cooperativaId válido y usa pagina 1 por defecto', () => {
    expect(validarConsultaProductos({ cooperativaId: '2' })).toEqual({ cooperativaId: 2, pagina: 1 });
    expect(validarConsultaProductos({ cooperativaId: '1', pagina: '3' })).toEqual({ cooperativaId: 1, pagina: 3 });
  });

  it('recorta el término de búsqueda opcional e ignora el término vacío', () => {
    expect(validarConsultaProductos({ cooperativaId: '1', buscar: '  cayote  ' })).toEqual({
      cooperativaId: 1,
      pagina: 1,
      buscar: 'cayote',
    });
    expect(validarConsultaProductos({ cooperativaId: '1', buscar: '   ' })).toEqual({ cooperativaId: 1, pagina: 1 });
    expect(validarConsultaProductos({ cooperativaId: '1', buscar: 'a'.repeat(100) }).buscar).toHaveLength(100);
  });

  it.each([
    [{}],
    [{ cooperativaId: '' }],
    [{ cooperativaId: '0' }],
    [{ cooperativaId: '-1' }],
    [{ cooperativaId: '1.5' }],
    [{ cooperativaId: 'abc' }],
    [{ cooperativaId: '1', pagina: '0' }],
    [{ cooperativaId: '1', pagina: '-2' }],
    [{ cooperativaId: '1', pagina: '1.5' }],
    [{ cooperativaId: '1', pagina: 'dos' }],
    [{ cooperativaId: '1', pagina: '' }],
    [{ cooperativaId: '1', buscar: 123 }],
    [{ cooperativaId: '1', buscar: 'a'.repeat(101) }],
  ])('rechaza consulta inválida %j → 400', (query) => {
    expect(statusDe(() => validarConsultaProductos(query))).toBe(400);
  });
});
