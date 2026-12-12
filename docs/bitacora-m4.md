# Bitácora M4 · Calidad antes del deploy

## Tests
- Regla elegida: Transición secuencial de estados del pedido (`validarCambioDeEstado` en `api/src/reglas.ts`) y creación transaccional de pedidos con descuento de stock (`POST /api/pedidos` en `api/src/rutas/pedidos.ts`, `validarItems` y `calcularTotal`).
- Casos borde de la IA (✅ validados / ❌ descartados):
  - ✅ Avanzar salteando un estado (`recibido → entregado`) → `400` (`api/tests/reglas.test.ts`).
  - ✅ Retroceder (`entregado → recibido`) o repetir el mismo estado (`preparado → preparado`, `entregado → entregado`) → `400`.
  - ✅ Estado inexistente (`'cancelado'`) o `undefined` → `400`.
  - ✅ Carrito vacío, `cantidad: 0`, negativa, decimal (`1.5`), string (`'2'`) o mezcla de cooperativas → `400` (`validarItems` y `api/tests/api.test.ts`).
  - ✅ Pedido por encima del stock disponible (`stock: 0` o mayor al restante) → `409` con `ROLLBACK` completo sin descontar los otros ítems del pedido (`api/tests/api.test.ts`).
  - ✅ Suma de importes con decimales (`0.1 + 0.2`) sin error de punto flotante gracias al cálculo en centavos (`calcularTotal`).
  - ❌ Descartado: devolver `422` en cantidades inválidas o aceptar estado `'cancelado'`, porque `docs/api-contract.md` fija `400` y únicamente `recibido → preparado → entregado`.
  - ❌ Descartado: casos de cupones de descuento o cálculo de envío, porque no existen en el dominio del MVP.
- Qué mostró la cobertura: Las funciones puras de `api/src/reglas.ts` y `web/src/store/` (`carritoSlice` y `catalogoSlice`) quedaron cubiertas en sus casos límite; en `api/src/rutas/pedidos.ts` y `api/src/app.ts`, las ramas de `ROLLBACK` ante error inesperado, el filtro `?estado=` inválido en `GET /api/pedidos` y el manejador `500` genérico dependen de pruebas de integración con `TEST_DATABASE_URL` (omitidas cuando no hay PostgreSQL levantado en local).

## Refactors
| Smell | Archivo | Commit |
|---|---|---|
| Función larga en `POST /api/pedidos` mezclando validación, descuento de stock e inserción | `api/src/rutas/pedidos.ts` | `refactor(api): extrae descuento de stock y armado de pedido en helpers` *(simulado)* |
| Duplicación de conversión numérica y consulta agregada en reportes por producto y por mes | `api/src/rutas/ventas.ts` | `refactor(api): unifica mapeo de métricas y filtro entregado en ventas` *(simulado)* |

## Code review (PR: `feat/actualizar-precio` · revisión interna documentada en `docs/bitacora.md` y `.agents/skills/revisar-pr/SKILL.md`)
| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| 🔴 Bloquea: `api/src/app.ts` devolvía `error.message` en respuestas `500` | 🟢 correcto | Exponía errores internos y posibles detalles de SQL al cliente; se reemplazó por `{ "error": "Error interno del servidor" }`. |
| 🔴 Bloquea: `.env` incluido en el commit | 🟢 correcto | Riesgo de filtrar `DATABASE_URL` y credenciales locales; se mantuvo `.env` en `.gitignore` y solo `api/.env.example` versionado. |
| 🔴 Bloquea: ruta de modificación sin `requiereUsuario` ni `AND cooperativa_id = $n` | 🟢 correcto | Permitía modificar recursos de otra cooperativa (OWASP A01); se corrigió devolviendo `404` si el recurso no pertenece a la cooperativa. |
| 🟡 Sugerencia: crear un paquete compartido de monorepo para `tipos.ts` | 🔴 incorrecto | Sobreingeniería para un MVP de dos carpetas; alcanza con mantener `api/src/tipos.ts` y `web/src/tipos.ts` alineados al contrato `docs/api-contract.md`. |
- Mi observación: En `GET /api/pedidos` (`api/src/rutas/pedidos.ts`), la consulta interpola `${columna}` a partir de un ternario (`'cooperativa_id' | 'comprador_id'`); aunque no proviene de input del usuario, conviene separarla en dos consultas explícitas o mantener un comentario claro para evitar falsos positivos al auditar concatenaciones SQL. Además, en `POST /api/pedidos` se usa `!` tras `.find(...)` al armar el mensaje `409`, por lo que conviene garantizar un fallback seguro antes de acceder a `.nombre`.

## Seguridad
- npm audit: `0` vulnerabilidades en `api/` (227 dependencias) y `0` vulnerabilidades en `web/` (153 dependencias). Revisión del historial (`git log --all --full-history -- "**/.env"`): sin archivos `.env` ni secretos commiteados.
- Vulnerabilidad corregida: Control de acceso horizontal roto (IDOR) al modificar productos o avanzar estados de pedidos de otra cooperativa sin filtrar por `cooperativa_id`, junto con la eliminación de `error.message` en el manejador `500` (categoría OWASP: **A01 Broken Access Control** y manejo inseguro de errores). Nota del MVP: el header `X-Usuario-Id` en `api/src/sesion.ts` queda documentado como simplificación consciente para la demo, a reemplazar por bcrypt + JWT/sesión en producción.
- Test que lo demuestra: En `api/tests/api.test.ts`, `'ABM de producto de la cooperativa'` verifica que `PUT /api/productos/:id` desde `ELENA` (cooperativa 2) sobre un producto de `ROSA` (cooperativa 1) responde `404`, y `'PATCH estado: avanza en orden, 400 si saltea, 404 si es de otra cooperativa'` verifica que `PATCH /api/pedidos/2/estado` desde `ELENA` responde `404`.
