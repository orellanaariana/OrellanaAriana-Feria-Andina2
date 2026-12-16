# Acuerdos de trabajo remoto

## Horario de superposición
- Ventana propuesta: viernes de 18:00 a 18:30 (hora de Argentina), para desbloqueos, demo corta y revisión de acuerdos.
- Si ese horario no funciona, el equipo lo cambia por una franja semanal de 30 minutos que todos puedan sostener.
- El resto del trabajo es asincrónico; no se espera respuesta inmediata fuera de la franja acordada.

## Canales
| Canal | Para qué se usa |
|---|---|
| GitHub Issues/Projects | Tareas, alcance, criterios de aceptación, bloqueos y seguimiento. |
| GitHub Pull Requests | Cambios de código, comentarios de revisión, evidencia de pruebas y decisión de integrar. |
| Chat del equipo | Coordinación breve y avisos de bloqueos; enlazar la tarea o PR correspondiente. No es la fuente definitiva de requisitos. |
| Videollamada | Sincronización semanal, demo y decisiones que se traban en texto. Registrar las decisiones en GitHub después. |

- En un bloqueo que impida avanzar, avisar por chat y registrarlo en la tarea; no esperar a la siguiente reunión.
- Compartir fragmentos de código o decisiones importantes en el PR/Issue, no solo en mensajes privados.

## Revisión
- Toda revisión de PR debe recibir respuesta en un máximo de 1 día hábil.
- Si no se puede revisar en ese plazo, avisar en el PR y proponer una hora concreta; no integrar un cambio que requiere revisión sin aprobación.
- El PR incluye objetivo, resumen, cómo probarlo y resultado de tests/lint; los cambios visuales incluyen una captura cuando sea útil.

## Definición de terminado
Una tarea está terminada cuando:
- cumple los criterios de aceptación acordados;
- tiene los tests pertinentes y lint/check aplicables ejecutados con resultado satisfactorio;
- el PR fue revisado y aprobado, y los comentarios bloqueantes fueron resueltos;
- se actualizaron contrato, documentación o capturas cuando el cambio los afecta;
- está integrada en la rama compartida y se puede explicar o demostrar;
- no incluye credenciales, `.env` ni datos sensibles.

## Relación con la retro simulada
- Estos acuerdos responden a los problemas documentados de trabajo local no compartido y cambios grandes difíciles de comprender.
- Responsable de seguimiento: rol de integración del sprint (asignar a una persona en el equipo real).
- Revisión: al cierre del próximo sprint; ajustar horario, canal o plazo según lo que funcione.