#!/usr/bin/env bun
/**
 * Valida la integridad lógica y genealógica de data/tree.json, data/sources.json y data/photos.json.
 * Incluye verificación de referencias, coherencia cronológica, alive-check para fotos etiquetadas
 * y reporte de huecos de investigación prioritarios.
 */

import { join } from "path";

const ROOT = join(import.meta.dir, "..");
const tree = await Bun.file(join(ROOT, "data/tree.json")).json();
const sourcesDoc = await Bun.file(join(ROOT, "data/sources.json")).json();
const photosDoc = await Bun.file(join(ROOT, "data/photos.json")).json();

const errors: string[] = [];
const warnings: string[] = [];

const personById = new Map<string, any>();
for (const p of tree.people) {
  if (personById.has(p.id)) errors.push(`ID duplicado de persona: ${p.id}`);
  personById.set(p.id, p);
}

const sourceIds = new Set<string>(sourcesDoc.sources.map((s: any) => s.id));

function extractYear(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const m = String(dateStr).match(/\b(1[5-9]\d{2}|20\d{2})\b/);
  return m ? Number(m[1]) : null;
}

// 1. Validar personas y fuentes
for (const p of tree.people) {
  for (const sid of p.sources ?? []) {
    if (!sourceIds.has(sid)) errors.push(`Persona ${p.id} referencia fuente inexistente: ${sid}`);
  }
  const bYear = extractYear(p.birth?.date);
  const dYear = extractYear(p.death?.date);
  if (bYear && dYear && dYear < bYear) {
    errors.push(`Fecha imposible en ${p.id} (${p.surname}): defunción (${dYear}) anterior a nacimiento (${bYear})`);
  }
  if (bYear && dYear && dYear - bYear > 115) {
    warnings.push(`Longevidad inusual en ${p.id} (${p.surname}): ${dYear - bYear} años`);
  }
}

// 2. Validar familias y coherencia generacional
for (const f of tree.families) {
  const parents = [f.husband, f.wife].filter(Boolean);
  for (const pid of parents) {
    if (!personById.has(pid)) errors.push(`Familia ${f.id} referencia padre/madre inexistente: ${pid}`);
  }
  for (const cid of f.children ?? []) {
    if (!personById.has(cid)) {
      errors.push(`Familia ${f.id} referencia hijo inexistente: ${cid}`);
      continue;
    }
    const child = personById.get(cid);
    const cYear = extractYear(child.birth?.date);
    for (const pid of parents) {
      const parent = personById.get(pid);
      const pYear = extractYear(parent?.birth?.date);
      if (pYear && cYear) {
        const diff = cYear - pYear;
        if (diff < 13 || diff > 75) {
          errors.push(`Diferencia de edad improbable en familia ${f.id}: padre ${pid} (${pYear}) -> hijo ${cid} (${cYear})`);
        }
      }
    }
  }
}

// 3. Alive-check para fotos etiquetadas (aprendizaje Lee Robinson)
for (const photo of photosDoc.photos ?? []) {
  const photoYear = extractYear(photo.estimated_date);
  for (const tag of photo.faces ?? []) {
    const person = personById.get(tag.person_id);
    if (!person) {
      errors.push(`Foto ${photo.id} etiqueta persona inexistente: ${tag.person_id}`);
      continue;
    }
    if (photoYear) {
      const bYear = extractYear(person.birth?.date);
      const dYear = extractYear(person.death?.date);
      if (bYear && photoYear < bYear) {
        errors.push(`Alive-check fallido en foto ${photo.id} (${photoYear}): ${person.id} nació en ${bYear}`);
      }
      if (dYear && photoYear > dYear + 1) {
        errors.push(`Alive-check fallido en foto ${photo.id} (${photoYear}): ${person.id} falleció en ${dYear}`);
      }
    }
  }
}

// 4. Reporte de estado y huecos prioritarios
const withGivenName = tree.people.filter((p: any) => Boolean(p.given_name)).length;
const provenCount = tree.people.filter((p: any) => p.proof_level === "proven").length;

console.log("=== Validación del Árbol Villarruel Palladino ===");
console.log(`Personas: ${tree.people.length} | Familias: ${tree.families.length} | Fuentes: ${sourcesDoc.sources.length} | Fotos: ${(photosDoc.photos ?? []).length}`);
console.log(`Con nombre de pila: ${withGivenName}/${tree.people.length} | Nivel GPS 'proven': ${provenCount}/${tree.people.length}`);

if (warnings.length > 0) {
  console.log("\n⚠️ Advertencias:");
  for (const w of warnings) console.log(`  - ${w}`);
}

if (errors.length > 0) {
  console.error("\n❌ Errores detectados:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log("\n✅ Integridad lógica y genealógica: OK");

console.log("\n🔍 Próximos huecos prioritarios (Gen I y II):");
for (const p of tree.people.filter((x: any) => x.generation >= 1 && x.generation <= 2)) {
  const name = p.given_name ? `${p.given_name} ${p.surname}` : `(sin nombre) ${p.surname}`;
  console.log(`  - [${p.id}] ${p.generation_label}: ${name} -> faltan: ${(p.research_gaps ?? []).join(", ")}`);
}
