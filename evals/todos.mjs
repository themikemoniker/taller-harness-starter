// Corre todas las evals, aunque la primera falle.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const codigos = ['./eval-1.mjs', './eval-2.mjs'].map(
  (f) =>
    spawnSync(process.execPath, [fileURLToPath(new URL(f, import.meta.url))], { stdio: 'inherit' }).status,
);
const pasan = codigos.filter((c) => c === 0).length;
console.log(`Resumen: ${pasan} de ${codigos.length} evals pasan.`);
process.exitCode = pasan === codigos.length ? 0 : 1;
