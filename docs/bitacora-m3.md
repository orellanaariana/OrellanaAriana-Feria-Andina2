# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada
Antigravity / Claude junto con las skills de `.agents/skills/` (`nuevo-endpoint` y `tests-casos-borde`) y las reglas de `AGENTS.md`, solicitando en conjunto el código, los tests y la actualización del contrato (`docs/api-contract.md` y `docs/openapi.yaml`).

## Decisiones sobre el código de la IA

### 1. Hacer obligatorio `cooperativaId`, sumar paginación (`?pagina=`) y extraer su validación a `reglas.ts`
- Decisión: 🟡 ajustar
- Por qué: Al pasar `cooperativaId` a obligatorio en `GET /api/productos` con paginación de a 20 (`LIMIT 20 OFFSET $3`), quedaban rotas todas las llamadas sin filtro del front (`web/src/api.ts`, `Catalogo.tsx`, `ProductosCooperativa.tsx`, `Carrito.tsx`) y el test previo de `api/tests/api.test.ts`. Además, convenía aislar la validación de query params en `api/src/reglas.ts` para cubrir casos borde con tests unitarios puros.
- Qué cambié: Agregué `validarConsultaProductos` en `api/src/reglas.ts` (exige `cooperativaId` entero positivo y valida `pagina >= 1`, usando `1` por defecto), actualicé `api/src/rutas/productos.ts` con consulta SQL parametrizada sobre las 6 columnas del contrato, adapté los llamados en el front (`Catalogo.tsx` con selector por cooperativa y botones `Anterior`/`Siguiente`, `ProductosCooperativa.tsx` y `Carrito.tsx`) y sincronicé `docs/api-contract.md` y `docs/openapi.yaml`.

### 2. Unificar en `catalogoSlice.ts` en lugar de mantener dos slices paralelos y usar CSS Modules en `TarjetaProducto`
- Decisión: 🔴 descartar (la propuesta de duplicar slices y mantener estilos globales en el catálogo)
- Por qué: El repo ya contaba con `web/src/store/productosSlice.ts` y estilos globales en `web/src/estilos.css`. Mantener dos slices distintos para la misma lista de productos habría generado estado duplicado y riesgo de inconsistencias al crear pedidos o editar productos.
- Qué cambié: Reemplacé `productosSlice.ts` por `web/src/store/catalogoSlice.ts` (`cargarCatalogo` con `createAsyncThunk` manejando carga, éxito y error) registrado en `web/src/store/index.ts`, extraje `web/src/componentes/TarjetaProducto.tsx` con `TarjetaProducto.module.css` y migré el layout de `Catalogo.tsx` a `Catalogo.module.css` usando las variables de color de `estilos.css`, con `key={p.id}` y sin `any`.

### 3. Tests con Supertest (mock de `db.js`) y Testing Library (`jsdom`) además de la suite de integración
- Decisión: 🟢 aceptar
- Por qué: Los tests de `api/tests/api.test.ts` se omiten si no está definida `TEST_DATABASE_URL`, y `web/` no tenía instalados `@testing-library/react`, `@testing-library/jest-dom` ni `jsdom`. Tener tests HTTP con Supertest ejecutables sin PostgreSQL y tests de componente para `TarjetaProducto` garantiza cobertura inmediata en local y en CI.
- Qué cambié: Sumé `api/tests/productos.test.ts` (caso válido con `cooperativaId` y `pagina=2`, verificación de parámetros SQL y casos `400` con `{ error }`), `web/src/store/catalogoSlice.test.ts`, la configuración `test: { environment: 'jsdom' }` en `web/vite.config.ts` y `web/src/componentes/TarjetaProducto.test.tsx` (buscando por rol `heading` / `button` y por texto, incluyendo el caso `stock: 0` → `«Sin stock»`).

## Prueba de los tests
- **Backend (`api/tests/productos.test.ts` y `api/tests/reglas.test.ts`):** Al quitar la validación `numeroPagina <= 0` en `validarConsultaProductos` (`api/src/reglas.ts`), fallaron el caso `pagina=0` de `api/tests/productos.test.ts` (devolvió `200` en lugar de `400` con `{ error }`) y los casos `0` y `-2` en `api/tests/reglas.test.ts`.
- **Frontend (`web/src/componentes/TarjetaProducto.test.tsx`):** Al quitar la condición `sinStock` en `TarjetaProducto.tsx` (mostrando `Stock: 0` en lugar de `«Sin stock»` y dejando el botón habilitado), falló el test `'muestra «Sin stock» y deshabilita el botón cuando el stock es 0'` al no encontrar el texto `'Sin stock'` y detectar el botón habilitado.

## Lo que sumaría al AGENTS.md
- Cuando un endpoint cambie sus parámetros obligatorios o agregue paginación, actualizar en la misma tarea todos sus consumidores en `web/src/` (`api.ts`, slices y componentes) además de `docs/api-contract.md` y `docs/openapi.yaml`.
- En `web/`, exigir CSS Modules (`*.module.css`) para los componentes nuevos reutilizando las variables CSS globales, y acompañar cada `createAsyncThunk` y componente con tests en `jsdom` (Testing Library consultando por rol o texto).
- Si los tests de integración requieren `TEST_DATABASE_URL`, complementar la ruta con tests Supertest que mockeen `db.js` para validar estado HTTP, SQL parametrizado y respuestas `{ error }` en cualquier entorno.


