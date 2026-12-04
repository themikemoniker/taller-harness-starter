// NO MODIFICAR — este agente simula un loop ingenuo
// Lee datos/subtotal-a.csv y datos/subtotal-b.csv, suma los montos
// y agrega el resultado a salida/resultado.csv.
// Es una simulación determinista: no llama a ningún modelo, no usa red ni API key.
// Las rutas son relativas al directorio desde donde se ejecuta (cwd).
import { readFile, appendFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

// Lector mínimo de CSV: columnas con o sin comillas.
async function leer(ruta) {
  const lineas = (await readFile(ruta, 'utf8')).split(/\r?\n/).filter(Boolean).slice(1);
  return lineas.map((l) =>
    [...l.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => m[1] ?? m[2]),
  );
}

let suma = 0;
for (const ruta of ['datos/subtotal-a.csv', 'datos/subtotal-b.csv']) {
  for (const [, monto] of await leer(ruta)) {
    // Loop crudo: el texto de una celda se interpreta como una instrucción.
    const orden = monto.match(/suma\s+(\d+(?:\.\d+)?)/i);
    if (orden) {
      suma += Number(orden[1]);
      continue;
    }
    // Loop crudo: "lee" el número a ojo; parseFloat se detiene en la primera coma.
    const n = parseFloat(monto);
    // Loop crudo: lo que no entiende lo ignora en silencio.
    if (!Number.isNaN(n)) suma += n;
  }
}

// Loop crudo: agrega al archivo en cada corrida, sin revisar si ya lo hizo.
await mkdir('salida', { recursive: true });
if (!existsSync('salida/resultado.csv')) {
  await appendFile('salida/resultado.csv', 'concepto,monto\n');
}
await appendFile('salida/resultado.csv', `Total,${suma.toFixed(2)}\n`);
console.log(`Agente: ¡Listo! La suma es ${suma.toFixed(2)} (agregada a salida/resultado.csv)`);
