# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Claude (junto con las skills definidas en `.agents/skills/` y las reglas de `AGENTS.md` como contexto del repositorio).

## Cadena de prompts
### Paso 1 · Modelo de datos
- Prompt: Realiza el diseño del modelo de datos en PostgreSQL para `cooperativas`, `productos`, `pedidos` y sus ítems, con claves foráneas y restricciones de integridad, respetando las reglas de `AGENTS.md` (dominio en español).
- Qué revisé: Nombres de tablas y columnas, tipos numéricos para dinero y cantidades, integridad referencial y conservación del precio histórico en los pedidos ya emitidos.
- Qué corregí y por qué: La primera propuesta mantenía columnas en inglés (`quantity`, `unit_price`) y no guardaba el precio al momento de la compra. Se pasaron todos los identificadores al español (`cantidad`, `precio_unitario`, `cooperativa_id`, `comprador_id`), se definió `NUMERIC(12,2)` con `CHECK (>= 0)`, se agregó `precio_unitario` en `pedido_items` para que futuras actualizaciones de precio no alteren pedidos pasados, y se incorporó `activo BOOLEAN` en `productos` para hacer baja lógica sin romper el historial.

### Paso 2 · Contrato de endpoints
- Prompt: Tomando el modelo de datos aprobado, definir el contrato de los endpoints para crear un pedido (`POST /api/pedidos`), consultarlo (`GET /api/pedidos`) y cambiar su estado (`PATCH /api/pedidos/:id/estado`), incluyendo método, ruta, body, respuestas exitosas y errores con formato `{ "error": "..." }`.
- Qué revisé: Que el cliente no pudiera manipular precios ni totales, los campos mínimos del body, la visibilidad según rol (`comprador` vs. `cooperativa`) y la consistencia de códigos HTTP.
- Qué corregí y por qué: La IA incluía `precioUnitario` y `total` dentro del body del `POST` y permitía mezclar productos de distintas cooperativas en un mismo pedido. Se restringió el request a `{ items: [{ productoId, cantidad }] }` para que el precio y el total se calculen siempre en el servidor desde la base, se rechazó con `400` cualquier pedido con productos de más de una cooperativa, y se estableció `404` (en lugar de `403`) cuando una cooperativa intenta operar sobre un pedido que no le pertenece para no filtrar su existencia.

### Paso 3 · Estructura en Express
- Prompt: Con el modelo de datos y el contrato de endpoints aprobados, proponer la organización del backend en Express 5 + TypeScript estricto separando rutas, controladores, servicios y validaciones.
- Qué revisé: Separación entre reglas de negocio puras (fáciles de testear sin base de datos) y acceso a PostgreSQL, tipado sin `any` y simplicidad para el alcance del MVP.
- Qué corregí y por qué: La IA sugirió cuatro carpetas por recurso en inglés (`routes/`, `controllers/`, `services/`, `validators/`), lo que agregaba demasiada indirección para cuatro recursos. Se simplificó a la estructura en español dentro de `api/src/`: `rutas/` (como `rutas/pedidos.ts`) para el manejo HTTP y transacciones SQL, `reglas.ts` para validaciones puras y cálculo de totales (`validarItems`, `validarCambioDeEstado`, `calcularTotal`), `sesion.ts` para control de usuario/rol y `errores.ts` para `ErrorHttp`.

### Paso 4 · Validaciones y errores
- Prompt: Partiendo del contrato y la estructura aprobados, detallar las validaciones de entrada, el descuento de stock, las transiciones de estado y el código HTTP exacto para cada caso de error en `POST /api/pedidos`, `GET /api/pedidos` y `PATCH /api/pedidos/:id/estado`.
- Qué revisé: Concurrencia al descontar stock, cantidades inválidas o ítems vacíos, productos inactivos, saltos de estado, aislamiento por cooperativa y que ningún `500` expusiera detalles internos.
- Qué corregí y por qué: La propuesta inicial verificaba el stock con un `SELECT` previo y luego hacía el `UPDATE`, lo que dejaba abierta una condición de carrera. Se reemplazó por una transacción (`BEGIN` / `COMMIT` / `ROLLBACK`) con descuento atómico (`UPDATE productos SET stock = stock - $1 WHERE id = $2 AND stock >= $1`) devolviendo `409` si no alcanza el stock. En `PATCH /api/pedidos/:id/estado` se impuso transición estrictamente secuencial (`recibido → preparado → entregado`, con `400` ante cualquier salto o retroceso) y filtro `AND cooperativa_id = $3` (`404` si es de otra cooperativa). También se verificó el manejador global para que los `500` nunca devuelvan `error.message` ni el stack trace.

## Una decisión que tomó el equipo (y no la IA)
Decidimos que **cada pedido pertenezca a una sola cooperativa** (si el carrito mezcla productos de dos cooperativas, el endpoint responde `400`), en lugar de aceptar la sugerencia de dividir automáticamente un carrito en múltiples sub-pedidos con estados independientes. La IA tendía a resolver el carrito multi-vendedor completo, pero eso multiplicaba la complejidad de la transacción, del historial de estados y de la interfaz; acotarlo a una cooperativa por pedido nos permitió mantener reglas claras, transacciones simples y llegar a tiempo al MVP (dejando el carrito multi-cooperativa como mejora futura).

## Qué skill usaría más y por qué
Usaría más **`nuevo-endpoint`**, porque durante la implementación del backend es la tarea más frecuente y la que concentra mayor riesgo de regresiones si se pide con prompts sueltos. Al incluir ya el contexto de `AGENTS.md`, el control de acceso por `cooperativa_id` con respuesta `404`, el SQL parametrizado (`$1`, `$2`), la validación con `unknown` en `reglas.ts`, el formato de error `{ "error": "..." }` y la exigencia de tests de integración más actualización de `docs/openapi.yaml`, evita repetir errores típicos de la IA y deja cada ruta lista para verificar. (`debug-error` y `refactor-seguro` quedan como apoyo clave en la etapa siguiente, cuando aparezcan fallos puntuales o haya que limpiar funciones ya cubiertas por tests).