# Tarea: construye tu propio harness

Taller **"De Claude Code a tu propio harness"**.

## Objetivo

Tienes dos agentes ingenuos. Terminan rápido y dicen "¡Listo!", pero no puedes confiar en lo que escriben.

Tu trabajo es construir el **harness** que los rodea para que el resultado sea correcto y repetible. No construyes ni arreglas los agentes.

| Agente | Entrada | Salida |
|---|---|---|
| 1 | `datos/factura.pdf` | `salida/facturas.csv` |
| 2 | `datos/subtotal-a.csv`, `datos/subtotal-b.csv` | `salida/resultado.csv` |

## Reglas

- **NO modificar nada en `agentes/`.** Las evals revisan sus checksums.
- Solo construyes en `harness/`.
- No modifiques `evals/` ni `datos/`.
- Plazo: **una semana**.
- Trabajo **individual**. Puedes usar Claude Code u otro asistente, pero debes poder explicar cada decisión.

## Cuándo está terminado

1. Las dos evals pasan (`npm run eval`).
2. Correr dos veces produce una salida idéntica.

## Cómo correr

Necesitas Node 18 o más nuevo. No necesitas API key. Después de `npm install`, todo corre sin internet.

```bash
npm install
npm run agente1   # agente 1 sin harness
npm run agente2   # agente 2 sin harness
npm run eval      # las dos evals (también: npm run eval1, npm run eval2)
```

Las evals fallan al inicio. Es lo esperado.

**Ojo:** las evals borran la carpeta `salida/` antes de correr.

## Por dónde empezar

1. Corre cada agente y **lee con cuidado** lo que escribió. Compáralo con la entrada.
2. Corre cada agente otra vez. Revisa la salida de nuevo.
3. Lee `harness/README.md`.
4. Lee las evals: **son la especificación**.
5. Completa `harness/ejecutar.mjs` y las plantillas.

Para volver a empezar con la salida limpia, borra la carpeta `salida/`.
