import { enPesos, nombreCooperativa } from '../formato';
import type { Producto } from '../tipos';
import estilos from './TarjetaProducto.module.css';

export interface PropiedadesTarjetaProducto {
  producto: Producto;
  enCarrito?: number;
  alAgregar?: (producto: Producto) => void;
}

export default function TarjetaProducto({ producto, enCarrito = 0, alAgregar }: PropiedadesTarjetaProducto) {
  const sinStock = producto.stock === 0;

  return (
    <article className={estilos.tarjeta}>
      <small className={estilos.etiqueta}>{nombreCooperativa(producto.cooperativaId)}</small>
      <h3>{producto.nombre}</h3>
      {producto.descripcion && <p className={estilos.descripcion}>{producto.descripcion}</p>}
      <p className={estilos.precio}>{enPesos(producto.precio)}</p>
      <p className={sinStock ? `${estilos.stock} ${estilos.agotado}` : estilos.stock}>
        {sinStock ? 'Sin stock' : `Stock: ${producto.stock}`}
      </p>
      <button
        type="button"
        disabled={sinStock || enCarrito >= producto.stock}
        onClick={() => alAgregar?.(producto)}
      >
        {enCarrito > 0 ? `Agregar otro (${enCarrito})` : 'Agregar al carrito'}
      </button>
    </article>
  );
}
