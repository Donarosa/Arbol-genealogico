#!/usr/bin/env bun
/**
 * Abre una rama Git dedicada para una pregunta de investigación genealógica
 * (patrón "The family tree as a Git repository" de Will Hubbard)
 * y crea la bitácora estructurada en research/<slug>.md.
 *
 * Uso: bun run scripts/new-research-branch.ts <slug>
 */

import { join } from "path";

const slug = Bun.argv[2]?.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
if (!slug) {
  console.error("Uso: bun run scripts/new-research-branch.ts <slug-investigacion>");
  console.error("Ejemplo: bun run scripts/new-research-branch.ts linea-cado-rossi");
  process.exit(1);
}

const ROOT = join(import.meta.dir, "..");
const branch = `research/${slug}`;
const logPath = join(ROOT, "research", `${slug}.md`);

// Crear o cambiar a la rama Git
const proc = Bun.spawnSync(["git", "checkout", "-b", branch], { cwd: ROOT, stdout: "pipe", stderr: "pipe" });
if (proc.exitCode !== 0) {
  const err = new TextDecoder().decode(proc.stderr);
  console.error(`No se pudo crear la rama ${branch}:\n${err}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const template = `# Investigación: ${slug}

- **Rama Git:** \`${branch}\`
- **Fecha de inicio:** ${today}
- **Estado:** En progreso (NO mergear a \`main\` hasta validar evidencia GPS)
- **Personas objetivo (IDs en \`data/tree.json\`):** 

## 1. Pregunta de Investigación
> Definir quién, qué hecho, cuándo y dónde se busca probar.

## 2. Lo que Ya Sabemos (Base)
- 

## 3. Plan de Fuentes Priorizadas
1. [ ] CEMLA / Listas de pasajeros (Argentina 1880-1920)
2. [ ] FamilySearch (Registros Civiles / Parroquiales / Censos 1869-1895)
3. [ ] Portale Antenati / Archivos europeos
4. [ ] Principio FAN (hermanos, padrinos, testigos, vecinos)

## 4. Bitácora de Búsquedas (Positivas y Negativas)
| Fecha | Repositorio | Consulta exacta | Resultado | Notas / Cita |
|---|---|---|---|---|
| ${today} | | | | |

## 5. Análisis de Evidencia y Conflictos
- **Nivel GPS alcanzado:** \`unproven\` / \`possible\` / \`probable\` / \`proven\`
- **Conflictos detectados y resolución:**

## 6. Checklist antes de Mergear a \`main\`
- [ ] Fuentes registradas en \`data/sources.json\`
- [ ] Personas/familias actualizadas en \`data/tree.json\`
- [ ] \`bun run scripts/validate-tree.ts\` pasa sin errores
- [ ] \`bun run scripts/export-gedcom.ts\` regeneró \`data/family.ged\`
`;

if (!(await Bun.file(logPath).exists())) {
  await Bun.write(logPath, template);
}

console.log(`✅ Rama '${branch}' creada y bitácora lista en research/${slug}.md`);
