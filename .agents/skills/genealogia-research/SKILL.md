---
name: genealogia-research
description: >-
  Flujo especializado de investigación genealógica, ingesta de documentos/fotos,
  gestión de ramas Git de investigación, exportación GEDCOM y outreach a archivos
  para la familia Villarruel Palladino.
---

# Skill: Investigación y Archivo Genealógico (Villarruel Palladino)

Usa esta skill para cualquier tarea de investigación genealógica, carga de datos familiares, análisis de actas/fotos, resolución de conflictos entre fuentes o evolución del archivo web familiar.

## 1. Modos de Operación

### Modo A: Ingesta de Datos Familiares (notas, PDFs, actas, fotos)
1. Lee el material provisto por el usuario (PDF, imagen, texto, transcripción de charla con familiares).
2. Extrae cada hecho atómico: persona, relación, fecha, lugar, edad declarada, ocupación, testigos (principio FAN: *Family, Associates, Neighbors*).
3. Registra la fuente en `data/sources.json` clasificando:
   - `type`: `original` | `derivative` | `authored`
   - `information_type`: `primary` | `secondary` | `undetermined`
4. Actualiza `data/tree.json` sin borrar notas previas; si aparece un conflicto (ej. distinta fecha de nacimiento entre acta y lápida), crea una entrada de conflicto y evalúa fiabilidad antes de sobrescribir.
5. Ejecuta `bun run scripts/validate-tree.ts` y `bun run scripts/export-gedcom.ts`.

### Modo B: Investigación Profunda por Rama (Git-Branched Research)
1. Crea una rama dedicada: `bun run scripts/new-research-branch.ts <slug>` (ej. `bisabuelo-pogliano` o `inmigracion-cado`).
2. Formula 1–3 preguntas concretas (quién, cuándo, dónde) y prioriza fuentes:
   - **Paso 1 (Argentina)**: Registro Civil, FamilySearch Córdoba/Argentina, Censos 1869/1895, CEMLA.
   - **Paso 2 (Italia/España)**: Portale Antenati, Cognomix, FamilySearch Italia, PARES.
   - **Paso 3 (FAN & Colaterales)**: Buscar hermanos, padrinos y testigos de casamiento para destrabar apellidos muy comunes como `Rossi` o `Daniele`.
3. Documenta **todos** los intentos (incluidos resultados negativos) en `research/<slug>.md`.
4. Si un registro requiere contacto humano (ej. *Ufficio di Stato Civile* en Italia o parroquia en Córdoba), redacta la carta/email oficial usando `research/templates/carta-comune-italiano.md`.
5. Al confirmar evidencia suficiente, actualiza `data/tree.json`, valida, exporta GEDCOM y prepara el merge a `main`.

### Modo C: Auditoría de Segunda Pasada (Anti-Alucinación)
Cuando el usuario pida revisar una investigación previa:
1. Verifica que cada afirmación tenga un `source_id` verificable.
2. Detecta saltos lógicos (ej. asumir que un `Pogliano` en CEMLA es el bisabuelo sin coincidencia de edad/cónyuge/destino).
3. Propone exactamente qué documento cerraría el eslabón faltante.

### Modo D: Archivo Fotográfico Local (Restauración + Face Tagging)
1. Restaura fotos deterioradas con `python3 scripts/restore-photo.py <in> <out>` (método determinístico local: corrección de color + CLAHE + nitidez suave; nunca alterar facciones con IA generativa).
2. Al etiquetar rostros en `data/photos.json`, valida automáticamente con `bun run scripts/validate-tree.ts` que la persona etiquetada estuviera viva en el año estimado de la foto.

### Modo E: Evolución del Archivo Web Privado
1. Toma `data/tree.json`, `data/sources.json` y `data/photos.json` como fuente única de datos (sin hardcodear personas en HTML).
2. Aplica estética editorial minimalista anti-AI-slop, soporte de texto grande (`Aa`), mobile-first y build rápido con Bun sin dependencias pesadas.
