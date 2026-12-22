#!/usr/bin/env bun
/**
 * Generador estático del Archivo Familiar Villarruel Palladino (Bun — cero dependencias).
 * Principios de diseño (aprendizajes de Lee Robinson):
 *  - Estética editorial minimalista y cálida (cero AI-slop, sin bordes de colores ni etiquetas obvias).
 *  - Accesible para familiares mayores: selector de tamaño de texto (Aa) persistente.
 *  - Datos vivos desde data/tree.json, data/sources.json y data/photos.json + descarga GEDCOM.
 *  - Speculation Rules API para navegación instantánea entre páginas HTML estáticas.
 */

import { mkdirSync } from "fs";
import { join } from "path";

const ROOT = join(import.meta.dir, "..");
const DIST = ROOT; // Compila directo en la raíz para GitHub Pages (branch: main, path: /)
const MEDIA_OUT = join(DIST, "media");

const startMs = performance.now();
mkdirSync(MEDIA_OUT, { recursive: true });

const tree = await Bun.file(join(ROOT, "data/tree.json")).json();
const sourcesDoc = await Bun.file(join(ROOT, "data/sources.json")).json();
const photosDoc = await Bun.file(join(ROOT, "data/photos.json")).json();

// Copiar GEDCOM y archivos multimedia al dist/
const gedFile = Bun.file(join(ROOT, "data/family.ged"));
if (await gedFile.exists()) {
  await Bun.write(join(DIST, "family.ged"), gedFile);
}
for (const ph of photosDoc.photos ?? []) {
  const src = Bun.file(join(ROOT, ph.source_file));
  if (await src.exists()) {
    await Bun.write(join(DIST, ph.public_path), src);
  }
}

const personById = new Map<string, any>(tree.people.map((p: any) => [p.id, p]));
const sourceById = new Map<string, any>(sourcesDoc.sources.map((s: any) => [s.id, s]));

function esc(str: string | null | undefined): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function displayName(p: any): string {
  return p.given_name ? `${p.given_name} ${p.surname}` : p.surname;
}

function formatDate(d?: string | null): string {
  if (!d) return "Fecha a confirmar";
  return d.replace(/^ABT\s+/i, "c. ");
}

function proofLabel(level?: string): string {
  switch (level) {
    case "proven": return "Documentado";
    case "probable": return "Memoria familiar";
    case "possible": return "Hipótesis";
    default: return "En investigación";
  }
}

function getParents(personId: string): any[] {
  const fam = tree.families.find((f: any) => (f.children ?? []).includes(personId));
  if (!fam) return [];
  return [fam.husband, fam.wife].filter(Boolean).map((id: string) => personById.get(id)).filter(Boolean);
}

function getSpousesAndChildren(personId: string): { spouses: any[]; children: any[] } {
  const fams = tree.families.filter((f: any) => f.husband === personId || f.wife === personId);
  const spouses: any[] = [];
  const children: any[] = [];
  for (const f of fams) {
    const spId = f.husband === personId ? f.wife : f.husband;
    if (spId && personById.has(spId)) spouses.push(personById.get(spId));
    for (const cid of f.children ?? []) {
      if (personById.has(cid)) children.push(personById.get(cid));
    }
  }
  return { spouses, children };
}

function layout(activeNav: string, title: string, content: string, fullScreen = false): string {
  const nav = [
    { id: "inicio", href: "index.html", label: "Inicio" },
    { id: "personas", href: "personas.html", label: "Personas" },
    { id: "arbol", href: "arbol.html", label: "Árbol familiar" },
    { id: "galeria", href: "galeria.html", label: "Galería" },
    { id: "linea", href: "linea-de-tiempo.html", label: "Línea de tiempo" },
    { id: "explorar", href: "explorar.html", label: "Explorar ✦" },
  ];

  return `<!DOCTYPE html>
<html lang="es" data-text-size="normal">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=4.0" />
  <title>${esc(title)} — Archivo Familiar Villarruel Palladino</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="styles.css" />
  <script type="speculationrules">
    {
      "prerender": [{ "where": { "href_matches": "./*.html" }, "eagerness": "moderate" }]
    }
  </script>
</head>
<body${fullScreen ? ' class="is-fullscreen-tree"' : ""}>
  ${
    fullScreen
      ? ""
      : `<header class="site-header">
    <div class="header-inner">
      <a href="index.html" class="brand">
        <span class="brand-mark" aria-hidden="true">❦</span>
        <span>Archivo Villarruel Palladino</span>
      </a>
      <nav class="site-nav" aria-label="Principal">
        ${nav
          .map(
            (n) =>
              `<a href="${n.href}" class="nav-link${n.id === activeNav ? " is-active" : ""}">${n.label}</a>`
          )
          .join("")}
      </nav>
      <div class="header-tools">
        <button type="button" id="text-size-btn" class="tool-btn" aria-label="Cambiar tamaño de letra" title="Cambiar tamaño de letra">Aa</button>
      </div>
    </div>
  </header>`
  }

  <main class="${fullScreen ? "tree-fullscreen-main" : "page"}">
    ${content}
  </main>

  ${
    fullScreen
      ? ""
      : `<footer class="site-footer">
    <div class="footer-inner">
      <span>Archivo familiar privado · Inriville, Córdoba · ${tree.people.length} personas registradas</span>
      <span class="footer-links">
        <a href="family.ged" download>Descargar GEDCOM (.ged)</a>
      </span>
    </div>
  </footer>`
  }

  <script src="app.js"></script>
</body>
</html>`;
}

// ============================================================================
// 1. INICIO (index.html)
// ============================================================================
const namedCount = tree.people.filter((p: any) => Boolean(p.given_name)).length;
const homeHtml = `
<section class="letter-hero">
  <div class="letter-col">
    <h1 class="display-title">Querida familia,</h1>
    <p class="lead">
      Este archivo reúne la historia de nuestras cuatro ramas —<strong>Villarruel</strong>,
      <strong>Pogliano</strong>, <strong>Palladino</strong> y <strong>Rossi</strong>— desde los
      pueblos de Italia y España hasta Inriville, en el sudeste de Córdoba.
    </p>
    <p class="body-copy">
      Cada nombre, fecha y documento que sumamos queda vinculado a su fuente original para que
      cualquier integrante de la familia pueda recorrer el árbol, consultar los orígenes de cada
      apellido y preservar las fotografías antiguas sin alterarlas.
    </p>
    <p class="signature">Con cariño,<br/>Santiago</p>
    <div class="hero-actions">
      <a href="arbol.html" class="btn-primary">Explorar el árbol</a>
      <a href="personas.html" class="btn-subtle">Ver las ${tree.people.length} personas</a>
    </div>
  </div>
  <div class="letter-visual">
    <figure class="framed-doc">
      <a href="galeria.html">
        <img src="media/rama-materna-palladino-rossi.jpg" alt="Esquema manuscrito de la rama materna Palladino y Rossi" loading="eager" />
      </a>
      <figcaption>Esquema manuscrito de la rama materna · Archivo familiar</figcaption>
    </figure>
  </div>
</section>

<section class="section">
  <div class="section-head">
    <h2>Composición ancestral</h2>
    <span class="muted">${tree.composition_summary.italian_pct}% Italia · ${tree.composition_summary.spanish_pct}% España</span>
  </div>
  <div class="region-list">
    ${tree.composition_summary.regions
      .map(
        (r: any) => `
      <div class="region-row">
        <div class="region-meta">
          <strong>${esc(r.name)}</strong>
          <span class="muted">${esc(r.surnames.join(" · "))}</span>
        </div>
        <div class="region-bar-wrap">
          <div class="region-bar" style="width:${r.pct}%"></div>
        </div>
        <div class="region-pct">${r.pct}%</div>
      </div>`
      )
      .join("")}
  </div>
</section>

<section class="section">
  <div class="section-head">
    <h2>Estado de la investigación</h2>
    <span class="muted">${namedCount} de ${tree.people.length} personas con nombre completo</span>
  </div>
  <div class="stats-grid">
    <div class="stat-item">
      <div class="stat-num">${tree.people.length}</div>
      <div class="stat-label">Personas en 5 generaciones</div>
    </div>
    <div class="stat-item">
      <div class="stat-num">${tree.surnames_catalog.length}</div>
      <div class="stat-label">Apellidos trazados</div>
    </div>
    <div class="stat-item">
      <div class="stat-num">${sourcesDoc.sources.length}</div>
      <div class="stat-label">Fuentes registradas</div>
    </div>
    <div class="stat-item">
      <div class="stat-num">GEDCOM</div>
      <div class="stat-label"><a href="family.ged" download>Exportación estándar 5.5.1</a></div>
    </div>
  </div>
</section>
`;

// ============================================================================
// 2. PERSONAS (personas.html)
// ============================================================================
const peopleSorted = [...tree.people].sort((a: any, b: any) => a.generation - b.generation || a.id.localeCompare(b.id));
const peopleHtml = `
<section class="page-intro">
  <h1>Personas</h1>
  <p class="muted">Directorio completo de la familia Villarruel Palladino. Tocá cualquier generación o buscá por apellido.</p>
  <div class="filter-bar">
    <input type="search" id="people-search" class="search-input" placeholder="Buscar por nombre, apellido o región..." aria-label="Buscar persona" />
    <div class="pill-group" role="group" aria-label="Filtrar por generación">
      <button type="button" class="pill is-active" data-gen="all">Todas</button>
      <button type="button" class="pill" data-gen="1">Padres</button>
      <button type="button" class="pill" data-gen="2">Abuelos</button>
      <button type="button" class="pill" data-gen="3">Bisabuelos</button>
      <button type="button" class="pill" data-gen="4">Tatarabuelos</button>
    </div>
  </div>
</section>

<section class="people-grid" id="people-grid">
  ${peopleSorted
    .map((p: any) => {
      const parents = getParents(p.id);
      const { spouses, children } = getSpousesAndChildren(p.id);
      const searchText = `${displayName(p)} ${p.generation_label} ${p.origin_region ?? ""} ${p.birth?.place ?? ""}`.toLowerCase();
      return `
    <article class="person-card" id="${p.id}" data-gen="${p.generation}" data-search="${esc(searchText)}">
      <div class="person-top">
        <span class="gen-tag">${esc(p.generation_label)}</span>
        <span class="proof-tag proof-${esc(p.proof_level)}">${proofLabel(p.proof_level)}</span>
      </div>
      <h2 class="person-name">${esc(displayName(p))}</h2>
      <p class="person-dates">
        ${p.birth?.date ? `n. ${esc(formatDate(p.birth.date))}` : "Año a confirmar"}${p.birth?.place ? ` · ${esc(p.birth.place)}` : ""}
      </p>
      <dl class="person-relations">
        ${parents.length ? `<div><dt>Padres</dt><dd>${parents.map((x: any) => `<a href="#${x.id}">${esc(displayName(x))}</a>`).join(" y ")}</dd></div>` : ""}
        ${spouses.length ? `<div><dt>Cónyuge</dt><dd>${spouses.map((x: any) => `<a href="#${x.id}">${esc(displayName(x))}</a>`).join(", ")}</dd></div>` : ""}
        ${children.length ? `<div><dt>Hijos</dt><dd>${children.map((x: any) => `<a href="#${x.id}">${esc(displayName(x))}</a>`).join(", ")}</dd></div>` : ""}
      </dl>
      ${p.notes ? `<p class="person-note">${esc(p.notes)}</p>` : ""}
      ${(p.research_gaps ?? []).length ? `<p class="person-gap">Pendiente: ${esc(p.research_gaps[0])}</p>` : ""}
    </article>`;
    })
    .join("")}
</section>
`;

