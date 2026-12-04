// Esqueleto del harness. Complétalo.
// Uso: node harness/ejecutar.mjs <pdf-csv|suma-csv> [--aprobar]
//
// Tal como está, solo deja pasar al agente sin ningún control.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const [nombre, ...banderas] = process.argv.slice(2);
const aprobado = banderas.includes('--aprobar');

if (!['pdf-csv', 'suma-csv'].includes(nombre)) {
  console.error('Uso: node harness/ejecutar.mjs <pdf-csv|suma-csv> [--aprobar]');
  process.exit(2);
}

// TODO (idempotencia por hash de entrada):
//   Calcula el SHA-256 de los archivos de entrada. Si esa entrada ya se procesó
//   y la salida sigue ahí, no la repitas. Guarda el estado dentro de salida/.

// TODO (registro / log):
//   Anota cada paso en un log dentro de salida/: qué entró, qué se decidió y por qué.

// Hoy el agente corre en la raíz y escribe directo en salida/.
// Pista: el agente usa rutas relativas a su cwd. ¿Qué pasa si cambias el cwd?
const agente = join(RAIZ, 'agentes', `agente-${nombre}.mjs`);
const resultado = spawnSync(process.execPath, [agente], { cwd: RAIZ, stdio: 'inherit' });
if (resultado.status !== 0) process.exit(resultado.status ?? 1);

// TODO (validación de esquema):
//   Lo que propone el agente NO es de confianza. Revisa columnas, tipos y formatos.

// TODO (reconciliación de totales en código):
//   Recalcula en código y compara contra lo que dice el documento y el agente.

// TODO (cuarentena de filas sospechosas):
//   Lo que no pase va a salida/cuarentena.json como [{ "fila": ..., "motivo": "..." }].

// TODO (suma determinista en código, nunca el modelo):
//   Lee los montos de la entrada, interprétalos de forma estricta y súmalos tú.

// TODO (aprobación humana antes de escribir):
//   Muestra qué vas a escribir y pide confirmación. Con --aprobar no preguntes.
//   Sin --aprobar y sin respuesta afirmativa, no escribas.
void aprobado;

// TODO (escritura segura, solo en salida/):
//   Rechaza cualquier ruta fuera de salida/. Reemplaza el archivo, no le agregues.
