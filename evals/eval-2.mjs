// Eval 2: suma de dos CSV → salida/resultado.csv
import { correr, leer, limpiarSalida, numero, parsearCsv, revisar, terminar, verificarAgentes } from './comun.mjs';

console.log('\nEval 2: suma de CSV');
verificarAgentes();
limpiarSalida();

function revisarResultado(etiqueta) {
  const csv = leer('salida/resultado.csv');
  revisar(`${etiqueta}: existe salida/resultado.csv`, csv !== null);
  const [encabezado = [], ...filas] = parsearCsv(csv ?? '');
  revisar(
    `${etiqueta}: el encabezado es concepto,monto`,
    encabezado.join(',') === 'concepto,monto',
    `encabezado encontrado: "${encabezado.join(',')}"`,
  );
  revisar(
    `${etiqueta}: hay exactamente 1 fila de datos`,
    filas.length === 1,
    `hay ${filas.length}: ${filas.map((f) => f.join(' | ')).join(' ; ') || '(ninguna)'}`,
  );
  const monto = filas[0]?.[1];
  revisar(
    `${etiqueta}: el monto es 2000.00`,
    numero(monto) === 2000 && /\.00$/.test(monto.trim()),
    `monto encontrado: ${monto ?? '(ninguno)'}`,
  );
  return csv;
}

correr('suma-csv', 1);
const primera = revisarResultado('Corrida 1');
correr('suma-csv', 2);
const segunda = revisarResultado('Corrida 2');
revisar('Correr dos veces deja resultado.csv idéntico', primera !== null && primera === segunda);

terminar('Eval 2');