// ============================================================================
// 3. ÁRBOL FAMILIAR (arbol.html) — Árbol genealógico visual con ramas (SVG interactivo)
// ============================================================================
interface TreeNodeSpec {
  id: string;
  name: string;
  birth: string;
  place: string;
  status: "confirmed" | "family" | "candidate";
  fsUrl?: string;
  note?: string;
  x: number;
  y: number;
}

interface MarriageSpec {
  leftId: string;
  rightId: string;
  childId: string;
  candidate?: boolean;
}

const NODE_W = 205;
const NODE_H = 82;

const pedigreeNodes: TreeNodeSpec[] = [
  // GEN XV — c. 1500 (España: Ocaña/Toledo y Valladolid, y = 40)
  { id: "G15_LORENZO_LUD", name: "Lorenzo de Ludueña", birth: "c. 1500", place: "Ocaña, Toledo, España", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KJ4G-BDR", note: "Candidato FamilySearch (Gen XV): citado en licencia de pasajeros a Indias (Sevilla, 25 nov 1559).", x: 460, y: 40 },
  { id: "G15_ISABEL_GOM", name: "Isabel Gómez", birth: "c. 1500", place: "Ocaña, Toledo, España", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KJ4G-1QC", note: "Candidata FamilySearch (Gen XV): esposa de Lorenzo de Ludueña.", x: 680, y: 40 },
  { id: "G15_MIGUEL_ARR", name: "Miguel de Arroyo", birth: "c. 1504", place: "Valladolid, España", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KHBM-CKV", note: "Candidato FamilySearch (Gen XV): citado en licencia de pasajeros de Sevilla (25 nov 1559).", x: 915, y: 40 },
  { id: "G15_CATALINA_SAN", name: "Catalina Sánchez", birth: "c. 1506", place: "Valladolid, España", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KFNT-8M6", note: "Candidata FamilySearch (Gen XV): esposa de Miguel de Arroyo.", x: 1135, y: 40 },

  // GEN XIV — 1514–1522 (España → Córdoba colonial, y = 205)
  { id: "G14_PEDRO_LUD", name: "Pedro de Ludueña Gómez", birth: "1522 – 1579", place: "Toledo → Cabildo Córdoba", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KP7W-G6H", note: "Candidato FamilySearch (Gen XIV, 11 fuentes): n. 1522 Ocaña, Toledo; Regidor y Tesorero del Cabildo de Córdoba; f. 1579 Córdoba.", x: 570, y: 205 },
  { id: "G14_JUANA_ARR", name: "Juana de Arroyo Sánchez", birth: "c. 1522", place: "Valladolid → Córdoba", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KJ4G-BQH", note: "Candidata FamilySearch (Gen XIV, 9 fuentes): casada c. 1543 en Valladolid con Pedro de Ludueña Gómez.", x: 1025, y: 205 },
  { id: "G14_BLAS_ROS", name: "Capt. Blas de Rosales", birth: "1514 – 1574", place: "Granada → Co-fund. Córdoba 1573", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LV8Q-RM7", note: "Candidato FamilySearch (Gen XIV): n. 1514 Granada; co-fundador de Córdoba (1573); muerto el 14 feb 1574 en Ongamira, Ischilín, Córdoba.", x: 1265, y: 205 },

  // GEN XIII — 1540–1559 (Madeira / Valladolid / Sgo. del Estero, y = 370)
  { id: "G13_MANUEL_ROD", name: "Manuel Rodrigues", birth: "c. 1540", place: "Arco da Calheta, Madeira", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LHCX-8MJ", note: "Candidato FamilySearch (Gen XIII, 4 fuentes): Madeira, Portugal; padre de Manuel Rodríguez Ravanal.", x: 20, y: 370 },
  { id: "G13_INACIA_GOM", name: "Inácia Gomes", birth: "c. 1550", place: "Madeira, Portugal", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LHCX-8MV", note: "Candidata FamilySearch (Gen XIII): esposa de Manuel Rodrigues.", x: 240, y: 370 },
  { id: "G13_JUAN_LUD", name: "Capt. Juan de Ludueña", birth: "baut. 1556 – 1625", place: "Valladolid → Córdoba (1559)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LTY5-C9G", note: "Candidato FamilySearch (Gen XIII, 6 fuentes): baut. 21 sep 1556 en Medina de Rioseco, Valladolid; licencia Casa de Contratación 25 nov 1559; f. 13 abr 1625 Córdoba.", x: 797, y: 370 },
  { id: "G13_ISABEL_ROS", name: "Isabel de Rosales", birth: "1559 – c. 1582", place: "Sgo. del Estero → Córdoba", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KJ4G-BYZ", note: "Candidata FamilySearch (Gen XIII, 3 fuentes): casada el 2 nov 1576 en la Catedral de Córdoba con Capt. Juan de Ludueña.", x: 1265, y: 370 },

  // GEN XII — 1568–1604 (Madeira → Córdoba colonial, y = 535)
  { id: "G12_MANUEL_RAV", name: "Manuel Rodríguez Ravanal", birth: "1568 – 1648", place: "Madeira → Río Segundo, Cba.", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LBPD-948", note: "Candidato FamilySearch (Gen XII, 7 fuentes coloniales: dote 1590, protocolo AGN 1630, testamento 1648): n. Funchal, Madeira; f. Río Segundo, Córdoba.", x: 130, y: 535 },
  { id: "G12_JUANA_ARROYO", name: "Juana de Arroyo (Ludueña)", birth: "c. 1576 – 1625", place: "Córdoba (m. 1590)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/M2JZ-R2Q", note: "Candidata FamilySearch (Gen XII, 8 fuentes): casada 21 sep 1590 en Córdoba con Manuel Rodríguez Ravanal.", x: 1031, y: 535 },
  { id: "G12_BLAS_GUT", name: "Blas Gutiérrez", birth: "c. 1600", place: "Córdoba colonial (11 fuentes)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/G46Y-YLR", note: "Candidato FamilySearch (Gen XII, 11 fuentes parroquiales de Córdoba): padre de Pascuala Gutiérrez Jacome.", x: 1265, y: 535 },
  { id: "G12_MARIA_JAC", name: "María Jacome", birth: "c. 1604", place: "Córdoba colonial (8 fuentes)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/G46B-S9B", note: "Candidata FamilySearch (Gen XII, 8 fuentes): madre de Pascuala Gutiérrez Jacome.", x: 1485, y: 535 },

  // GEN XI — 1613–1650 (Córdoba colonial, y = 700)
  { id: "G11_JUAN_LUD", name: "Juan de Ludueña R. Arroyo", birth: "n. 1613", place: "Catedral de Córdoba (m. 1650)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/2H27-SNS", note: "Candidato FamilySearch (Gen XI, 8 fuentes): casado el 30 ago 1650 en la Catedral Ntra. Sra. de la Asunción, Córdoba con Pascuala Gutiérrez Jacome.", x: 240, y: 700 },
  { id: "G11_PASCUALA", name: "Pascuala Gutiérrez Jacome", birth: "n. 1630", place: "Catedral de Córdoba (m. 1650)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/99RN-6M6", note: "Candidata FamilySearch (Gen XI, 8 fuentes): casada el 30 ago 1650 en la Catedral de Córdoba.", x: 460, y: 700 },

  // GEN X — c. 1655 (Córdoba colonial, y = 865)
  { id: "G10_ANT_LUD", name: "Antonio Ludueña", birth: "c. 1655 – 1743", place: "Córdoba colonial", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LYV8-C7Y", note: "Candidato FamilySearch (Gen X, 10 fuentes): padre de Ana Francisca Ludueña.", x: 350, y: 865 },
  { id: "G10_ANA_IRALA", name: "Ana Álvarez de Irala", birth: "c. 1660", place: "Córdoba colonial", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LYV8-89D", note: "Candidata FamilySearch (Gen X, 7 fuentes): esposa de Antonio Ludueña.", x: 570, y: 865 },

  // GEN IX — c. 1690 (Santa Fe / Rosario colonial, y = 1030)
  { id: "G9_JOSEPH_VIL", name: "Joseph González de Villarroel", birth: "c. 1690 – 1769", place: "Santa Fe → Rosario (m. 1718)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/GHFG-HP5", note: "Candidato FamilySearch (Gen IX, 11 fuentes parroquiales coloniales): casado el 5 nov 1718 en Catedral Todos los Santos, Santa Fe; f. 25 oct 1769 en Rosario.", x: 20, y: 1030 },
  { id: "G9_ANA_LUD", name: "Ana Francisca Ludueña", birth: "c. 1699", place: "Santa Fe / Córdoba (m. 1718)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/GHFG-CZ4", note: "Candidata FamilySearch (Gen IX, 11 fuentes): esposa de Joseph González de Villarroel.", x: 460, y: 1030 },

  // GEN VIII — 1731 (Rosario colonial, y = 1195)
  { id: "G8_IGNACIO", name: "Ignacio Villarroel Ludueña", birth: "baut. 9 sep 1731", place: "Rosario, Santa Fe (m. 1752)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/G3CW-7Y4", note: "Candidato FamilySearch (Gen VIII, 17 fuentes): baut. 9 sep 1731 en Ntra. Sra. del Rosario; casado 9 ene 1752 con María Josefa Moreyra.", x: 20, y: 1195 },
  { id: "G8_MJOSEFA", name: "María Josefa Moreyra", birth: "c. 1732 – 1761", place: "Rosario, Santa Fe", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/GZGQ-LL1", note: "Candidata FamilySearch (Gen VIII, 9 fuentes): f. 8 nov 1761 en Rosario; hija de Juan Antonio Moreyra y María Ana Basualdo.", x: 240, y: 1195 },

  // GEN VII — 1760–1780 (Rosario, Coronda + Chivasso s. XVIII, y = 1360)
  { id: "G7_FRANCISCO", name: "Francisco Villarroel Moreyra", birth: "c. 1760 – 1816", place: "Rosario, Santa Fe (45 fuentes)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KGRV-Y9N", note: "Candidato FamilySearch (Gen VII, 45 fuentes): f. 15 sep 1816 Rosario; casado 17 jun 1787 con María Magdalena Ayrala.", x: 20, y: 1360 },
  { id: "G7_MAGDALENA", name: "María Magdalena Ayrala", birth: "1769 – 1842", place: "Rosario, Santa Fe (m. 1787)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KGRV-Y9V", note: "Candidata FamilySearch (Gen VII, 31 fuentes): n. 31 jul 1769, f. 17 mar 1842 Rosario.", x: 240, y: 1360 },
  { id: "G7_BENITO", name: "Benito Medina", birth: "n. 1775", place: "Coronda, Santa Fe (m. 1802)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/GJTB-RS8", note: "Candidato FamilySearch (Gen VII): casado 4 ago 1802 en Coronda con María Lorenza Gómez.", x: 465, y: 1360 },
  { id: "G7_LORENZA", name: "María Lorenza Gómez", birth: "n. 1780", place: "Coronda, Santa Fe (m. 1802)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/GJTB-NWV", note: "Candidata FamilySearch (Gen VII): madre de María Hilaria Medina (1810).", x: 685, y: 1360 },
  { id: "G7_MARIANO", name: "José Mariano Baigorri", birth: "n. 1770", place: "Coronda, Santa Fe (m. 1791)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/G7TF-8NR", note: "Candidato FamilySearch (Gen VII): casado 24 ene 1791 en Coronda con María de la Trinidad Leiva.", x: 910, y: 1360 },
  { id: "G7_TRINIDAD", name: "María de la Trinidad Leiva", birth: "n. 1771", place: "Coronda, Santa Fe (m. 1791)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/G7TF-RHL", note: "Candidata FamilySearch (Gen VII): madre de Manuel Baigorri (1803).", x: 1130, y: 1360 },
  { id: "G7_ANT_CENA_SR", name: "Antonio Cena", birth: "s. XVIII", place: "Chivasso, Torino (Dioc. Ivrea)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/P3DR-YB4", note: "Candidato FamilySearch (Diocesi di Ivrea): padre de Mattia Cena (1786, Chivasso).", x: 1865, y: 1360 },
  { id: "G7_MADD_CENA", name: "Maddalena Cena", birth: "s. XVIII", place: "Chivasso, Torino (Dioc. Ivrea)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/P3DT-QHT", note: "Candidata FamilySearch (Diocesi di Ivrea): madre de Mattia Cena (1786, Chivasso).", x: 2085, y: 1360 },
  { id: "G7_GIOV_POG", name: "Giovanni Pogliano", birth: "s. XVIII–XIX", place: "Chivasso (Dioc. Ivrea)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/P3DT-7MD", note: "Candidato FamilySearch (pista Diocesi di Ivrea): padre de Maria Pogliano.", x: 2315, y: 1360 },
  { id: "G7_AGNESE_POG", name: "Agnese Pogliano", birth: "s. XVIII–XIX", place: "Chivasso (pista Ivrea)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/research-help/P3DT-7MD", note: "Pista Diocesi di Ivrea en perfil P3DT-7MD: esposa de Giovanni Pogliano.", x: 2535, y: 1360 },

  // GEN VI — 1786–1815 (Rosario/Barrancas + Chivasso, Italia, y = 1530)
  { id: "G6_CIPRIANO_1799", name: "Cipriano Villarroel", birth: "1799 – 1841", place: "Rosario, Santa Fe", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDB1-334", note: "Candidato FamilySearch (Gen VI, 13 fuentes): baut. 24 oct 1799 Rosario; casado 5 ago 1830 con María Hilaria Medina; f. 22 jul 1841.", x: 20, y: 1530 },
  { id: "G6_HILARIA", name: "María Hilaria Medina", birth: "baut. 1810", place: "Barrancas → Rosario, SF", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KGFB-KQD", note: "Candidata FamilySearch (Gen VI, 13 fuentes): baut. 3 ago 1810 en San Jerónimo, Barrancas.", x: 240, y: 1530 },
  { id: "G6_MANUEL", name: "Manuel Baigorri", birth: "baut. 1803", place: "Barrancas / Coronda, SF", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KG52-G4N", note: "Candidato FamilySearch (Gen VI, 13 fuentes): baut. 13 jun 1803 en San Jerónimo, Barrancas.", x: 475, y: 1530 },
  { id: "G6_MARTINA", name: "María Martina Gómez", birth: "baut. 1815", place: "Barrancas / Coronda, SF", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KG5X-6TR", note: "Candidata FamilySearch (Gen VI, 13 fuentes): baut. 21 jul 1815 en San Jerónimo, Barrancas.", x: 695, y: 1530 },
  { id: "G6_MATTIA_CENA", name: "Mattia Cena", birth: "1786 – 1858", place: "Chivasso, Torino, Italia", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/G7Z5-6F1", note: "Candidato FamilySearch (Gen VI, 4 fuentes): n. 29 nov 1786 Chivasso; casado 19 abr 1830 con Maria Pogliano; f. 1 feb 1858 Chivasso.", x: 1975, y: 1530 },
  { id: "G6_MARIA_POG", name: "Maria Pogliano", birth: "s. XIX", place: "Chivasso, Torino, Italia", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/GC9B-2QR", note: "Candidata FamilySearch (Gen VI, 2 fuentes): hija de Giovanni Pogliano; casada 19 abr 1830 en Chivasso con Mattia Cena.", x: 2425, y: 1530 },
  { id: "G6_FRANC_FOR", name: "Francesco Foresto", birth: "– 1859", place: "Chivasso, Torino, Italia", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/GQKC-C3K", note: "Candidato FamilySearch (Gen VI): f. 13 sep 1859 Chivasso; padre de Margherita Foresto.", x: 2665, y: 1530 },
  { id: "G6_ROSA_BAIL", name: "Rosa Bailetto", birth: "1800 – 1892", place: "Chivasso, Torino, Italia", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/GC9B-93M", note: "Candidata FamilySearch (Gen VI, 2 fuentes): contadina, f. 17 nov 1892 Chivasso; madre de Margherita Foresto.", x: 2885, y: 1530 },

  // GEN V — Trastatarabuelos (y = 1700)
  { id: "G5_JOSE", name: "José Villarroel", birth: "s. XIX", place: "Rosario / Santa Fe", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KGTV-F7C", note: "Candidato FamilySearch (Gen V): padre de José Cipriano Villaruel (confirmado en matrimonio 1885 QGV6-661B).", x: 130, y: 1700 },
  { id: "G5_JACINTA", name: "María Jacinta Baigorry", birth: "1836", place: "Rosario, Santa Fe", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/KG52-G4F", note: "Candidata FamilySearch (Gen V): baut. 19 may 1837 en Ntra. Sra. del Rosario, Santa Fe.", x: 585, y: 1700 },
  { id: "G5_ROSARIO", name: "María del Rosario Ferreyra", birth: "s. XIX", place: "San Lorenzo, Santa Fe", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/GR9Q-CBQ", note: "Candidata FamilySearch (Gen V): madre de Irenea Ferreyra (confirmada en matrimonio 1885 QGV6-661B).", x: 825, y: 1700 },
  { id: "G5_FELIS", name: "Felis Geremia", birth: "s. XIX", place: "Italia → Casilda*", status: "candidate", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:QGX6-5JHR?lang=es", note: "Candidato FamilySearch (Gen V): padre de Rafael Geremia en matrimonio 1888 en Casilda (coincide con nombres de hijos Filomena 1906 y Rafael Félix 1907).", x: 1070, y: 1700 },
  { id: "G5_FILOMENA", name: "Filomena Vallante", birth: "s. XIX", place: "Italia → Casilda*", status: "candidate", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:QGX6-5JHR?lang=es", note: "Candidata FamilySearch (Gen V): madre de Rafael Geremia en matrimonio 1888 en Casilda.", x: 1290, y: 1700 },
  { id: "G5_ANTONIO_POG", name: "Antonio Pogliano", birth: "s. XIX", place: "Torino, Piamonte, Italia", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/PWK9-TSH", note: "Candidato FamilySearch (Gen V): padre de Angelo Pogliano (1864, Torino, Piamonte).", x: 1535, y: 1700 },
  { id: "G5_VALEURA", name: "Valeura", birth: "s. XIX", place: "Torino, Piamonte, Italia", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/PWKS-FR8", note: "Candidata FamilySearch (Gen V): madre de Angelo Pogliano (1864, Torino, Piamonte).", x: 1755, y: 1700 },
  { id: "G5_ANT_CENA", name: "Antonio Cena", birth: "baut. 1839", place: "Chivasso, Torino, Italia", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDDP-XT8", note: "Candidato FamilySearch (Gen V, 13 fuentes): baut. 24 nov 1839 Chivasso; casado 26 abr 1864 en Santa Maria Assunta, Chivasso con Margherita Foresto.", x: 1975, y: 1700 },
  { id: "G5_MARGHERITA", name: "Margherita Foresto", birth: "n. 1840", place: "Chivasso, Torino, Italia", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/GSRQ-XB7", note: "Candidata FamilySearch (Gen V, 12 fuentes): contadina, n. 1840 Chivasso; hija de Francesco Foresto y Rosa Bailetto.", x: 2195, y: 1700 },
  { id: "I019", name: "Domenico Raimondo", birth: "s. XIX", place: "Campobasso, Molise → Inriville", status: "confirmed", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:KDG2-1T3?lang=es", note: "Confirmado (S004 + S006): padre de Mariantonia Raimondo (n. 11 jul 1882 Campobasso) y Luigi (1889 Campobasso); padrino en Inriville (10 jul 1914). Tree: GL3F-55F.", x: 2425, y: 1700 },
  { id: "I020", name: "Maria Di Biase", birth: "s. XIX", place: "Campobasso, Molise → Inriville", status: "confirmed", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:KDG2-1T3?lang=es", note: "Confirmada (S004 + S006): madre de Mariantonia Raimondo (1882 Campobasso); madrina en Inriville (10 jul 1914). Tree: GL3F-JFZ.", x: 2645, y: 1700 },
  { id: "G5_GIORGIO_ORSO", name: "Giorgio Orso", birth: "1843 – 1895", place: "Carrara, Toscana (Singapore 1885)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/G34S-2SC", note: "Candidato FamilySearch (Gen V): nacido en Carrara, Toscana; arribó el 7 ene 1885 (Génova → Bs. As.) en el barco Singapore; Censo 1895 Melincué (MW4Z-H51).", x: 2880, y: 1700 },
  { id: "G5_ANNUNZIATA", name: "Annunziata Maula", birth: "n. 1854", place: "Carrara, Toscana (Singapore 1885)", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/G34S-VMR", note: "Candidata FamilySearch (Gen V): esposa de Giorgio Orso, nacida en Carrara, Toscana; arribó en el barco Singapore (7 ene 1885).", x: 3100, y: 1700 },
  { id: "G5_PIETRO_DEZ", name: "Pietro Dezzotti", birth: "s. XIX", place: "Italia → S. José de la Esquina", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LT4N-312", note: "Candidato FamilySearch (Gen V): padre de Teresa Dessotti (1890–1970).", x: 3335, y: 1700 },
  { id: "G5_ADRIANNA", name: "Adrianna Scudeler", birth: "s. XIX", place: "Italia → S. José de la Esquina", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/LT4N-312", note: "Candidata FamilySearch (Gen V): madre de Teresa Dessotti (1890–1970).", x: 3555, y: 1700 },

  // GEN IV — Tatarabuelos (y = 1875)
  { id: "G4_CIPRIANO", name: "José Cipriano Villaruel", birth: "1866", place: "Barrancas / San Lorenzo, SF", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/2769-ZCT", note: "Candidato FamilySearch: baut. 16 sep 1868 Barrancas; casado 9 sep 1885 San Lorenzo (QGV6-661B); Censo 1895 Carcarañá (MWZQ-WNK).", x: 357, y: 1875 },
  { id: "G4_IRENEA", name: "Irenea Ferreyra", birth: "1867", place: "San Lorenzo / Carcarañá, SF", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/L4R2-JV9", note: "Candidata FamilySearch: casada 9 sep 1885 en San Lorenzo; Censo 1895 Carcarañá (MWZQ-WNH).", x: 825, y: 1875 },
  { id: "G4_RAFAEL", name: "Rafael Geremía", birth: "c. 1864", place: "Monte Maíz / Casilda", status: "candidate", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:VKMH-HGS?lang=es", note: "Candidato FamilySearch: padre de Juana (1904, Monte Maíz), Filomena (1906, San José de la Esquina) y Rafael Félix (1907, Casilda).", x: 1180, y: 1875 },
  { id: "G4_ANGELA", name: "Ángela Mariano", birth: "s. XIX", place: "Monte Maíz / Casilda", status: "candidate", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:VKMH-HGS?lang=es", note: "Candidata FamilySearch: madre de Juana (1904), Filomena (1906) y Rafael Félix Geremia (1907).", x: 1405, y: 1875 },
  { id: "G4_ANGEL", name: "Ángel (Angelo) Pogliano", birth: "1864", place: "Torino → Chivasso → Cruz Alta", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/27TN-W9S", note: "Candidato FamilySearch: n. 1864 Torino; casado 28 abr 1889 en Chivasso, Piamonte con Anna Maria Cena; familia en Serodino (1894), Totoras (1896) y Cruz Alta (1912).", x: 1645, y: 1875 },
  { id: "G4_ANA", name: "Anna Maria Cena (Chena)", birth: "4 ene 1867", place: "Chivasso, Torino, Italia", status: "candidate", fsUrl: "https://www.familysearch.org/es/tree/person/details/PWK5-PL6", note: "Candidata FamilySearch (11 fuentes): casada 28 abr 1889 en Chivasso, Torino, Piamonte con Angelo Pogliano.", x: 1870, y: 1875 },
  { id: "I017", name: "Antonio Palladino", birth: "doc. 1914–1925", place: "Campobasso* → Inriville, Cba.", status: "confirmed", fsUrl: "https://www.familysearch.org/ark:/61903/3:1:S3HY-65J9-Z4L", note: "Confirmado en Capilla de Yurriville (Inriville, 10 jul 1914, S004) y escrituras notariales de Cruz Alta / Marcos Juárez (1917–1925, compra a familia Araya). 8 Antonio Palladino nacieron en Campobasso entre 1877–1884.", x: 2120, y: 1875 },
  { id: "I013", name: "María Antonia Raimondo", birth: "11 jul 1882", place: "Campobasso, Molise → Inriville", status: "confirmed", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:KDG2-1T3?lang=es", note: "Nacida el 11 jul 1882 en Campobasso, Molise, Italia (S006), hija de Domenico Raimondo y Maria Di Biase; confirmada en Inriville (10 jul 1914, S004).", x: 2535, y: 1875 },
  { id: "G4_JUAN_ORSO", name: "Juan Bautista Orso", birth: "22 mar 1887", place: "Sta. Teresa, SF → Cruz Alta", status: "candidate", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:Q2WG-Z7FP", note: "Candidato FamilySearch (Gen IV): n. 22 mar 1887 Santa Teresa, SF; casado 23 sep 1912 en Cruz Alta con Teresa Dessotti; padre de Inés Orso (confirmada en Saladillo, 10 jul 1914).", x: 2990, y: 1875 },
  { id: "G4_TERESA_DES", name: "Teresa Dessotti", birth: "1890 – 1970", place: "S. José de la Esquina → Cruz Alta", status: "candidate", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:Q2WG-Z7FP", note: "Candidata FamilySearch (Gen IV): n. 18 may 1890 San José de la Esquina, SF; madre de Inés Orso (Saladillo, 10 jul 1914).", x: 3445, y: 1875 },

  // GEN III — Bisabuelos (y = 2050)
  { id: "I010", name: "José Deolindo Villarruel", birth: "c. 22 mar 1894*", place: "Froilán Palacios, Santa Fe*", status: "family", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:QGX6-T4BN?lang=es", note: "Nombre confirmado por familia (S002). Fecha y lugar de nacimiento corresponden al candidato de alta probabilidad en FamilySearch (baut. 8 abr 1894 Serodino; tarjeta militar 6TH9-GTL8).", x: 591, y: 2050 },
  { id: "I011", name: "Juana Geremia", birth: "c. 24 jun 1904*", place: "Monte Maíz / Bell Ville, Cba.*", status: "family", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:VKMH-HGS?lang=es", note: "Nombre confirmado por familia (S002). Fecha y lugar corresponden al bautismo hallado en Monte Maíz / Bell Ville (pendiente confirmar con acta 1938 en CiDi).", x: 1292, y: 2050 },
  { id: "I008", name: "Pogliano", birth: "s. XIX–XX", place: "Marcos Juárez / Chivasso*", status: "family", fsUrl: "https://www.familysearch.org/es/tree/person/details/G5T8-1KQ", note: "Bisabuelo paterno (nombre pendiente de acta de Olga Pogliano ~1941; candidatos hijos de Ángel Pogliano × Anna Maria Cena: Alessio 1890, Antonio 1890, José Isidro 1896).", x: 1757, y: 2050 },
  { id: "I009", name: "Daniele", birth: "s. XIX–XX", place: "Marcos Juárez / Sur Italia", status: "family", note: "Bisabuela paterna (nombre de pila pendiente de acta de Olga Pogliano ~1941).", x: 1985, y: 2050 },
  { id: "I012", name: "Juan Palladino", birth: "c. 1903", place: "Inriville (conf. 10 jul 1914)", status: "confirmed", fsUrl: "https://www.familysearch.org/ark:/61903/3:1:S3HY-65J9-Z4L", note: "Confirmado en Capilla de Yurriville (Inriville) el 10 jul 1914 con 11 años junto a sus hermanos María (12) y Luís (9), hijos de Antonio Paladino y María Antonia Raimondo (S004).", x: 2327, y: 2050 },
  { id: "I018", name: "Inés Orso", birth: "c. 1913*", place: "Saladillo / Cruz Alta (1914)*", status: "family", fsUrl: "https://www.familysearch.org/ark:/61903/3:1:S3HY-65J9-ZQL", note: "Bisabuela materna confirmada en S003. Confirmación en Capilla del Saladillo (10 jul 1914, S005) como hija de Juan B. Orso y Teresa Dessotti.", x: 3217, y: 2050 },
  { id: "I014", name: "Jacinto Rossi", birth: "s. XIX–XX", place: "Argentina / Italia", status: "family", note: "Bisabuelo materno confirmado en S003.", x: 3460, y: 2050 },
  { id: "I015", name: "María Magdalena Cadó", birth: "s. XIX–XX", place: "Córdoba / Piamonte–Bretaña", status: "family", note: "Bisabuela materna confirmada en S003 (con tilde: Cadó). Parientes Cadó detectados en Córdoba y Villa María.", x: 3685, y: 2050 },

  // GEN II — Abuelos (y = 2225)
  { id: "I004", name: "Deolindo Eldo Villarruel", birth: "c. 1938", place: "Inriville / Córdoba, Arg.", status: "family", note: "Abuelo paterno (S002).", x: 941, y: 2225 },
  { id: "I005", name: "Olga Pogliano", birth: "c. 1941", place: "Inriville / Córdoba, Arg.", status: "family", note: "Abuela paterna (S002).", x: 1871, y: 2225 },
  { id: "I006", name: "Osvaldo Leoncio Palladino", birth: "c. 1933", place: "Inriville / Córdoba, Arg.", status: "family", note: "Abuelo materno (S002 + S003).", x: 2772, y: 2225 },
  { id: "I007", name: "Yudith (Judit) Rossi", birth: "c. 1935", place: "Inriville / Córdoba, Arg.", status: "family", note: "Abuela materna (S002 + S003).", x: 3572, y: 2225 },

  // GEN I — Padres (y = 2400)
  { id: "I002", name: "José Luis Villarruel", birth: "1963", place: "Inriville, Córdoba", status: "confirmed", note: "Padre (S002).", x: 1406, y: 2400 },
  { id: "I003", name: "Jaqueline M. A. Palladino", birth: "1963", place: "Inriville, Córdoba", status: "confirmed", note: "Madre (S002).", x: 3172, y: 2400 },

  // GEN 0 — Yo (y = 2570)
  { id: "I001", name: "Santiago Villarruel Palladino", birth: "Actual", place: "Córdoba, Argentina", status: "confirmed", note: "Raíz del archivo familiar.", x: 2289, y: 2570 },
];

const pedigreeMarriages: MarriageSpec[] = [
  // Gen XV -> Gen XIV -> Gen XIII -> Gen XII -> Gen XI
  { leftId: "G15_LORENZO_LUD", rightId: "G15_ISABEL_GOM", childId: "G14_PEDRO_LUD", candidate: true },
  { leftId: "G15_MIGUEL_ARR", rightId: "G15_CATALINA_SAN", childId: "G14_JUANA_ARR", candidate: true },
  { leftId: "G14_PEDRO_LUD", rightId: "G14_JUANA_ARR", childId: "G13_JUAN_LUD", candidate: true },
  { leftId: "G13_MANUEL_ROD", rightId: "G13_INACIA_GOM", childId: "G12_MANUEL_RAV", candidate: true },
  { leftId: "G13_JUAN_LUD", rightId: "G13_ISABEL_ROS", childId: "G12_JUANA_ARROYO", candidate: true },
  { leftId: "G12_MANUEL_RAV", rightId: "G12_JUANA_ARROYO", childId: "G11_JUAN_LUD", candidate: true },
  { leftId: "G12_BLAS_GUT", rightId: "G12_MARIA_JAC", childId: "G11_PASCUALA", candidate: true },
  // Gen XI -> Gen X -> Gen IX -> Gen VIII -> Gen VII
  { leftId: "G11_JUAN_LUD", rightId: "G11_PASCUALA", childId: "G10_ANT_LUD", candidate: true },
  { leftId: "G10_ANT_LUD", rightId: "G10_ANA_IRALA", childId: "G9_ANA_LUD", candidate: true },
  { leftId: "G9_JOSEPH_VIL", rightId: "G9_ANA_LUD", childId: "G8_IGNACIO", candidate: true },
  { leftId: "G8_IGNACIO", rightId: "G8_MJOSEFA", childId: "G7_FRANCISCO", candidate: true },
  // Gen VII -> Gen VI
  { leftId: "G7_FRANCISCO", rightId: "G7_MAGDALENA", childId: "G6_CIPRIANO_1799", candidate: true },
  { leftId: "G7_BENITO", rightId: "G7_LORENZA", childId: "G6_HILARIA", candidate: true },
  { leftId: "G7_MARIANO", rightId: "G7_TRINIDAD", childId: "G6_MANUEL", candidate: true },
  { leftId: "G7_ANT_CENA_SR", rightId: "G7_MADD_CENA", childId: "G6_MATTIA_CENA", candidate: true },
  { leftId: "G7_GIOV_POG", rightId: "G7_AGNESE_POG", childId: "G6_MARIA_POG", candidate: true },
  // Gen VI -> Gen V
  { leftId: "G6_CIPRIANO_1799", rightId: "G6_HILARIA", childId: "G5_JOSE", candidate: true },
  { leftId: "G6_MANUEL", rightId: "G6_MARTINA", childId: "G5_JACINTA", candidate: true },
  { leftId: "G6_MATTIA_CENA", rightId: "G6_MARIA_POG", childId: "G5_ANT_CENA", candidate: true },
  { leftId: "G6_FRANC_FOR", rightId: "G6_ROSA_BAIL", childId: "G5_MARGHERITA", candidate: true },
  // Gen V -> Gen IV
  { leftId: "G5_JOSE", rightId: "G5_JACINTA", childId: "G4_CIPRIANO", candidate: true },
  { leftId: "G5_FELIS", rightId: "G5_FILOMENA", childId: "G4_RAFAEL", candidate: true },
  { leftId: "G5_ANTONIO_POG", rightId: "G5_VALEURA", childId: "G4_ANGEL", candidate: true },
  { leftId: "G5_ANT_CENA", rightId: "G5_MARGHERITA", childId: "G4_ANA", candidate: true },
  { leftId: "I019", rightId: "I020", childId: "I013" },
  { leftId: "G5_GIORGIO_ORSO", rightId: "G5_ANNUNZIATA", childId: "G4_JUAN_ORSO", candidate: true },
  { leftId: "G5_PIETRO_DEZ", rightId: "G5_ADRIANNA", childId: "G4_TERESA_DES", candidate: true },
  // Gen IV -> Gen III
  { leftId: "G4_CIPRIANO", rightId: "G4_IRENEA", childId: "I010", candidate: true },
  { leftId: "G4_RAFAEL", rightId: "G4_ANGELA", childId: "I011", candidate: true },
  { leftId: "G4_ANGEL", rightId: "G4_ANA", childId: "I008", candidate: true },
  { leftId: "I017", rightId: "I013", childId: "I012" },
  { leftId: "G4_JUAN_ORSO", rightId: "G4_TERESA_DES", childId: "I018", candidate: true },
  // Gen III -> Gen II
  { leftId: "I010", rightId: "I011", childId: "I004" },
  { leftId: "I008", rightId: "I009", childId: "I005" },
  { leftId: "I012", rightId: "I018", childId: "I006" },
  { leftId: "I014", rightId: "I015", childId: "I007" },
  // Gen II -> Gen I
  { leftId: "I004", rightId: "I005", childId: "I002" },
  { leftId: "I006", rightId: "I007", childId: "I003" },
  // Gen I -> Yo
  { leftId: "I002", rightId: "I003", childId: "I001" },
];

const singleParentEdges: { parentId: string; childId: string; candidate?: boolean }[] = [
  { parentId: "G5_ROSARIO", childId: "G4_IRENEA", candidate: true },
  { parentId: "G14_BLAS_ROS", childId: "G13_ISABEL_ROS", candidate: true },
];

const nodeMap = new Map(pedigreeNodes.map((n) => [n.id, n]));

function branchTheme(id: string): string {
  if (id === "I001") return "branch-gold";
  if (/^(G15_|G14_|G13_|G12_|G11_|G10_|G9_|G8_|G7_(FRANCISCO|MAGDALENA|BENITO|LORENZA|MARIANO|TRINIDAD)|G6_(CIPRIANO|HILARIA|MANUEL|MARTINA)|G5_(JOSE|JACINTA|ROSARIO)|G4_(CIPRIANO|IRENEA)|I010|I004|I002)/.test(id)) {
    return "branch-blue"; // Villarruel / Ludueña / Baigorri
  }
  if (/^(G5_(FELIS|FILOMENA)|G4_(RAFAEL|ANGELA)|I011)/.test(id)) {
    return "branch-teal"; // Geremía
  }
  if (/^(G7_(ANT_CENA|MADD_CENA|GIOV_POG|AGNESE_POG)|G6_(MATTIA|MARIA_POG|FRANC_FOR|ROSA_BAIL)|G5_(ANTONIO_POG|VALEURA|ANT_CENA|MARGHERITA)|G4_(ANGEL|ANA)|I008|I009|I005)/.test(id)) {
    return "branch-green"; // Pogliano / Cena / Daniele
  }
  if (/^(I019|I020|I017|I013|I012|I006|I003)/.test(id)) {
    return "branch-red"; // Palladino / Raimondo / Di Biase
  }
  if (/^(G5_(GIORGIO_ORSO|ANNUNZIATA|PIETRO_DEZ|ADRIANNA)|G4_(JUAN_ORSO|TERESA_DES)|I018)/.test(id)) {
    return "branch-plum"; // Orso / Dessotti
  }
  return "branch-amber"; // Rossi / Cadó
}

const svgLines = pedigreeMarriages
  .map((m) => {
    const L = nodeMap.get(m.leftId)!;
    const R = nodeMap.get(m.rightId)!;
    const C = nodeMap.get(m.childId)!;
    const lx = L.x + NODE_W;
    const ly = L.y + NODE_H / 2;
    const rx = R.x;
    const ry = R.y + NODE_H / 2;
    const midX = (lx + rx) / 2;
    const cx = C.x + NODE_W / 2;
    const cy = C.y;
    const midY = ly + (cy - ly) * 0.55;
    const theme = branchTheme(m.childId);
    const cls = m.candidate ? `branch branch-candidate ${theme}` : `branch ${theme}`;
    return `
      <g class="edge-group${m.candidate ? " is-candidate" : ""}">
        <line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" class="${cls}" />
        <circle cx="${midX}" cy="${ly}" r="4.5" class="marriage-dot ${theme}" />
        <path d="M ${midX} ${ly} V ${midY} H ${cx} V ${cy}" class="${cls}" />
      </g>`;
  })
  .join("");

const svgSingleLines = singleParentEdges
  .map((e) => {
    const P = nodeMap.get(e.parentId)!;
    const C = nodeMap.get(e.childId)!;
    const px = P.x + NODE_W / 2;
    const py = P.y + NODE_H;
    const cy = C.y;
    const theme = branchTheme(e.childId);
    const cls = e.candidate ? `branch branch-candidate ${theme}` : `branch ${theme}`;
    return `<g class="edge-group${e.candidate ? " is-candidate" : ""}"><path d="M ${px} ${py} V ${cy}" class="${cls}" /></g>`;
  })
  .join("");

const svgNodes = pedigreeNodes
  .map((n) => {
    const isCand = n.status === "candidate";
    const theme = branchTheme(n.id);
    const boxCls = `ped-box ${theme}${isCand ? " ped-candidate" : ""}`;
    return `
      <g class="ped-node ${theme}${isCand ? " is-candidate" : ""}" transform="translate(${n.x}, ${n.y})"
         tabindex="0" role="button"
         data-name="${esc(n.name)}"
         data-birth="${esc(n.birth)}"
         data-place="${esc(n.place)}"
         data-status="${esc(n.status)}"
         data-note="${esc(n.note ?? "")}"
         data-fs="${esc(n.fsUrl ?? "")}"
         data-pid="${esc(n.id)}">
        <rect width="${NODE_W}" height="${NODE_H}" rx="12" class="${boxCls}" />
        <rect x="0" y="0" width="${NODE_W}" height="6" rx="3" class="ped-cap ${theme}" />
        <text x="${NODE_W / 2}" y="31" text-anchor="middle" class="ped-name">${esc(n.name)}</text>
        <text x="${NODE_W / 2}" y="50" text-anchor="middle" class="ped-birth ${theme}">${esc(n.birth)}</text>
        <text x="${NODE_W / 2}" y="68" text-anchor="middle" class="ped-place">${esc(n.place)}</text>
      </g>`;
  })
  .join("");

const treeHtml = `
<section class="pedigree-stage is-pure-fullscreen" id="pedigree-stage">
  <div class="floating-topbar">
    <a href="index.html" class="float-pill float-back" aria-label="Volver al inicio">← Inicio</a>
    <div class="float-jumps" role="group" aria-label="Ir a generación">
      <button type="button" class="float-pill jump-btn is-active" data-jump="root">Yo / Abuelos</button>
      <button type="button" class="float-pill jump-btn" data-jump="1914">1900s</button>
      <button type="button" class="float-pill jump-btn" data-jump="1800">1800s</button>
      <button type="button" class="float-pill jump-btn" data-jump="1500">1500s</button>
    </div>
    <label class="float-pill float-toggle" title="Mostrar candidatos FamilySearch">
      <input type="checkbox" id="toggle-candidates" checked />
      <span>FS</span>
    </label>
  </div>

  <div class="pedigree-viewport" id="pedigree-viewport">
    <svg id="pedigree-svg" viewBox="0 0 3920 2690" xmlns="http://www.w3.org/2000/svg" class="pedigree-svg">
      <!-- Etiquetas de generación -->
      <text x="16" y="26" class="gen-axis is-candidate">GEN XV · c. 1500 (TOLEDO / VALLADOLID)</text>
      <text x="16" y="191" class="gen-axis is-candidate">GEN XIV · 1514–1522 (ESPAÑA → CÓRDOBA)</text>
      <text x="16" y="356" class="gen-axis is-candidate">GEN XIII · 1540–1559 (MADEIRA / VALLADOLID / SGO.)</text>
      <text x="16" y="521" class="gen-axis is-candidate">GEN XII · 1568–1604 (CÓRDOBA COLONIAL)</text>
      <text x="16" y="686" class="gen-axis is-candidate">GEN XI · 1613–1650 (CATEDRAL DE CÓRDOBA)</text>
      <text x="16" y="851" class="gen-axis is-candidate">GEN X · c. 1655 (CÓRDOBA)</text>
      <text x="16" y="1016" class="gen-axis is-candidate">GEN IX · c. 1690 (SANTA FE / ROSARIO)</text>
      <text x="16" y="1181" class="gen-axis is-candidate">GEN VIII · 1731 (ROSARIO)</text>
      <text x="16" y="1346" class="gen-axis is-candidate">GEN VII · 1760–1780 (ROSARIO / CORONDA / CHIVASSO)</text>
      <text x="16" y="1516" class="gen-axis is-candidate">GEN VI · 1786–1815 (SANTA FE / CHIVASSO)</text>
      <text x="16" y="1686" class="gen-axis is-candidate">GEN V · TRASTATARABUELOS</text>
      <text x="16" y="1861" class="gen-axis">GEN IV · TATARABUELOS</text>
      <text x="16" y="2036" class="gen-axis">GEN III · BISABUELOS</text>
      <text x="16" y="2211" class="gen-axis">GEN II · ABUELOS</text>
      <text x="16" y="2386" class="gen-axis">GEN I · PADRES</text>
      <text x="16" y="2556" class="gen-axis">ACTUAL</text>
      ${svgLines}
      ${svgSingleLines}
      ${svgNodes}
    </svg>
  </div>

  <div class="floating-zoom">
    <button type="button" id="zoom-out" class="float-icon" aria-label="Alejar">−</button>
    <button type="button" id="zoom-reset" class="float-icon" aria-label="Centrar en mí" title="Centrar en Yo">⊙</button>
    <button type="button" id="zoom-in" class="float-icon" aria-label="Acercar">+</button>
  </div>

  <aside class="node-inspector" id="node-inspector" hidden>
    <button type="button" class="inspector-close" id="inspector-close" aria-label="Cerrar">×</button>
    <span class="inspector-badge" id="ins-badge"></span>
    <h2 id="ins-name"></h2>
    <p class="inspector-meta" id="ins-meta"></p>
    <p class="inspector-note" id="ins-note"></p>
    <div class="inspector-actions" id="ins-actions"></div>
  </aside>
</section>
`;

// ============================================================================
// 4. GALERÍA Y DOCUMENTOS (galeria.html)
// ============================================================================
const galleryHtml = `
<section class="page-intro">
  <h1>Galería y documentos</h1>
  <p class="muted">Fotografías restauradas localmente (sin IA generativa) y documentos originales de la familia.</p>
</section>

<section class="gallery-grid">
  ${(photosDoc.photos ?? [])
    .map(
      (ph: any) => `
    <figure class="gallery-item" data-full="${esc(ph.public_path)}" data-caption="${esc(ph.title)} — ${esc(ph.caption)}">
      <img src="${esc(ph.public_path)}" alt="${esc(ph.title)}" loading="lazy" />
      <figcaption>
        <strong>${esc(ph.title)}</strong>
        <span>${esc(ph.estimated_date ?? "")}${ph.place ? ` · ${esc(ph.place)}` : ""}</span>
        <p>${esc(ph.caption)}</p>
      </figcaption>
    </figure>`
    )
    .join("")}
</section>

<div id="lightbox" class="lightbox" hidden aria-modal="true" role="dialog">
  <button type="button" class="lightbox-close" id="lightbox-close" aria-label="Cerrar">×</button>
  <img id="lightbox-img" src="" alt="" />
  <p id="lightbox-caption"></p>
</div>
`;

// ============================================================================
// 5. LÍNEA DE TIEMPO (linea-de-tiempo.html)
// ============================================================================
const timelineEvents = [
  { date: "1554", title: "Raíz hispánica colonial en Argentina", surnames: "Villarruel", desc: "Línea castellana (Castilla y León) con presencia colonial temprana en el actual territorio argentino, siglos antes de la gran inmigración europea." },
  { date: "1880 – 1920", title: "Gran inmigración italiana hacia la pampa gringa", surnames: "Cena · Pogliano · Daniele · Geremia · Palladino · Raimondo · Orso · Rossi · Cadó", desc: "Convergencia de familias del Piamonte, Lombardía, Véneto, Campania y Sicilia hacia el puerto de Buenos Aires y el corredor agrícola Córdoba – Santa Fe." },
  { date: "~1910", title: "Fundación de Inriville (Depto. Marcos Juárez)", surnames: "Inriville, Córdoba", desc: "Consolidación de la estación ferroviaria en el sudeste cordobés, donde se cruzarían las cuatro líneas abuelas de la familia." },
  { date: "c. 1933 – 1941", title: "Generación de los abuelos", surnames: "Osvaldo Leoncio Palladino (~1933) · Yudith Rossi (~1935) · Deolindo Eldo Villarruel (~1938) · Olga Pogliano (~1941)", desc: "Consolidación familiar en la región de Inriville y el departamento Marcos Juárez." },
  { date: "1963", title: "Generación de los padres en Inriville", surnames: "José Luis Villarruel · Jaqueline María Alejandra Palladino", desc: "Ambos nacidos en 1963 en Inriville, Córdoba." },
  { date: "2026", title: "Archivo genealógico digital", surnames: "Familia Villarruel Palladino", desc: "Estructuración de datos en JSON + GEDCOM 5.5.1, investigación documental por ramas Git y preservación fotográfica." },
];

const timelineHtml = `
<section class="page-intro">
  <h1>Línea de tiempo</h1>
  <p class="muted">Recorrido cronológico desde las raíces europeas hasta la historia reciente en Inriville, Córdoba.</p>
</section>

<ol class="timeline">
  ${timelineEvents
    .map(
      (ev) => `
    <li class="timeline-row">
      <div class="tl-year">${esc(ev.date)}</div>
      <div class="tl-content">
        <h2>${esc(ev.title)}</h2>
        <div class="tl-tags">${esc(ev.surnames)}</div>
        <p>${esc(ev.desc)}</p>
      </div>
    </li>`
    )
    .join("")}
</ol>
`;

// ============================================================================
// CSS (Warm Archival Minimalist — Zero AI-Slop)
// ============================================================================
const css = `:root {
  --bg: #faf8f4;
  --surface: #ffffff;
  --surface-soft: #f3efe7;
  --ink: #1c1b18;
  --muted: #6b665c;
  --accent: #2d5a43;
  --accent-soft: #e9f0ec;
  --border: #e6e0d4;
  --radius: 10px;
  --font-serif: "Newsreader", Georgia, "Times New Roman", serif;
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --scale: 1;
}

html[data-text-size="large"] { --scale: 1.15; }
html[data-text-size="xlarge"] { --scale: 1.3; }

* { box-sizing: border-box; }
html { font-size: calc(16px * var(--scale)); scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
img { max-width: 100%; display: block; }

/* Header */
.site-header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(250, 248, 244, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
}
.header-inner {
  max-width: 1040px;
  margin: 0 auto;
  padding: 0.9rem 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-serif);
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--ink);
}
.brand:hover { text-decoration: none; }
.brand-mark { color: var(--accent); font-size: 1.2rem; }
.site-nav { display: flex; gap: 1.25rem; flex-wrap: wrap; }
.nav-link { color: var(--muted); font-size: 0.92rem; padding-bottom: 2px; border-bottom: 1.5px solid transparent; }
.nav-link:hover { color: var(--ink); text-decoration: none; }
.nav-link.is-active { color: var(--ink); font-weight: 500; border-bottom-color: var(--accent); }
.tool-btn {
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 0.95rem;
  padding: 0.3rem 0.65rem;
  border-radius: 999px;
  cursor: pointer;
}
.tool-btn:hover { background: var(--surface-soft); }

/* Main container */
.page { max-width: 1040px; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
.muted { color: var(--muted); }

/* Letter Hero */
.letter-hero {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 3rem;
  align-items: center;
  padding: 1rem 0 3rem;
  border-bottom: 1px solid var(--border);
}
.display-title {
  font-family: var(--font-serif);
  font-size: clamp(2.1rem, 4vw, 3rem);
  font-weight: 500;
  line-height: 1.15;
  margin: 0 0 1.25rem;
  letter-spacing: -0.02em;
}
.lead { font-size: 1.08rem; margin: 0 0 1rem; color: var(--ink); }
.body-copy { color: var(--muted); margin: 0 0 1.25rem; }
.signature { font-family: var(--font-serif); font-style: italic; font-size: 1.1rem; margin: 0 0 1.5rem; }
.hero-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
.btn-primary {
  background: var(--accent);
  color: #fff;
  padding: 0.65rem 1.15rem;
  border-radius: 999px;
  font-size: 0.92rem;
  font-weight: 500;
}
.btn-primary:hover { opacity: 0.92; text-decoration: none; }
.btn-subtle {
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--border);
  padding: 0.6rem 1.1rem;
  border-radius: 999px;
  font-size: 0.92rem;
}
.btn-subtle:hover { background: var(--surface-soft); text-decoration: none; }
.framed-doc {
  margin: 0;
  background: var(--surface);
  padding: 0.85rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: 0 10px 30px rgba(28, 27, 24, 0.06);
}
.framed-doc img { border-radius: 6px; width: 100%; height: auto; }
.framed-doc figcaption {
  margin-top: 0.65rem;
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 0.88rem;
  color: var(--muted);
  text-align: center;
}

/* Sections */
.section { padding: 2.75rem 0 0; }
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.25rem;
}
.section-head h2, .page-intro h1 {
  font-family: var(--font-serif);
  font-weight: 500;
  margin: 0;
}
.page-intro h1 { font-size: clamp(1.9rem, 3.5vw, 2.5rem); margin-bottom: 0.35rem; }
.page-intro { margin-bottom: 2rem; }
.intro-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 1rem; flex-wrap: wrap; }

/* Region bars */
.region-list { display: flex; flex-direction: column; gap: 0.9rem; }
.region-row {
  display: grid;
  grid-template-columns: minmax(220px, 1.4fr) 1fr 3.5rem;
  gap: 1rem;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--border);
}
.region-meta { display: flex; flex-direction: column; gap: 0.15rem; }
.region-meta strong { font-weight: 500; }
.region-meta span { font-size: 0.86rem; }
.region-bar-wrap { height: 7px; background: var(--surface-soft); border-radius: 999px; overflow: hidden; }
.region-bar { height: 100%; background: var(--accent); border-radius: 999px; }
.region-pct { text-align: right; font-variant-numeric: tabular-nums; font-weight: 500; }

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}
.stat-item {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.15rem;
}
.stat-num { font-family: var(--font-serif); font-size: 1.7rem; color: var(--ink); line-height: 1.2; }
.stat-label { font-size: 0.86rem; color: var(--muted); margin-top: 0.25rem; }

/* Filters & People */
.filter-bar { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1.25rem; align-items: center; }
.search-input {
  flex: 1;
  min-width: 220px;
  padding: 0.6rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  font: inherit;
  font-size: 0.92rem;
}
.pill-group { display: flex; gap: 0.4rem; flex-wrap: wrap; }
.pill {
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--muted);
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  font: inherit;
  font-size: 0.86rem;
  cursor: pointer;
}
.pill.is-active { background: var(--accent); border-color: var(--accent); color: #fff; }

.people-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 1rem;
}
.person-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.person-card:target { outline: 2px solid var(--accent); outline-offset: 2px; }
.person-top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; font-size: 0.78rem; }
.gen-tag { color: var(--muted); }
.proof-tag { padding: 0.15rem 0.5rem; border-radius: 999px; background: var(--surface-soft); color: var(--muted); }
.proof-proven { background: var(--accent-soft); color: var(--accent); }
.person-name { font-family: var(--font-serif); font-size: 1.3rem; font-weight: 500; margin: 0; }
.person-dates { font-size: 0.88rem; color: var(--muted); margin: 0; }
.person-relations { margin: 0.35rem 0 0; display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.88rem; }
.person-relations div { display: flex; gap: 0.45rem; }
.person-relations dt { color: var(--muted); min-width: 4.5rem; }
.person-relations dd { margin: 0; }
.person-note { font-size: 0.85rem; color: var(--muted); margin: 0.25rem 0 0; }
.person-gap { font-size: 0.8rem; color: var(--muted); border-top: 1px solid var(--border); padding-top: 0.5rem; margin: auto 0 0; }

/* Interactive Full-Screen Colorful Pedigree Tree (SVG) */
body.is-fullscreen-tree { overflow: hidden; height: 100dvh; }
.tree-fullscreen-main { width: 100vw; height: 100dvh; overflow: hidden; }
.pedigree-stage.is-pure-fullscreen {
  position: relative;
  width: 100%;
  height: 100dvh;
  background: #f7f4ec;
  border: 0;
  border-radius: 0;
  overflow: hidden;
}
.pedigree-viewport {
  width: 100%;
  height: 100%;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
  background:
    radial-gradient(circle at 1px 1px, rgba(28, 27, 24, 0.08) 1px, transparent 0);
  background-size: 24px 24px;
}
.pedigree-viewport:active { cursor: grabbing; }
.pedigree-svg {
  display: block;
  width: 3920px;
  height: 2690px;
  transform-origin: 0 0;
  will-change: transform;
}

/* Floating mobile-friendly controls */
.floating-topbar {
  position: fixed;
  top: max(10px, env(safe-area-inset-top));
  left: 10px;
  right: 10px;
  z-index: 25;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
  pointer-events: none;
}
.floating-topbar > * { pointer-events: auto; }
.float-jumps {
  display: flex;
  gap: 0.3rem;
  overflow-x: auto;
  scrollbar-width: none;
}
.float-jumps::-webkit-scrollbar { display: none; }
.float-pill {
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(10px);
  border: 1px solid #d9d1c3;
  color: var(--ink);
  padding: 0.42rem 0.78rem;
  border-radius: 999px;
  font: inherit;
  font-size: 0.82rem;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(28, 27, 24, 0.08);
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
}
.float-pill:hover { text-decoration: none; background: #fff; }
.float-pill.is-active { background: #1c1b18; color: #fff; border-color: #1c1b18; }
.float-toggle input { accent-color: var(--accent); margin: 0; }

.floating-zoom {
  position: fixed;
  right: 12px;
  bottom: max(16px, env(safe-area-inset-bottom));
  z-index: 25;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
@media (max-width: 768px) {
  #zoom-in, #zoom-out { display: none; }
}
.float-icon {
  width: 42px;
  height: 42px;
  border-radius: 999px;
  border: 1px solid #d9d1c3;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  color: var(--ink);
  font-size: 1.25rem;
  font-weight: 500;
  cursor: pointer;
  display: grid;
  place-items: center;
  box-shadow: 0 6px 16px rgba(28, 27, 24, 0.12);
}

.gen-axis {
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  fill: #847d70;
}

/* Colorful branch themes */
.branch { stroke-width: 2.2; fill: none; }
.branch-candidate { stroke-dasharray: 6 4; stroke-opacity: 0.8; }
.ped-node { cursor: pointer; }
.ped-box { stroke-width: 1.8; transition: filter 0.15s ease; }
.ped-node:hover .ped-box, .ped-node:focus .ped-box { filter: drop-shadow(0 6px 14px rgba(28,27,24,0.14)); outline: none; }
.ped-candidate { stroke-dasharray: 6 4; }
.ped-name { font-family: var(--font-serif); font-size: 14.5px; font-weight: 700; fill: #1c1b18; }
.ped-birth { font-family: var(--font-sans); font-size: 11.5px; font-weight: 600; }
.ped-place { font-family: var(--font-sans); font-size: 10.5px; fill: #555046; }
.hide-candidates .is-candidate { display: none; }

/* Gold (Yo) */
.ped-box.branch-gold { fill: #fef6e4; stroke: #c48a1e; stroke-width: 2.4; }
.ped-cap.branch-gold, .marriage-dot.branch-gold { fill: #c48a1e; }
.branch.branch-gold { stroke: #c48a1e; }
.ped-birth.branch-gold { fill: #91620c; }

/* Blue (Villarruel / Ludueña / Baigorri) */
.ped-box.branch-blue { fill: #edf5fd; stroke: #2b6cb0; }
.ped-cap.branch-blue, .marriage-dot.branch-blue { fill: #2b6cb0; }
.branch.branch-blue { stroke: #2b6cb0; }
.ped-birth.branch-blue { fill: #205288; }

/* Teal (Geremía) */
.ped-box.branch-teal { fill: #e9f7f5; stroke: #1d8075; }
.ped-cap.branch-teal, .marriage-dot.branch-teal { fill: #1d8075; }
.branch.branch-teal { stroke: #1d8075; }
.ped-birth.branch-teal { fill: #156259; }

/* Green (Pogliano / Cena / Daniele) */
.ped-box.branch-green { fill: #edf7ee; stroke: #2f7d36; }
.ped-cap.branch-green, .marriage-dot.branch-green { fill: #2f7d36; }
.branch.branch-green { stroke: #2f7d36; }
.ped-birth.branch-green { fill: #215d26; }

/* Red / Terracotta (Palladino / Raimondo / Di Biase) */
.ped-box.branch-red { fill: #fdeeed; stroke: #c03f3a; }
.ped-cap.branch-red, .marriage-dot.branch-red { fill: #c03f3a; }
.branch.branch-red { stroke: #c03f3a; }
.ped-birth.branch-red { fill: #962c28; }

/* Plum (Orso / Dessotti) */
.ped-box.branch-plum { fill: #f4eefb; stroke: #7446ad; }
.ped-cap.branch-plum, .marriage-dot.branch-plum { fill: #7446ad; }
.branch.branch-plum { stroke: #7446ad; }
.ped-birth.branch-plum { fill: #573187; }

/* Amber (Rossi / Cadó) */
.ped-box.branch-amber { fill: #fef4e6; stroke: #c97716; }
.ped-cap.branch-amber, .marriage-dot.branch-amber { fill: #c97716; }
.branch.branch-amber { stroke: #c97716; }
.ped-birth.branch-amber { fill: #99580c; }

.node-inspector {
  position: fixed;
  left: 12px;
  right: 64px;
  bottom: max(16px, env(safe-area-inset-bottom));
  max-width: 390px;
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(12px);
  border: 1px solid #d9d1c3;
  border-radius: 14px;
  padding: 1rem 1.15rem;
  box-shadow: 0 14px 36px rgba(28, 27, 24, 0.18);
  z-index: 30;
}
.node-inspector[hidden] { display: none; }
.inspector-close {
  position: absolute;
  top: 0.55rem;
  right: 0.7rem;
  border: 0;
  background: transparent;
  font-size: 1.45rem;
  color: var(--muted);
  cursor: pointer;
}
.inspector-badge {
  display: inline-block;
  font-size: 0.74rem;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  margin-bottom: 0.4rem;
}
.node-inspector h2 { font-family: var(--font-serif); font-size: 1.25rem; font-weight: 600; margin: 0 0 0.2rem; }
.inspector-meta { font-size: 0.86rem; color: var(--accent); margin: 0 0 0.45rem; font-weight: 500; }
.inspector-note { font-size: 0.83rem; color: var(--muted); margin: 0 0 0.75rem; }
.inspector-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }

/* Surnames */
.surnames-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 1rem; }
.surname-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.15rem; }
.surname-head { display: flex; justify-content: space-between; align-items: baseline; gap: 0.5rem; }
.surname-head h3 { font-family: var(--font-serif); font-size: 1.2rem; font-weight: 500; margin: 0; }
.etymology { font-style: italic; font-size: 0.86rem; color: var(--accent); margin: 0.35rem 0 0.5rem; }
.surname-notes { font-size: 0.88rem; color: var(--muted); margin: 0; }

/* Gallery & Lightbox */
.gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.25rem; }
.gallery-item {
  margin: 0;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  cursor: zoom-in;
}
.gallery-item img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; }
.gallery-item figcaption { padding: 1rem 1.15rem; display: flex; flex-direction: column; gap: 0.25rem; }
.gallery-item figcaption span { font-size: 0.82rem; color: var(--muted); }
.gallery-item figcaption p { font-size: 0.88rem; color: var(--muted); margin: 0.25rem 0 0; }

.lightbox {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(20, 19, 17, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.25rem;
}
.lightbox[hidden] { display: none; }
.lightbox img { max-height: 78vh; max-width: 92vw; border-radius: 6px; }
.lightbox p { color: #f3efe7; font-size: 0.92rem; max-width: 680px; text-align: center; margin-top: 1rem; }
.lightbox-close {
  position: absolute;
  top: 1rem;
  right: 1.25rem;
  background: transparent;
  border: 0;
  color: #fff;
  font-size: 2rem;
  cursor: pointer;
}

/* Timeline */
.timeline { list-style: none; padding: 0; margin: 0; border-top: 1px solid var(--border); }
.timeline-row {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 1.5rem;
  padding: 1.5rem 0;
  border-bottom: 1px solid var(--border);
}
.tl-year { font-family: var(--font-serif); font-size: 1.15rem; color: var(--accent); font-weight: 500; }
.tl-content h2 { font-family: var(--font-serif); font-size: 1.3rem; font-weight: 500; margin: 0 0 0.25rem; }
.tl-tags { font-size: 0.85rem; color: var(--muted); margin-bottom: 0.5rem; }
.tl-content p { margin: 0; color: var(--ink); }

/* Footer */
.site-footer { border-top: 1px solid var(--border); margin-top: 2rem; }
.footer-inner {
  max-width: 1040px;
  margin: 0 auto;
  padding: 1.25rem;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  font-size: 0.84rem;
  color: var(--muted);
}

@media (max-width: 760px) {
  .letter-hero { grid-template-columns: 1fr; gap: 1.75rem; }
  .region-row { grid-template-columns: 1fr 3.5rem; }
  .region-bar-wrap { grid-column: 1 / -1; }
  .timeline-row { grid-template-columns: 1fr; gap: 0.35rem; }
}
`;

// ============================================================================
// JS (Aa text-size toggle + People filter + Gallery lightbox)
// ============================================================================
const js = `(() => {
  // 1. Selector de tamaño de texto (Aa) para familiares mayores
  const sizes = ["normal", "large", "xlarge"];
  const root = document.documentElement;
  const saved = localStorage.getItem("af_text_size");
  if (saved && sizes.includes(saved)) root.dataset.textSize = saved;

  const sizeBtn = document.getElementById("text-size-btn");
  if (sizeBtn) {
    sizeBtn.addEventListener("click", () => {
      const idx = sizes.indexOf(root.dataset.textSize || "normal");
      const next = sizes[(idx + 1) % sizes.length];
      root.dataset.textSize = next;
      localStorage.setItem("af_text_size", next);
    });
  }

  // 2. Filtro y búsqueda en Personas
  const searchInput = document.getElementById("people-search");
  const pills = document.querySelectorAll(".pill[data-gen]");
  const cards = document.querySelectorAll(".person-card");
  let activeGen = "all";

  function applyFilters() {
    const q = (searchInput?.value || "").trim().toLowerCase();
    cards.forEach((card) => {
      const matchGen = activeGen === "all" || card.dataset.gen === activeGen;
      const matchText = !q || (card.dataset.search || "").includes(q);
      card.style.display = matchGen && matchText ? "" : "none";
    });
  }

  if (searchInput) searchInput.addEventListener("input", applyFilters);
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      activeGen = pill.dataset.gen || "all";
      applyFilters();
    });
  });

  // 3. Visor de galería
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCap = document.getElementById("lightbox-caption");
  const lbClose = document.getElementById("lightbox-close");

  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      if (!lightbox || !lbImg || !lbCap) return;
      lbImg.src = item.dataset.full || "";
      lbCap.textContent = item.dataset.caption || "";
      lightbox.hidden = false;
    });
  });

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      const ins = document.getElementById("node-inspector");
      if (ins) ins.hidden = true;
    }
  });

  // 4. Árbol genealógico interactivo 60fps (pinch-to-zoom real con 2 dedos, pan con inercia, doble tap e inspector)
  const svg = document.getElementById("pedigree-svg");
  const viewport = document.getElementById("pedigree-viewport");
  const toggleCand = document.getElementById("toggle-candidates");
  const zoomIn = document.getElementById("zoom-in");
  const zoomOut = document.getElementById("zoom-out");
  const zoomReset = document.getElementById("zoom-reset");
  const inspector = document.getElementById("node-inspector");
  const insClose = document.getElementById("inspector-close");

  if (svg && viewport) {
    const MIN_SCALE = 0.16;
    const MAX_SCALE = 2.2;
    const isMobile = window.innerWidth < 768;

    let scale = isMobile ? 0.56 : 0.72;
    let tx = 0;
    let ty = 0;
    let vx = 0;
    let vy = 0;
    let animId = null;
    let moved = false;

    const clampScale = (s) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

    const renderTransform = (animate = false) => {
      svg.style.transition = animate ? "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)" : "none";
      svg.style.transform = \`translate3d(\${tx}px, \${ty}px, 0) scale(\${scale})\`;
    };

    const stopInertia = () => {
      if (animId) { cancelAnimationFrame(animId); animId = null; }
      vx = 0; vy = 0;
    };

    const focusPoint = (wx, wy, targetScale = scale, animate = true) => {
      stopInertia();
      scale = clampScale(targetScale);
      tx = viewport.clientWidth / 2 - wx * scale;
      ty = viewport.clientHeight / 2 - wy * scale;
      renderTransform(animate);
    };

    const zoomAt = (newScale, cx, cy, animate = false) => {
      const next = clampScale(newScale);
      const ratio = next / scale;
      tx = cx - (cx - tx) * ratio;
      ty = cy - (cy - ty) * ratio;
      scale = next;
      renderTransform(animate);
    };

    const jumpTargets = {
      root: [2390, 2380, isMobile ? 0.56 : 0.72],
      "1914": [2260, 1980, isMobile ? 0.52 : 0.68],
      "1800": [1100, 1520, isMobile ? 0.5 : 0.65],
      "1500": [740, 260, isMobile ? 0.48 : 0.65],
    };

    // Centrar inicialmente en Yo / Padres / Abuelos
    requestAnimationFrame(() => focusPoint(2390, 2380, isMobile ? 0.56 : 0.72, false));

    document.querySelectorAll(".jump-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".jump-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const t = jumpTargets[btn.dataset.jump];
        if (t) focusPoint(t[0], t[1], t[2], true);
      });
    });

    if (zoomIn) zoomIn.addEventListener("click", () => zoomAt(scale * 1.28, viewport.clientWidth / 2, viewport.clientHeight / 2, true));
    if (zoomOut) zoomOut.addEventListener("click", () => zoomAt(scale / 1.28, viewport.clientWidth / 2, viewport.clientHeight / 2, true));
    if (zoomReset) zoomReset.addEventListener("click", () => focusPoint(2390, 2380, isMobile ? 0.56 : 0.72, true));

    // --- Touch: 1 dedo pan + inercia, 2 dedos pinch-zoom real en el punto medio, doble tap ---
    let touchMode = null;
    let lastX = 0, lastY = 0, lastTime = 0;
    let pinchDist = 0, pinchMidX = 0, pinchMidY = 0;
    let lastTapTime = 0;

    const getTouchDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    viewport.addEventListener("touchstart", (e) => {
      stopInertia();
      moved = false;
      if (e.touches.length === 1) {
        touchMode = "pan";
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
        lastTime = performance.now();
      } else if (e.touches.length === 2) {
        touchMode = "pinch";
        moved = true;
        pinchDist = getTouchDist(e.touches[0], e.touches[1]);
        pinchMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        pinchMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      }
    }, { passive: true });

    viewport.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && touchMode === "pan") {
        e.preventDefault();
        const x = e.touches[0].clientX;
        const y = e.touches[0].clientY;
        const dx = x - lastX;
        const dy = y - lastY;
        if (Math.hypot(dx, dy) > 3) moved = true;
        const now = performance.now();
        const dt = Math.max(8, now - lastTime);
        vx = (dx / dt) * 16;
        vy = (dy / dt) * 16;
        tx += dx;
        ty += dy;
        lastX = x; lastY = y; lastTime = now;
        renderTransform(false);
      } else if (e.touches.length === 2) {
        e.preventDefault();
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        if (pinchDist > 0) {
          const factor = dist / pinchDist;
          const next = clampScale(scale * factor);
          const ratio = next / scale;
          tx = midX - (pinchMidX - tx) * ratio;
          ty = midY - (pinchMidY - ty) * ratio;
          scale = next;
          renderTransform(false);
        }
        pinchDist = dist;
        pinchMidX = midX;
        pinchMidY = midY;
      }
    }, { passive: false });

    viewport.addEventListener("touchend", (e) => {
      if (e.touches.length === 1) {
        touchMode = "pan";
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
        lastTime = performance.now();
        return;
      }
      if (e.touches.length === 0) {
        if (touchMode === "pan" && moved && Math.hypot(vx, vy) > 1.2) {
          const glide = () => {
            tx += vx;
            ty += vy;
            vx *= 0.92;
            vy *= 0.92;
            renderTransform(false);
            if (Math.hypot(vx, vy) > 0.35) {
              animId = requestAnimationFrame(glide);
            } else {
              animId = null;
            }
          };
          animId = requestAnimationFrame(glide);
        } else if (!moved && !e.target.closest(".ped-node")) {
          const now = performance.now();
          if (now - lastTapTime < 300) {
            const tap = e.changedTouches[0];
            zoomAt(scale < 0.85 ? scale * 1.65 : 0.52, tap.clientX, tap.clientY, true);
            lastTapTime = 0;
          } else {
            lastTapTime = now;
          }
        }
        touchMode = null;
      }
    }, { passive: true });

    // --- Desktop: mouse drag + rueda/trackpad zoom ---
    let dragging = false, startX = 0, startY = 0;
    viewport.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      stopInertia();
      dragging = true;
      moved = false;
      startX = e.clientX; startY = e.clientY;
    });
    window.addEventListener("mouseup", () => { dragging = false; });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 3) moved = true;
      tx += dx; ty += dy;
      startX = e.clientX; startY = e.clientY;
      renderTransform(false);
    });
    viewport.addEventListener("wheel", (e) => {
      e.preventDefault();
      stopInertia();
      const factor = Math.exp(-e.deltaY * 0.0022);
      const rect = viewport.getBoundingClientRect();
      zoomAt(scale * factor, e.clientX - rect.left, e.clientY - rect.top, false);
    }, { passive: false });

    if (toggleCand) {
      toggleCand.addEventListener("change", () => {
        svg.classList.toggle("hide-candidates", !toggleCand.checked);
      });
    }

    // Inspector al tocar cualquier persona (ignorando arrastres)
    const statusLabels = {
      confirmed: "Confirmado",
      family: "Memoria familiar",
      candidate: "Candidato FamilySearch (a confirmar)"
    };
    document.querySelectorAll(".ped-node").forEach((node) => {
      const open = (e) => {
        if (moved) return;
        if (!inspector) return;
        e.stopPropagation();
        document.getElementById("ins-badge").textContent = statusLabels[node.dataset.status] || "";
        document.getElementById("ins-name").textContent = node.dataset.name || "";
        document.getElementById("ins-meta").textContent = [node.dataset.birth, node.dataset.place].filter(Boolean).join(" · ");
        document.getElementById("ins-note").textContent = node.dataset.note || "";
        const acts = document.getElementById("ins-actions");
        acts.innerHTML = "";
        if (node.dataset.fs) {
          const a = document.createElement("a");
          a.href = node.dataset.fs;
          a.target = "_blank";
          a.rel = "noopener";
          a.className = "btn-primary";
          a.textContent = "Ver acta en FamilySearch";
          acts.appendChild(a);
        }
        if (node.dataset.pid && node.dataset.pid.startsWith("I")) {
          const a2 = document.createElement("a");
          a2.href = "personas.html#" + node.dataset.pid;
          a2.className = "btn-subtle";
          a2.textContent = "Ver ficha";
          acts.appendChild(a2);
        }
        inspector.hidden = false;
      };
      node.addEventListener("click", open);
      node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); moved = false; open(e); } });
    });

    if (insClose && inspector) {
      insClose.addEventListener("click", () => { inspector.hidden = true; });
    }
    viewport.addEventListener("click", (e) => {
      if (inspector && !inspector.hidden && !moved && !e.target.closest(".ped-node")) {
        inspector.hidden = true;
      }
    });
  }
})();
`;

await Promise.all([
  Bun.write(join(DIST, "index.html"), layout("inicio", "Inicio", homeHtml)),
  Bun.write(join(DIST, "personas.html"), layout("personas", "Personas", peopleHtml)),
  Bun.write(join(DIST, "arbol.html"), layout("arbol", "Árbol familiar", treeHtml, true)),
  Bun.write(join(DIST, "galeria.html"), layout("galeria", "Galería y documentos", galleryHtml)),
  Bun.write(join(DIST, "linea-de-tiempo.html"), layout("linea", "Línea de tiempo", timelineHtml)),
  Bun.write(join(DIST, "styles.css"), css),
  Bun.write(join(DIST, "app.js"), js),
]);

const elapsed = (performance.now() - startMs).toFixed(1);
console.log(`✅ Archivo Familiar compilado en la raíz (listo para GitHub Pages) en ${elapsed} ms (cero dependencias).`);
