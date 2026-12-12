import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Producto } from '../tipos';
import TarjetaProducto from './TarjetaProducto';

afterEach(() => {
  cleanup();
});

const productoConStock: Producto = {
  id: 1,
  cooperativaId: 1,
  nombre: 'Dulce de cayote',
  descripcion: 'Frasco 450 g',
  precio: 3500,
  stock: 20,
};

const productoSinStock: Producto = {
  id: 3,
  cooperativaId: 1,
  nombre: 'Papa andina',
  descripcion: 'Bolsa 2 kg',
  precio: 2800,
  stock: 0,
};

describe('TarjetaProducto', () => {
  it('muestra nombre, precio en pesos y stock disponible, y permite agregar al carrito', () => {
    const alAgregar = vi.fn();
    render(<TarjetaProducto producto={productoConStock} alAgregar={alAgregar} />);

    expect(screen.getByRole('heading', { name: 'Dulce de cayote' })).toBeInTheDocument();
    expect(screen.getByText(/\$\s*3\.500/)).toBeInTheDocument();
    expect(screen.getByText('Stock: 20')).toBeInTheDocument();

    const boton = screen.getByRole('button', { name: 'Agregar al carrito' });
    expect(boton).toBeEnabled();
    fireEvent.click(boton);
    expect(alAgregar).toHaveBeenCalledWith(productoConStock);
  });

  it('muestra «Sin stock» y deshabilita el botón cuando el stock es 0', () => {
    render(<TarjetaProducto producto={productoSinStock} alAgregar={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Papa andina' })).toBeInTheDocument();
    expect(screen.getByText(/\$\s*2\.800/)).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Agregar al carrito' })).toBeDisabled();
  });
});
