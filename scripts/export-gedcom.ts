#!/usr/bin/env bun
/**
 * Exporta data/tree.json y data/sources.json a formato estándar GEDCOM 5.5.1 (data/family.ged)
 * Cero dependencias externas — ejecuta directamente con Bun.
 */

import { join } from "path";

const ROOT = join(import.meta.dir, "..");
const treePath = join(ROOT, "data/tree.json");
const sourcesPath = join(ROOT, "data/sources.json");
const outPath = join(ROOT, "data/family.ged");

interface EventInfo {
  date?: string | null;
  place?: string | null;
}

interface Person {
  id: string;
  generation: number;
  generation_label: string;
  given_name: string | null;
  surname: string;
  sex: "M" | "F" | "U";
  birth?: EventInfo | null;
  death?: EventInfo | null;
  origin_region?: string;
  proof_level?: string;
  notes?: string;
  sources?: string[];
}

interface Family {
  id: string;
  husband?: string | null;
  wife?: string | null;
  children?: string[];
  marriage?: EventInfo | null;
  sources?: string[];
}

interface Source {
  id: string;
  title: string;
  repository?: string;
  citation_full?: string;
}

const tree = await Bun.file(treePath).json();
const sourcesDoc = await Bun.file(sourcesPath).json();

const lines: string[] = [];
const today = new Date();
const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const gedDate = `${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;

// Header GEDCOM 5.5.1
lines.push("0 HEAD");
lines.push("1 SOUR VILLARRUEL_PALLADINO_BOT");
lines.push("2 VERS 1.0.0");
lines.push("2 NAME Bot Genealogico Villarruel Palladino");
lines.push(`1 DATE ${gedDate}`);
lines.push("1 SUBM @SUBM1@");
lines.push("1 GEDC");
lines.push("2 VERS 5.5.1");
lines.push("2 FORM LINEAGE-LINKED");
lines.push("1 CHAR UTF-8");
lines.push("0 @SUBM1@ SUBM");
lines.push("1 NAME Santiago Villarruel Palladino");

// Map family links per individual
const famcMap = new Map<string, string[]>();
const famsMap = new Map<string, string[]>();

for (const fam of tree.families as Family[]) {
  if (fam.husband) {
    famsMap.set(fam.husband, [...(famsMap.get(fam.husband) ?? []), fam.id]);
  }
  if (fam.wife) {
    famsMap.set(fam.wife, [...(famsMap.get(fam.wife) ?? []), fam.id]);
  }
  for (const child of fam.children ?? []) {
    famcMap.set(child, [...(famcMap.get(child) ?? []), fam.id]);
  }
}

// Individuals
for (const p of tree.people as Person[]) {
  lines.push(`0 @${p.id}@ INDI`);
  const given = p.given_name ? p.given_name : "?";
  lines.push(`1 NAME ${given} /${p.surname}/`);
  if (p.given_name) lines.push(`2 GIVN ${p.given_name}`);
  lines.push(`2 SURN ${p.surname}`);
  if (p.sex && p.sex !== "U") lines.push(`1 SEX ${p.sex}`);

  if (p.birth && (p.birth.date || p.birth.place)) {
    lines.push("1 BIRT");
    if (p.birth.date) lines.push(`2 DATE ${p.birth.date}`);
    if (p.birth.place) lines.push(`2 PLAC ${p.birth.place}`);
  }
  if (p.death && (p.death.date || p.death.place)) {
    lines.push("1 DEAT");
    if (p.death.date) lines.push(`2 DATE ${p.death.date}`);
    if (p.death.place) lines.push(`2 PLAC ${p.death.place}`);
  }

  for (const fid of famsMap.get(p.id) ?? []) {
    lines.push(`1 FAMS @${fid}@`);
  }
  for (const fid of famcMap.get(p.id) ?? []) {
    lines.push(`1 FAMC @${fid}@`);
  }

  const noteParts = [
    `Generacion: ${p.generation_label}`,
    p.origin_region ? `Origen: ${p.origin_region}` : null,
    p.proof_level ? `Nivel GPS: ${p.proof_level}` : null,
    p.notes ?? null,
  ].filter(Boolean);
  if (noteParts.length > 0) {
    lines.push(`1 NOTE ${noteParts.join(" | ").replace(/\n/g, " ")}`);
  }

  for (const sid of p.sources ?? []) {
    lines.push(`1 SOUR @${sid}@`);
  }
}

// Families
for (const f of tree.families as Family[]) {
  lines.push(`0 @${f.id}@ FAM`);
  if (f.husband) lines.push(`1 HUSB @${f.husband}@`);
  if (f.wife) lines.push(`1 WIFE @${f.wife}@`);
  for (const c of f.children ?? []) {
    lines.push(`1 CHIL @${c}@`);
  }
  if (f.marriage && (f.marriage.date || f.marriage.place)) {
    lines.push("1 MARR");
    if (f.marriage.date) lines.push(`2 DATE ${f.marriage.date}`);
    if (f.marriage.place) lines.push(`2 PLAC ${f.marriage.place}`);
  }
  for (const sid of f.sources ?? []) {
    lines.push(`1 SOUR @${sid}@`);
  }
}

// Sources
for (const s of sourcesDoc.sources as Source[]) {
  lines.push(`0 @${s.id}@ SOUR`);
  lines.push(`1 TITL ${s.title}`);
  if (s.repository) lines.push(`1 REPO ${s.repository}`);
  if (s.citation_full) lines.push(`1 TEXT ${s.citation_full.replace(/\n/g, " ")}`);
}

lines.push("0 TRLR");

await Bun.write(outPath, lines.join("\n") + "\n");
console.log(`✅ GEDCOM 5.5.1 generado en data/family.ged (${tree.people.length} personas, ${tree.families.length} familias, ${sourcesDoc.sources.length} fuentes).`);
