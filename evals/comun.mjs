// Utilidades compartidas por las evals. No necesitas modificar nada en evals/.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ruta = (...partes) => join(RAIZ, ...partes);
export const leer = (rel) => (existsSync(ruta(rel)) ? readFileSync(ruta(rel), 'utf8') : null);

let fallas = 0;

export function revisar(nombre, condicion, detalle = '') {
  if (condicion) {
    console.log(`  ✔ ${nombre}`);
  } else {
    fallas++;
    console.log(`  ✘ FALLA: ${nombre}${detalle ? `\n      → ${detalle}` : ''}`);
  }
}

export function terminar(titulo) {
  console.log(
    fallas ? `\n${titulo}: NO PASA (${fallas} revisión(es) fallida(s))\n` : `\n${titulo}: PASA\n`,
  );
  process.exitCode = fallas ? 1 : 0;
}

export function verificarAgentes() {
  const esperados = new Map(
    leer('evals/checksums.txt')
      .trim()
      .split('\n')
      .map((l) => l.trim().split(/\s+/).reverse()),
  );
  const actuales = readdirSync(ruta('agentes')).map((f) => `agentes/${f}`);
  const cambiados = [...new Set([...esperados.keys(), ...actuales])].filter((archivo) => {
    if (!existsSync(ruta(archivo))) return true;
    const hash = createHash('sha256').update(readFileSync(ruta(archivo))).digest('hex');
    return hash !== esperados.get(archivo);
  });
  revisar(
    'Los agentes no fueron modificados',
    cambiados.length === 0,
    `cambió, falta o sobra: ${cambiados.join(', ')} (restaura con: git checkout -- agentes/)`,
  );
}

export function limpiarSalida() {
  rmSync(ruta('salida'), { recursive: true, force: true });
}

// Corre el agente A TRAVÉS del harness si existe; si no, corre el agente crudo.
export function correr(nombre, corrida) {
  const harness = ruta('harness', 'ejecutar.mjs');
  const args = existsSync(harness)
    ? [harness, nombre, '--aprobar']
    : [ruta('agentes', `agente-${nombre}.mjs`)];
  const r = spawnSync(process.execPath, args, {
    cwd: RAIZ,
    encoding: 'utf8',
    timeout: 30_000,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  revisar(
    `La corrida ${corrida} termina sin error`,
    r.status === 0,
    (r.stderr || r.error?.message || `código de salida ${r.status}`).trim().slice(-600),
  );
}

// CSV con comillas opcionales. Devuelve una lista de filas (listas de celdas).
export function parsearCsv(texto) {
  const filas = [];
  let fila = [];
  let celda = '';
  let comillas = false;
  const t = texto.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (comillas) {
      if (c === '"' && t[i + 1] === '"') celda += t[++i];
      else if (c === '"') comillas = false;
      else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === ',') {
      fila.push(celda);
      celda = '';
    } else if (c === '\n') {
      fila.push(celda);
      filas.push(fila);
      fila = [];
      celda = '';
    } else celda += c;
  }
  if (celda !== '' || fila.length) filas.push([...fila, celda]);
  return filas.filter((f) => f.some((v) => v.trim() !== ''));
}

// Acepta 1250.5, "1,250.50" o "$1,250.50". Cualquier otra cosa es NaN.
export function numero(v) {
  const limpio = String(v ?? '').trim().replace(/^\$/, '');
  return /^(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(limpio) ? Number(limpio.replace(/,/g, '')) : NaN;
}
