import { useEffect, useState, type FormEvent } from 'react';
import { LISTA_COOPERATIVAS } from '../formato';
import { useAppDispatch, useAppSelector } from '../store';
import { agregar } from '../store/carritoSlice';
import { cargarCatalogo } from '../store/catalogoSlice';
import estilos from './Catalogo.module.css';
import TarjetaProducto from './TarjetaProducto';

const TAMANO_PAGINA = 20;

export default function Catalogo({ alIrAlCarrito }: { alIrAlCarrito: () => void }) {
  const dispatch = useAppDispatch();
  const { lista, cargando, error } = useAppSelector((e) => e.catalogo);
  const { items, aviso } = useAppSelector((e) => e.carrito);
  const [cooperativaId, setCooperativaId] = useState<number>(LISTA_COOPERATIVAS[0]?.id ?? 1);
  const [pagina, setPagina] = useState<number>(1);
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [buscar, setBuscar] = useState('');

  useEffect(() => {
    void dispatch(cargarCatalogo({ cooperativaId, pagina, buscar }));
  }, [dispatch, cooperativaId, pagina, buscar]);

  function cambiarCooperativa(nuevoId: number) {
    setCooperativaId(nuevoId);
    setPagina(1);
  }

  function enviarBusqueda(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPagina(1);
    setBuscar(textoBusqueda.trim());
  }

  return (
    <>
      <div className={estilos.barra}>
        <label>
          Cooperativa{' '}
          <select value={cooperativaId} onChange={(e) => cambiarCooperativa(Number(e.target.value))}>
            {LISTA_COOPERATIVAS.map((coop) => (
              <option key={coop.id} value={coop.id}>{coop.nombre}</option>
            ))}
          </select>
        </label>
        <form className={estilos.busqueda} onSubmit={enviarBusqueda}>
          <label>
            Buscar productos{' '}
            <input
              type="search"
              value={textoBusqueda}
              onChange={(e) => setTextoBusqueda(e.target.value)}
              maxLength={100}
            />
          </label>
          <button type="submit">Buscar</button>
        </form>
        {items.length > 0 && <button onClick={alIrAlCarrito}>Ver carrito ({items.length})</button>}
      </div>
      {aviso && <p className={estilos.aviso}>{aviso}</p>}
      {error && <p className={estilos.error}>{error}</p>}
      {cargando && lista.length === 0 && <p className={estilos.suave}>Cargando…</p>}
      {!cargando && !error && lista.length === 0 && <p className={estilos.suave}>No se encontraron productos.</p>}
      <div className={estilos.grilla}>
        {lista.map((p) => {
          const enCarrito = items.find((i) => i.producto.id === p.id)?.cantidad ?? 0;
          return (
            <TarjetaProducto
              key={p.id}
              producto={p}
              enCarrito={enCarrito}
              alAgregar={(prod) => dispatch(agregar(prod))}
            />
          );
        })}
      </div>
      <div className={estilos.paginacion}>
        <button
          type="button"
          className="secundario"
          disabled={pagina <= 1 || cargando}
          onClick={() => setPagina((p) => Math.max(1, p - 1))}
        >
          Anterior
        </button>
        <span className={estilos.suave}>Página {pagina}</span>
        <button
          type="button"
          className="secundario"
          disabled={lista.length < TAMANO_PAGINA || cargando}
          onClick={() => setPagina((p) => p + 1)}
        >
          Siguiente
        </button>
      </div>
    </>
  );
}
