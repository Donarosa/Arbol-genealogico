# Backlog de Investigación — Familia Villarruel Palladino

> Priorizado de lo más cercano y verificable (Generaciones I–II) hacia los archivos migratorios (Gen III) y europeos/coloniales (Gen IV+).
> Para iniciar cualquiera de estas investigaciones, abrir una rama Git dedicada:
> `bun run scripts/new-research-branch.ts <slug>`

---

## Prioridad 1 — Cimientos Documentales (Generaciones I y II)
- [x] **Nombres base y años aprox. cargados (`S002`)**:
  - Padres (`1963`, Inriville, Córdoba): **José Luis Villarruel** (`I002`) y **Jaqueline María Alejandra Palladino** (`I003`)
  - Abuelos paternos: **Deolindo Eldo Villarruel** (`I004`, ~1938) y **Olga Pogliano** (`I005`, ~1941)
  - Abuelos maternos: **Osvaldo Leoncio Palladino** (`I006`, ~1933) y **Yudith Rossi** (`I007`, ~1935)
  - Bisabuelos paternos: **José Deolindo Villarruel** (`I010`) y **Juana Geremia** (`I011`)
- [ ] **`actas-inriville-gen2`**: Buscar actas de nacimiento y matrimonio en **Inriville / Depto. Marcos Juárez (Córdoba)** para los 4 abuelos (~1933–1941) y así obtener los nombres completos de los 6 bisabuelos restantes (`Pogliano`, `Daniele`, `Palladino`, `Raimondo`, `Rossi`, `Cado`).
- [ ] **`aclarar-rama-orso`**: Resolver cómo entra el apellido **Orso** en el abuelo materno **Osvaldo Leoncio Palladino** (`I006`), ya que en el diagrama base sus padres figuran como `Palladino + Raimondo`.

---

## Prioridad 2 — Victorias Rápidas por Baja Ambigüedad (Apellidos Raros)
En genealogía, conviene atacar primero los apellidos menos frecuentes para encontrar actas de matrimonio que revelen también los datos del cónyuge.

- [ ] **`linea-cado-rossi`**: Buscar a la bisabuela **Cado** (`I015`) — variantes `Cado`, `Cadò`, `Cadeo`, `Cadot` — en CEMLA y FamilySearch Argentina. Al estar casada con `Rossi` (`I014`), su acta de matrimonio destrabará el *comune* del apellido `Rossi` (imposible de buscar solo por ser el #1 de Italia).
- [ ] **`linea-cena-pogliano`**: Buscar al tatarabuelo/a **Cena** (`I016`) y bisabuelo **Pogliano** (`I008`) en CEMLA (1880–1920) y Portale Antenati (Torino / Chivasso y provincia de Milano / Pogliano Milanese).
- [ ] **`linea-geremia`**: Buscar a la bisabuela **Geremia** (`I011`) en CEMLA y registros de Córdoba (comunidad véneta en Córdoba).

---

## Prioridad 3 — Rutas Migratorias del Sur de Italia (1880–1920)

- [ ] **`linea-palladino-raimondo`**: Rastrear arribo desde Nápoles/Palermo en CEMLA de `Palladino` (`I012`, Campania — Avellino/Salerno) y `Raimondo` (`I013`, Sicilia) y verificar matrimonio en Argentina o Italia.
- [ ] **`linea-daniele`**: Rastrear a la bisabuela `Daniele` (`I009`) y su matrimonio con `Pogliano` (`I008`).

---

## Prioridad 4 — Línea Colonial Argentina (Villarruel)

- [ ] **`linea-villarruel-colonial`**: Retroceder desde el bisabuelo `Villarruel` (`I010`) usando Censos Nacionales de 1895 y 1869 en FamilySearch y actas parroquiales de Córdoba / Santiago del Estero para comprobar si existe conexión documental con la rama colonial de Castilla y León.

---

## Prioridad 5 — Archivo Fotográfico y Sitio Familiar Privado

- [ ] **`archivo-fotos-inicial`**: Digitalizar/reunir fotos antiguas familiares, restaurarlas localmente con `scripts/restore-photo.py` (sin IA generativa) y comenzar el etiquetado facial asistido por `data/tree.json` en `data/photos.json`.
- [ ] **`sitio-archivo-bun`**: Evolucionar el `mapa-ancestral-villarruel-palladino.html` a un sitio estático ultra-rápido con Bun (cero dependencias), alimentado directamente desde `data/tree.json`, con vistas de Árbol, Personas, Galería con *scrubbing*, Línea de Tiempo y control de tamaño de texto (`Aa`) para familiares mayores.
