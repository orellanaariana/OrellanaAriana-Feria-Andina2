# Bitácora M7 · Antes y después

## Issue ([#4](https://github.com/orellanaariana/OrellanaAriana-Feria-Andina2/issues/4))
- Mi borrador: “Catálogo: informar cuando la cooperativa seleccionada no tiene productos activos”. Como comprador, si la cooperativa no tiene productos activos, la carga termina y la zona de resultados queda en blanco. Esperado: mostrar un aviso; obtenido: no aparecen tarjetas ni explicación.
- Prompt de revisión: “Revisá este issue como si lo tuvieras que resolver vos. Marcá qué falta para poder reproducirlo y qué frases son ambiguas. No lo reescribas: devolveme una lista de preguntas.”
- Preguntas de la IA: ¿Qué rol y pantalla permiten verlo? ¿Cómo se consigue una cooperativa sin productos si los datos de ejemplo sí tienen productos activos? ¿El aviso aplica a toda la cooperativa o a la página consultada? ¿Qué debe ocurrir mientras carga o si hay un error?
- Qué le sumé por la IA: aclaré el rol y la pantalla, cómo reproducirlo en una base local desechable usando los tres productos de Rosa y cómo restaurar los datos. Precisé que el aviso corresponde a una consulta exitosa sin resultados para la cooperativa y página seleccionadas, no a una carga en curso ni a un error; agregué el texto y los criterios de aceptación.
- Qué descarté y por qué: no agregué cambios a la API, a la base de datos ni al manejo de errores; el problema es únicamente la falta de información visual cuando la lista está vacía.

## PR ([#5](https://github.com/orellanaariana/OrellanaAriana-Feria-Andina2/pull/5))
- Qué tuve que aclarar para que se entienda sin mí: el aviso solo se muestra después de una respuesta correcta sin productos. También dejé explícito que no se muestra mientras carga, ante un error o cuando hay productos. La plantilla quedó en [el PR de plantillas #3](https://github.com/orellanaariana/OrellanaAriana-Feria-Andina2/pull/3), ya integrado en la rama por defecto.

## Mensaje a Rosa
- Borrador: “Rosa, agregué un estado vacío al catálogo para cooperativas sin productos, evitando que el renderizado quede vacío. No tenés que realizar ninguna acción; lo verás una vez que el PR se integre y se publique.”
- Prompt de revisión: “Marcá la jerga y las frases confusas. No agregues promesas ni plazos; sugerí solo cambios para que el mensaje se entienda mejor.”
- Versión final: “Rosa, cuando no haya productos de tu cooperativa para mostrar, el catálogo avisará en lugar de quedar en blanco. Así, tus clientes sabrán que no hay productos para ver y no pensarán que la página falló. No tenés que hacer nada. Verás el aviso cuando el cambio esté disponible en la aplicación.”
- Jerga que saqué: cambié “estado vacío”, “renderizado”, “PR” e “integrar/publicar” por palabras cotidianas. Conservé una condición clara sobre cuándo estará disponible, sin sumar una fecha ni prometer un plazo.
