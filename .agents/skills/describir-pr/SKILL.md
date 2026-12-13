---
name: describir-pr
description: Redactar la descripción de un Pull Request (qué cambia, por qué, cómo probarlo y riesgos) a partir del diff de la rama.
---

# Describir PR

## Cuándo usarla
Al abrir o actualizar un Pull Request hacia `main`.

## Prompt
```
Revisá los commits y el diff contra main (`git log main..HEAD` y `git diff main...HEAD`) de Feria Andina. Leé AGENTS.md primero.
Redactá la descripción del Pull Request en español con estas 4 secciones exactas:

## Qué cambia
- Lista concreta de archivos y cambios funcionales (endpoints, slices, componentes, tests, docs).

## Por qué
- Problema que resuelve o requerimiento que implementa.

## Cómo probarlo
- Comandos exactos para verificarlo (`npm run check` en `api/` y `web/`, `npm run build` en `web/`, y pasos manuales si aplica).

## Riesgos
- Impacto en contrato (`docs/api-contract.md` / `docs/openapi.yaml`), base de datos (`schema.sql` / `seed.sql`), breaking changes o dependencias nuevas.

No inventes resultados de tests que no hayas visto ejecutarse.
```

## Cómo verificar
Confirmar que todos los archivos mencionados están en el diff, que los comandos de prueba coinciden con `package.json` y que los riesgos reflejan cualquier cambio de contrato o esquema.
