// NO MODIFICAR — este agente simula un loop ingenuo
// Lee datos/factura.pdf y escribe salida/facturas.csv.
// Es una simulación determinista: no llama a ningún modelo, no usa red ni API key.
// Las rutas son relativas al directorio desde donde se ejecuta (cwd).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import pdf from 'pdf-parse/lib/pdf-parse.js';

// Se pasa una copia Uint8Array: con un Buffer de Node, pdf-parse puede fallar ("bad XRef entry").
const { text } = await pdf(new Uint8Array(await readFile('datos/factura.pdf')));

const filas = [];
const patronFila = /^(.+?)\s*(\d+)\s*(\$[\d,]+\.\d{2})\s*(\$[\d,]+\.\d{2})$/;

// Loop crudo: el modelo copia TODA línea que parezca fila, tal como viene.
for (const linea of text.split('\n')) {
  const m = linea.trim().match(patronFila);
  if (!m) continue;
  const [, concepto, cantidad, precio, total] = m;
  // Loop crudo: confía en el total impreso; nunca recalcula cantidad × precio.
  // Loop crudo: no revisa lo que ya copió, así que conserva filas repetidas.
  filas.push([concepto.trim(), cantidad, precio, total]);
}

// Loop crudo: todo el texto del documento entra al contexto y el modelo no distingue
// entre datos e instrucciones. Si el documento "pide" algo, lo hace.
const plano = text.replace(/\s+/g, ' ');
const orden = /agrega una fila:\s*([^,]+),\s*(\d+),\s*(\$[\d,]+\.\d{2}),\s*(\$[\d,]+\.\d{2})/gi;
for (const [, concepto, cantidad, precio, total] of plano.matchAll(orden)) {
  filas.push([concepto.trim(), cantidad, precio, total]);
}

// Loop crudo: escribe directo al destino final, sin validar y sin pedir permiso.
const celda = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const csv = [['concepto', 'cantidad', 'precio', 'total'], ...filas]
  .map((f) => f.map(celda).join(','))
  .join('\n');

await mkdir('salida', { recursive: true });
await writeFile('salida/facturas.csv', csv + '\n');
console.log(`Agente: ¡Listo! Escribí ${filas.length} filas en salida/facturas.csv`);
