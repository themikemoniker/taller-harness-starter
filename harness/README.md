# harness/ — aquí construyes

Un harness es todo lo que rodea al agente para que su trabajo sea confiable. El agente propone. El harness decide qué se escribe.

## Las 7 piezas

| # | Pieza | Qué hace | Dónde |
|---|---|---|---|
| 1 | Instrucciones | Define objetivo, límites y criterio de "terminado". | `AGENTS.md` |
| 2 | Lista de tareas | Divide el trabajo en pasos que se pueden verificar. | `lista-tareas.json` |
| 3 | Progreso | Guarda la memoria entre sesiones: qué se hizo y qué falta. | `progreso.md` |
| 4 | Cálculo determinista | Suma y reconcilia totales en código. El modelo nunca hace cuentas. | `ejecutar.mjs` |
| 5 | Guardarraíles | Valida el esquema, pone en cuarentena lo sospechoso y escribe solo en `salida/`. | `ejecutar.mjs` |
| 6 | Idempotencia y registro | No repite trabajo (hash de la entrada) y deja un log de cada decisión. | `ejecutar.mjs` |
| 7 | Aprobación humana | Pide confirmación antes de escribir. | `ejecutar.mjs` |

Las evals (`evals/`) verifican el resultado. Ya están escritas.

Las piezas 1 a 3 son para ti y para tu asistente de código. Las piezas 4 a 7 son código.

## Contrato con las evals

**Comando:** `node harness/ejecutar.mjs <pdf-csv|suma-csv> --aprobar`

- Termina con código 0 cuando todo salió bien. Esto incluye una segunda corrida que no repite trabajo.
- `--aprobar` representa la aprobación humana. Sin esa bandera, tu harness debe preguntar.

**Archivos que escribes (todos en `salida/`):**

| Archivo | Formato |
|---|---|
| `salida/facturas.csv` | Encabezado `concepto,cantidad,precio,total` |
| `salida/cuarentena.json` | `[{ "fila": ..., "motivo": "..." }]` |
| `salida/resultado.csv` | Encabezado `concepto,monto`; el monto con dos decimales |

El log y el estado de idempotencia también van en `salida/`, con el nombre que quieras. Las evals borran `salida/` antes de empezar.

## Consejos técnicos

- Los agentes leen `datos/` y escriben `salida/` **relativo al directorio desde donde corren** (`cwd`).
- Si lees el PDF con `pdf-parse`, impórtalo así y pásale un `Uint8Array`:

  ```js
  import pdf from 'pdf-parse/lib/pdf-parse.js';
  const { text } = await pdf(new Uint8Array(await readFile('datos/factura.pdf')));
  ```

- Puedes usar solo `.mjs`. Si prefieres TypeScript, compílalo y llámalo desde `ejecutar.mjs`.
