#!/usr/bin/env bun
/**
 * Generador aislado de explorar.html (sección experimental inspirada en Tyler Beauchamp).
 * 100% independiente del resto del sitio: para quitarla basta eliminar explorar.html,
 * scripts/build-explorer.ts y el enlace "Explorar" en scripts/build-site.ts.
 */

import { join } from "path";

const ROOT = join(import.meta.dir, "..");
const startMs = performance.now();

interface ExplorerPerson {
  id: string;
  ahnen: number; // Número Ahnentafel (1 = Santiago, 2 = padre, 3 = madre, 2n = padre de n, 2n+1 = madre de n)
  name: string;
  dates: string;
  place: string;
  placeId: string;
  quadrant: "root" | "villarruel" | "pogliano" | "palladino" | "rossi";
  status: "confirmed" | "family" | "candidate";
  relation: string;
  bio: string;
  fsUrl?: string;
  sourceRef?: string;
}

// Datos 100% reales y verificados de nuestra investigación (Ahnentafel exacto)
const people: ExplorerPerson[] = [
  // Gen 0
  { id: "I001", ahnen: 1, name: "Santiago Villarruel Palladino", dates: "Actual", place: "Córdoba, Argentina", placeId: "cordoba", quadrant: "root", status: "confirmed", relation: "Raíz del archivo", bio: "Impulsor del Archivo Familiar Villarruel Palladino. Convergencia de raíces coloniales hispano-argentinas (1500–1718) y la gran inmigración italiana del Piamonte, Molise y Toscana (1880–1920)." },

  // Gen I (Padres: 2, 3)
  { id: "I002", ahnen: 2, name: "José Luis Villarruel", dates: "n. 1963", place: "Inriville, Córdoba", placeId: "inriville", quadrant: "villarruel", status: "confirmed", relation: "Padre", bio: "Nacido en 1963 en Inriville, Departamento Marcos Juárez, Córdoba. Hijo de Deolindo Eldo Villarruel y Olga Pogliano.", sourceRef: "S002 · Testimonio familiar" },
  { id: "I003", ahnen: 3, name: "Jaqueline María Alejandra Palladino", dates: "n. 1963", place: "Inriville, Córdoba", placeId: "inriville", quadrant: "palladino", status: "confirmed", relation: "Madre", bio: "Nacida en 1963 en Inriville, Departamento Marcos Juárez, Córdoba. Hija de Osvaldo Leoncio Palladino y Yudith (Judit) Rossi.", sourceRef: "S002 · Testimonio familiar" },

  // Gen II (Abuelos: 4, 5, 6, 7)
  { id: "I004", ahnen: 4, name: "Deolindo Eldo Villarruel", dates: "c. 1938", place: "Inriville / Córdoba", placeId: "inriville", quadrant: "villarruel", status: "family", relation: "Abuelo paterno", bio: "Hijo de José Deolindo Villarruel y Juana Geremia. Casado con Olga Pogliano en la región de Inriville.", sourceRef: "S002 · Memoria familiar" },
  { id: "I005", ahnen: 5, name: "Olga Pogliano", dates: "c. 1941", place: "Inriville / Córdoba", placeId: "inriville", quadrant: "pogliano", status: "family", relation: "Abuela paterna", bio: "Hija de la línea Pogliano (Piamonte) y Daniele (Marcos Juárez / Piamonte). Familia numerosa (~8 hermanos, entre ellos Agustín Pogliano y Aidé Pogliano). Casada con Deolindo Eldo Villarruel.", sourceRef: "S002 · Memoria familiar" },
  { id: "I006", ahnen: 6, name: "Osvaldo Leoncio Palladino", dates: "c. 1933", place: "Inriville / Córdoba", placeId: "inriville", quadrant: "palladino", status: "family", relation: "Abuelo materno", bio: "Hijo de Juan Palladino e Inés Orso (confirmado por el diagrama familiar manuscrito S003). Casado con Yudith Rossi.", sourceRef: "S002 + S003" },
  { id: "I007", ahnen: 7, name: "Yudith (Judit) Rossi", dates: "c. 1935", place: "Inriville / Córdoba", placeId: "inriville", quadrant: "rossi", status: "family", relation: "Abuela materna", bio: "Hija de Jacinto Rossi y María Magdalena Cadó (confirmado en S003). Hermanas: Alma Rossi (propietaria del establecimiento rural 'El Monte', Inriville) y Norma Rossi. Casada con Osvaldo Leoncio Palladino.", sourceRef: "S002 + S003" },

  // Gen III (Bisabuelos: 8..15)
  { id: "I010", ahnen: 8, name: "José Deolindo Villarruel", dates: "15 oct 1894 – 7 jul 1984", place: "San Lorenzo, SF → Inriville, Cba.", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "Bisabuelo paterno", bio: "100% CONFIRMADO POR ACTA OFICIAL DE DEFUNCIÓN (Registro Civil de Inriville, Tomo 1, Acta 29, Folio 29, 8 jul 1984): nacido en San Lorenzo (Santa Fe) el 15 oct 1894, hijo de Cipriano Villarruel (fdo.) e Irinea Ferreyra (fda.); casado con Juana Geremia; jubilado, Doc. 2.824.357, domicilio Hipólito Irigoyen 762, Inriville; fallecido el 7 jul 1984. Sella definitivamente toda la línea colonial hasta 1456 (Juan de Garay, Tristán de Tejeda, Blas de Rosales y Martín Suárez de Toledo).", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:QGX6-T4BN?lang=es", sourceRef: "Acta Oficial CiDi Inriville 1984 (Tomo 1, Acta 29) + Lápida Nicho 90" },
  { id: "I011", ahnen: 9, name: "Juana Geremia", dates: "24 jun 1904 – 13 dic 1992", place: "Monte Maíz / Bell Ville → Inriville", placeId: "bellville", quadrant: "villarruel", status: "confirmed", relation: "Bisabuela paterna", bio: "Fallecida el 13 de diciembre de 1992 a los 88 años según su lápida (Nicho 91, junto al Nicho 90 de José D. Villarruel). Coincide al día y al año (88 años y 5 meses) con el bautismo de Juana Geremía el 24 jun 1904 en Monte Maíz / Bell Ville (FS VKMH-HGS), hija de Rafael Geremía y Ángela Mariano.", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:VKMH-HGS?lang=es", sourceRef: "Lápida 13 dic 1992 (Nicho 91) + FS VKMH-HGS (24 jun 1904)" },
  { id: "I008", ahnen: 10, name: "José Isidro Pogliano", dates: "15 may 1896 – 20 ene 1974", place: "Totoras, SF → Inriville, Cba.", placeId: "cruzalta", quadrant: "pogliano", status: "confirmed", relation: "Bisabuelo paterno", bio: "Confirmado al 100% por su lápida (nac. 15 may 1896 – fall. 20 ene 1974), que coincide exactamente con su bautismo 3 meses después el 23 ago 1896 en Totoras, Iriondo, Santa Fe (FS G5T8-1KQ), hijo de Angelo Pogliano (1864, Torino) y Anna Maria Cena (1867, Chivasso). Esposo de María Daniele y padre de Olga, Agustín, Aidé y ~8 hijos.", fsUrl: "https://www.familysearch.org/es/tree/person/details/G5T8-1KQ", sourceRef: "Lápida (15/5/1896–20/1/1974) + FS G5T8-1KQ (Totoras 1896)" },
  { id: "I009", ahnen: 11, name: "María Daniele", dates: "28 oct 1900 – 4 jun 1952", place: "Marcos Juárez / Inriville, Cba.", placeId: "cruzalta", quadrant: "pogliano", status: "confirmed", relation: "Bisabuela paterna", bio: "Nombre y fechas exactas confirmadas por su lápida («MARIA D. DE POGLIANO», nac. 28 oct 1900 – fall. 4 jun 1952, a los 51 años). Hija de Juan (o Agustín) Daniele y Teresa Meinardi (confirmado por testimonio directo de su hija Olga Pogliano, dic 2026). Esposa de José Isidro Pogliano y madre de Olga, Agustín, Aidé y ~8 hijos.", sourceRef: "Lápida (28/10/1900–4/6/1952) + Testimonio Olga Pogliano (dic 2026)" },
  { id: "I012", ahnen: 12, name: "Juan Palladino", dates: "c. 1903", place: "Inriville, Córdoba (conf. 1914)", placeId: "inriville", quadrant: "palladino", status: "confirmed", relation: "Bisabuelo materno", bio: "Confirmado documentalmente en la Capilla de Yurriville (Inriville) el 10 de julio de 1914 con 11 años junto a sus hermanos María (12) y Luís (9), hijos de Antonio Paladino y María Antonia Raimondo.", fsUrl: "https://www.familysearch.org/ark:/61903/3:1:S3HY-65J9-Z4L", sourceRef: "S003 + S004 (Confirmaciones Inriville 1914)" },
  { id: "I018", ahnen: 13, name: "Inés Orso", dates: "c. 1913*", place: "Saladillo / Cruz Alta, Cba.*", placeId: "cruzalta", quadrant: "palladino", status: "family", relation: "Bisabuela materna", bio: "Esposa de Juan Palladino (S003). El 10 de julio de 1914 fue confirmada en la Capilla del Saladillo (Cruz Alta) Inés, hija de Juan B. Orso y Teresa Dessotti.", fsUrl: "https://www.familysearch.org/ark:/61903/3:1:S3HY-65J9-ZQL", sourceRef: "S003 + S005 (Confirmaciones Saladillo 1914)" },
  { id: "I014", ahnen: 14, name: "Jacinto Rossi", dates: "s. XIX–XX", place: "Inriville, Córdoba / Italia", placeId: "inriville", quadrant: "rossi", status: "family", relation: "Bisabuelo materno", bio: "Hijo de Juan Rossi y hermano de Emo Rossi. Esposo de María Magdalena Cadó y padre de Yudith, Alma y Norma Rossi (S003 + memoria familiar).", sourceRef: "S003 + memoria familiar" },
  { id: "I015", ahnen: 15, name: "María Magdalena Cadó", dates: "s. XIX–XX", place: "Inriville / Saladillo, Córdoba", placeId: "inriville", quadrant: "rossi", status: "family", relation: "Bisabuela materna", bio: "Hija de Ludovico Cadó (n. 1879, Italia) y Lucía Piuzzi (confirmado por esquema familiar manuscrito). Esposa de Jacinto Rossi y madre de Yudith, Alma y Norma Rossi. Hermanos: Anita Cadó, César Cadó (c. 1905–1991, FS L85K-64P, casado con María Clotilde Malvestiti de Saladillo) y Aquilino Geremía Cadó (clase 1905, DM44 Inriville, Matrícula 2.812.952, ARK 3QHK-7Q2C-BZZ).", fsUrl: "https://www.familysearch.org/ark:/61903/3:1:3QHK-7Q2C-BZZ?view=fullText&keywords=Cado%2CInriville&lang=es", sourceRef: "S003 + Esquema Cadó–Rossi + DM44 1905" },

  // Gen IV (Tatarabuelos: 16..27)
  { id: "G4_CIPRIANO", ahnen: 16, name: "José Cipriano Villaruel", dates: "1866", place: "Barrancas / San Lorenzo, SF", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "Tatarabuelo (candidato FS)", bio: "Bautizado el 16 sep 1868 en Barrancas, Santa Fe; casado el 9 sep 1885 en San Lorenzo con Irenea Ferreyra; censado en 1895 en Carcarañá.", fsUrl: "https://www.familysearch.org/es/tree/person/details/2769-ZCT", sourceRef: "FS 2769-ZCT · QGV6-661B · MWZQ-WNK" },
  { id: "G4_IRENEA", ahnen: 17, name: "Irenea Ferreyra", dates: "1867", place: "San Lorenzo / Carcarañá, SF", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "Tatarabuela (candidata FS)", bio: "Casada el 9 sep 1885 en San Lorenzo Mártir con José Cipriano Villaruel; madre de 7 hijos registrados en Santa Fe.", fsUrl: "https://www.familysearch.org/es/tree/person/details/L4R2-JV9", sourceRef: "FS L4R2-JV9 · MWZQ-WNH" },
  { id: "G4_RAFAEL", ahnen: 18, name: "Rafael Geremía", dates: "c. 1864", place: "Monte Maíz / Casilda", placeId: "bellville", quadrant: "villarruel", status: "candidate", relation: "Tatarabuelo (candidato FS)", bio: "Padre de Juana (1904, Monte Maíz), Filomena (1906, San José de la Esquina) y Rafael Félix (1907, Casilda). Probable matrimonio previo en Casilda en 1888.", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:VKMH-HGS?lang=es", sourceRef: "FS VKMH-HGS · 6TH8-X2MB" },
  { id: "G4_ANGELA", ahnen: 19, name: "Ángela Mariano", dates: "s. XIX", place: "Monte Maíz / Casilda", placeId: "bellville", quadrant: "villarruel", status: "candidate", relation: "Tatarabuela (candidata FS)", bio: "Esposa de Rafael Geremía y madre de Juana, Filomena y Rafael Félix Geremia.", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:VKMH-HGS?lang=es", sourceRef: "FS VKMH-HGS · 6TH8-X2MB" },
  { id: "G4_ANGEL", ahnen: 20, name: "Ángel (Angelo) Pogliano", dates: "n. 1864", place: "Torino → Chivasso → Cruz Alta", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Tatarabuelo paterno", bio: "Nacido en 1864 en Torino, Piamonte; casado el 28 abr 1889 en Chivasso con Anna Maria Cena; emigró a Serodino (1894), Totoras (1896, donde bautizó a José Isidro) y Cruz Alta (1912). Doblemente confirmado por la lápida de José Isidro (15 may 1896) y el testimonio directo de su nieta Olga Pogliano (dic 2026).", fsUrl: "https://www.familysearch.org/es/tree/person/details/27TN-W9S", sourceRef: "FS 27TN-W9S · Lápida 1896 + Testimonio Olga Pogliano" },
  { id: "G4_ANA", ahnen: 21, name: "Anna Maria Cena (Chena)", dates: "n. 4 ene 1867", place: "Chivasso, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Tatarabuela paterna", bio: "Nacida en Chivasso, Torino (11 fuentes italianas y argentinas); casada el 28 abr 1889 en Chivasso con Angelo Pogliano; madre de José Isidro Pogliano (1896). Confirmada directamente por su nieta Olga Pogliano («Ana Cenna», dic 2026).", fsUrl: "https://www.familysearch.org/es/tree/person/details/PWK5-PL6", sourceRef: "FS PWK5-PL6 (11 fuentes) + Testimonio Olga Pogliano" },
  { id: "G4_DANIELE_SR", ahnen: 22, name: "Agostino Massimo Daniele", dates: "1858 – 1942", place: "Torrazza Piemonte, Torino → Camilo Aldao", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Tatarabuelo paterno", bio: "Nacido el 28 nov 1858 en Torrazza Piemonte / Verolengo, Torino (¡a solo 8 km de Chivasso, cuna de los Pogliano–Cena!). Casado el 10 abr 1888 en Verolengo con Domenica (Teresa) Meinardi; emigró a Argentina (Buenos Aires 1890 → Camilo Aldao, Marcos Juárez, donde falleció el 24 jun 1942). Confirmado al cruzar el testimonio de su nieta Olga Pogliano con FamilySearch (27PT-993, 11 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/27PT-993", sourceRef: "FS 27PT-993 (11 fuentes) + Testimonio Olga Pogliano" },
  { id: "G4_TERESA_MEIN", ahnen: 23, name: "Domenica (Teresa) Meinardi", dates: "1863 – 1927", place: "Verolengo, Torino → Marcos Juárez", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Tatarabuela paterna", bio: "Nacida en 1863 en Torino, Piamonte; casada el 10 abr 1888 en Verolengo con Agostino Massimo Daniele (en el bautismo de su hijo Antonio en 1890, FS XN8H-95L, figura como «Teresa Munardi», coincidiendo con el recuerdo de su nieta Olga Pogliano). Fallecida en 1927 (FS LDDP-ZRG).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDDP-ZRG", sourceRef: "FS LDDP-ZRG · XN8H-95L + Testimonio Olga Pogliano" },
  { id: "I017", ahnen: 24, name: "Antonio Palladino", dates: "doc. 1914–1925", place: "Campobasso* → Inriville, Cba.", placeId: "inriville", quadrant: "palladino", status: "confirmed", relation: "Tatarabuelo materno", bio: "Confirmado en Inriville (10 jul 1914, S004) y en 4 escrituras notariales de Cruz Alta / Marcos Juárez (1917–1925, incluida compra a la familia Araya).", fsUrl: "https://www.familysearch.org/ark:/61903/3:1:S3HY-65J9-Z4L", sourceRef: "S003 + S004 + Índices Notariales Cba." },
  { id: "I013", ahnen: 25, name: "María Antonia Raimondo", dates: "n. 11 jul 1882", place: "Campobasso, Molise, Italia", placeId: "campobasso", quadrant: "palladino", status: "confirmed", relation: "Tatarabuela materna", bio: "Nacida como Mariantonia Raimondo el 11 jul 1882 en Campobasso, Molise (Archivio di Stato, S006), hija de Domenico Raimondo y Maria Di Biase. Confirmada como madre en Inriville en 1914.", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:KDG2-1T3?lang=es", sourceRef: "S004 + S006 (Campobasso Stato Civile)" },
  { id: "G4_JUAN_ORSO", ahnen: 26, name: "Juan Bautista Orso", dates: "n. 22 mar 1887", place: "Santa Teresa, SF → Cruz Alta", placeId: "cruzalta", quadrant: "palladino", status: "candidate", relation: "Tatarabuelo (candidato FS)", bio: "Nacido el 22 mar 1887 en Santa Teresa, Santa Fe; casado el 23 sep 1912 en Cruz Alta con Teresa Dessotti; padre de Inés Orso (confirmada en Saladillo, 1914).", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:Q2WG-Z7FP", sourceRef: "FS G3H8-96Y · Q2WG-Z7FP" },
  { id: "G4_TERESA_DES", ahnen: 27, name: "Teresa Dessotti", dates: "1890 – 1970", place: "San José de la Esquina → Cruz Alta", placeId: "cruzalta", quadrant: "palladino", status: "candidate", relation: "Tatarabuela (candidata FS)", bio: "Nacida el 18 may 1890 en San José de la Esquina, Santa Fe; hija de Pietro Dezzotti y Adrianna Scudeler.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LT4N-312", sourceRef: "FS LT4N-312 · Q2WG-Z7FP" },
  { id: "G4_JUAN_ROSSI", ahnen: 28, name: "Juan Rossi", dates: "n. c. 1873 (Italia)", place: "Italia → Cañada de Gómez / Inriville", placeId: "inriville", quadrant: "rossi", status: "confirmed", relation: "Tatarabuelo materno", bio: "Nacido en Italia hacia 1873 (declaró 30 años en el bautismo de Pía el 6 dic 1903 en San Pedro Apóstol, Cañada de Gómez, pág. 450, Im. 232, ARK 9396-FNLV-2). Padre de Jacinto Rossi y Emo Rossi (nacidos en Italia, 1.er matrimonio). Viudo, se casó con Argia (Josefina) Garutti (n. c. 1881, Italia; 22 años en 1903) y emigró a Argentina hacia 1903: al llegar nació Pía Rossi (n. 3 dic 1903, baut. 6 dic 1903; padrinos: César/Cosme Garutti, 50 años, y Rosa Rossi, 43 años, n. c. 1860), seguida de Camilo De Lelis (1906, Las Rosas), Juan (1907, Las Rosas / DM44 Inriville), Eliseo Martín (1909, Armstrong), Temida Adela (1914, Armstrong) e Idalba Esperia (1917, Armstrong).", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:XNH2-84G?lang=es", sourceRef: "Bautismo original Cañada de Gómez 1903 (9396-FNLV-2 / XNH2-84G) + Las Rosas / Armstrong" },
  { id: "G4_LUDOVICO_CADO", ahnen: 30, name: "Lodovico Cadò", dates: "n. 4 mar 1879", place: "Orsaria, Premariacco (Udine) → Sunchales → Inriville", placeId: "friuli", quadrant: "rossi", status: "confirmed", relation: "Tatarabuelo materno", bio: "Nacido el 4 de marzo de 1879 a las 6:00 AM en Orsaria, frazione de Premariacco (Udine, Friuli-Venezia Giulia — Acta #19, pág. 15, Portale Antenati an_ud15881133). El acta fue encabezada originalmente como «Candotti Lodovico» y corregida al margen como «Cadó Lodovico». Hijo de Geremia Cadó (35 años, villico, analfabeto, n. c. 1843–1844) y Anna Passon-Manzan (villica). Censado en 1895 en Sunchales, Santa Fe (MW4C-3FT). Casado con Lucía Piuzzi; padre de María Magdalena, Aquilino Geremía (1905), César (c. 1905–1991) y Anita Cadó.", fsUrl: "https://antenati.cultura.gov.it/ark:/12657/an_ud15881133?lang=it", sourceRef: "Acta original Premariacco 1879 (an_ud15881133) + Censo 1895 (MW4C-3FT)" },
  { id: "G4_LUCIA_PIUZZI", ahnen: 31, name: "Lucía Piuzzi", dates: "c. 1882*", place: "Friuli (Majano*) / Colonia Caroya* → Inriville", placeId: "cordoba", quadrant: "rossi", status: "family", relation: "Tatarabuela materna", bio: "Confirmada por esquema familiar manuscrito como esposa de Ludovico Cadó y madre de María Magdalena, Aquilino Geremía, César y Anita Cadó. Candidata principal sin contradicción en FamilySearch: Lucia Piuzzi (FS KGR6-YX5, sin otro cónyuge registrado), bautizada el 1 oct 1882 en Jesús María / Colonia Caroya, hija de Valentino Piuzzi (n. 1 oct 1837, Majano, Udine, Friuli — a solo ~35 km de Orsaria/Premariacco — f. 1914 Colonia Caroya, FS GWFZ-P7H) y Maria Copetti (n. 1844, casados 16 ago 1881). A confirmar con acta matrimonial Cadò–Piuzzi.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KGR6-YX5", sourceRef: "Esquema familiar + candidata FS KGR6-YX5 (Majano, Udine → Colonia Caroya)" },

  // Gen V (Trastatarabuelos: 32..55)
  { id: "G5_JOSE", ahnen: 32, name: "José Villarroel", dates: "s. XIX", place: "Rosario, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "Trastatarabuelo (FS)", bio: "Hijo de Cipriano Villarroel y María Hilaria Medina; casado con María Jacinta Baigorry (6 hijos).", fsUrl: "https://www.familysearch.org/es/tree/person/details/KGTV-F7C", sourceRef: "FS KGTV-F7C · QGV6-661B" },
  { id: "G5_JACINTA", ahnen: 33, name: "María Jacinta Baigorry", dates: "n. 1836", place: "Rosario, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "Trastatarabuela (FS)", bio: "Bautizada el 19 may 1837 en Nuestra Señora del Rosario, Santa Fe.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KG52-G4F", sourceRef: "FS KG52-G4F" },
  { id: "G5_ROSARIO", ahnen: 35, name: "María del Rosario Ferreyra", dates: "s. XIX", place: "San Lorenzo, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "Trastatarabuela (FS)", bio: "Madre de Irenea Ferreyra (confirmada en acta matrimonial de 1885 en San Lorenzo).", fsUrl: "https://www.familysearch.org/es/tree/person/details/GR9Q-CBQ", sourceRef: "FS GR9Q-CBQ" },
  { id: "G5_FELIS", ahnen: 36, name: "Felis Geremia", dates: "s. XIX", place: "Vairano Patenora (Caserta)* → Casilda", placeId: "bellville", quadrant: "villarruel", status: "candidate", relation: "Trastatarabuelo (pista FS)", bio: "Padre de Rafael Geremia en matrimonio de Casilda (30 dic 1888, FS QGX6-5JHR). Los apellidos combinados Geremia × Vallante se concentran casi exclusivamente en Vairano Patenora (Caserta, Campania, Italia).", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:QGX6-5JHT?lang=es", sourceRef: "FS QGX6-5JHT · Vairano Patenora, Caserta" },
  { id: "G5_FILOMENA", ahnen: 37, name: "Filomena Vallante", dates: "s. XIX", place: "Vairano Patenora (Caserta)* → Casilda", placeId: "bellville", quadrant: "villarruel", status: "candidate", relation: "Trastatarabuela (pista FS)", bio: "Madre de Rafael Geremia en matrimonio de Casilda (1888). Apellido Vallante altamente concentrado junto a Geremia en Vairano Patenora, Caserta, Campania.", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:QGX6-5JHT?lang=es", sourceRef: "FS QGX6-5JHT · Vairano Patenora, Caserta" },
  { id: "G5_ANTONIO_POG", ahnen: 40, name: "Antonio Pogliano", dates: "s. XIX", place: "Torino, Piamonte, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Trastatarabuelo paterno", bio: "Padre de Angelo Pogliano (1864, Torino).", fsUrl: "https://www.familysearch.org/es/tree/person/details/PWK9-TSH", sourceRef: "FS PWK9-TSH" },
  { id: "G5_VALEURA", ahnen: 41, name: "Valeura", dates: "s. XIX", place: "Torino, Piamonte, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Trastatarabuela paterna", bio: "Madre de Angelo Pogliano según el acta civil de 1889 en Torino.", fsUrl: "https://www.familysearch.org/es/tree/person/details/PWKS-FR8", sourceRef: "FS PWKS-FR8" },
  { id: "G5_ANT_CENA", ahnen: 42, name: "Antonio Cena", dates: "baut. 24 nov 1839", place: "Chivasso, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Trastatarabuelo paterno", bio: "Bautizado en Chivasso (Diócesis de Ivrea); casado el 26 abr 1864 en Santa Maria Assunta, Chivasso con Margherita Foresto (12 hijos; varios emigraron a Santa Fe y Córdoba).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDDP-XT8", sourceRef: "FS LDDP-XT8 (13 fuentes)" },
  { id: "G5_MARGHERITA", ahnen: 43, name: "Margherita Foresto", dates: "n. 1840", place: "Chivasso, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Trastatarabuela paterna", bio: "Contadina nacida en Chivasso, Torino; hija de Francesco Foresto y Rosa Bailetto.", fsUrl: "https://www.familysearch.org/es/tree/person/details/GSRQ-XB7", sourceRef: "FS GSRQ-XB7 (12 fuentes)" },
  { id: "G5_ANT_DAN", ahnen: 44, name: "Antonio Daniele", dates: "1819 – 1870", place: "Verolengo / Torrazza Piemonte, Torino", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Trastatarabuelo paterno", bio: "Casado el 2 jul 1853 en San Giacomo Maggiore Apostole, Verolengo (Torino) con Francesca Minetti; padre de Agostino Massimo Daniele (1858) (9 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDRG-HR3", sourceRef: "FS LDRG-HR3 (9 fuentes)" },
  { id: "G5_FRANC_MIN", ahnen: 45, name: "Francesca Minetti", dates: "1830 – 1888", place: "Verolengo, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Trastatarabuela paterna", bio: "Esposa de Antonio Daniele (m. 2 jul 1853, Verolengo, Torino) y madre de Agostino Massimo Daniele (6 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDY9-WYW", sourceRef: "FS LDY9-WYW (6 fuentes)" },
  { id: "G5_BALD_MEIN", ahnen: 46, name: "Baldassarre Meinardi", dates: "1832 – 1891", place: "Verolengo, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Trastatarabuelo paterno", bio: "Esposo de Catterina Monaco y padre de Domenica (Teresa) Meinardi en Verolengo, Torino (7 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDY9-WYY", sourceRef: "FS LDY9-WYY (7 fuentes)" },
  { id: "G5_CATT_MON", ahnen: 47, name: "Catterina Monaco", dates: "1836 – 1888", place: "Verolengo, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "Trastatarabuela paterna", bio: "Esposa de Baldassarre Meinardi y madre de Domenica (Teresa) Meinardi en Torino (7 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDY9-WBZ", sourceRef: "FS LDY9-WBZ (7 fuentes)" },
  { id: "I019", ahnen: 50, name: "Domenico Raimondo", dates: "n. c. 1854", place: "Via Calvario, Campobasso → Inriville", placeId: "campobasso", quadrant: "palladino", status: "confirmed", relation: "Trastatarabuelo materno", bio: "Nacido hacia 1853–1854 (declaró 28 años el 12 jul 1882 en el acta original de Campobasso, Nati 1882, Acta #363, pág. 128, Portale Antenati an_ud15655552). Contadino, residente en Via Calvario, Campobasso; alfabetizado (firmó de puño y letra «Raimondo Domenico»). Padre de Mariantonia (1882) y Luigi Raimondo (1889); padrino de sus nietos Paladino en Inriville el 10 jul 1914.", fsUrl: "https://antenati.cultura.gov.it/ark:/12657/an_ud15655552?lang=it", sourceRef: "Acta original Campobasso 1882 (an_ud15655552) + S004 (FS GL3F-55F)" },
  { id: "I020", ahnen: 51, name: "Maria Di Biase", dates: "s. XIX", place: "Campobasso, Molise → Inriville", placeId: "campobasso", quadrant: "palladino", status: "confirmed", relation: "Trastatarabuela materna", bio: "Madre de Mariantonia Raimondo (1882, Campobasso); madrina en Inriville el 10 jul 1914; hermana de Juana Di Biase.", fsUrl: "https://www.familysearch.org/es/tree/person/details/GL3F-JFZ", sourceRef: "S004 + S006 (FS GL3F-JFZ)" },
  { id: "G5_GIORGIO_ORSO", ahnen: 52, name: "Giorgio Orso", dates: "1843 – post 1895", place: "Carrara, Toscana, Italia", placeId: "carrara", quadrant: "palladino", status: "candidate", relation: "Trastatarabuelo (FS)", bio: "Nacido en Carrara, Toscana; arribó el 7 de enero de 1885 de Génova a Buenos Aires en el vapor Singapore; censado en 1895 en Melincué, Santa Fe.", fsUrl: "https://www.familysearch.org/es/tree/person/details/G34S-2SC", sourceRef: "FS G34S-2SC · Barco Singapore 1885" },
  { id: "G5_ANNUNZIATA", ahnen: 53, name: "Annunziata Maula", dates: "n. 1854", place: "Carrara, Toscana, Italia", placeId: "carrara", quadrant: "palladino", status: "candidate", relation: "Trastatarabuela (FS)", bio: "Nacida en Carrara, Toscana; viajó a Argentina con Giorgio Orso en 1885.", fsUrl: "https://www.familysearch.org/es/tree/person/details/G34S-VMR", sourceRef: "FS G34S-VMR (8 fuentes)" },
  { id: "G5_PIETRO_DEZ", ahnen: 54, name: "Pietro Dezzotti (Salezze)", dates: "1848 – 1950", place: "Mareno di Piave, Treviso → S. José de la Esquina", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "Trastatarabuelo (FS)", bio: "Nacido en 1848 en Mareno di Piave, Treviso (Véneto); casado el 11 feb 1874 con Andreanna Margarita Scudeller; emigró a San José de la Esquina, Santa Fe.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LKWF-KFH", sourceRef: "FS LT4N-3DK / LKWF-KFH" },
  { id: "G5_ADRIANNA", ahnen: 55, name: "Andreanna M. Scudeller", dates: "1851 – 1950", place: "Mareno di Piave, Treviso, Véneto", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "Trastatarabuela (FS)", bio: "Nacida y bautizada el 7 jul 1851 en SS. Pietro e Paolo Apostoli, Mareno di Piave, Treviso; casada en 1874 con Pietro Dezzotti/Salezze (hijo común: Antonio Dei Zotti, LKWF-KZN).", fsUrl: "https://www.familysearch.org/es/tree/person/details/L1JG-R4V", sourceRef: "FS 9JBW-JM9 / L1JG-R4V" },
  { id: "G5_JEREMY_CADEAU", ahnen: 60, name: "Geremia Cadò (J. Cadeau)", dates: "n. c. 1843–1844", place: "Francia* → Orsaria, Premariacco / Buttrio (Udine)", placeId: "friuli", quadrant: "rossi", status: "confirmed", relation: "Trastatarabuelo materno", bio: "Documentado en el acta original de Premariacco (Acta #19, 8 mar 1879, Portale Antenati an_ud15881133) como «Cadó Geremia» (con corrección marginal de «Candotti» a «Cadó»), de 35 años (n. c. 1843–1844), villico, analfabeto, vecino de Orsaria (Premariacco, Udine). Esposo de Anna Passon-Manzan y padre de Lodovico (4 mar 1879, Orsaria), Luigi Settimino (17 ago 1882, Buttrio) y Maria Cadò (26 jun 1884, Buttrio), además de posibles hijos previos registrados como Candotti en Premariacco (1877). Censado en 1895 en Sunchales, Santa Fe (MW4C-3F5). Según la tradición oral familiar era francés (Jeremy Cadeau), abandonado al nacer en un convento.", fsUrl: "https://antenati.cultura.gov.it/ark:/12657/an_ud15881133?lang=it", sourceRef: "Acta original Premariacco 1879 (an_ud15881133) + Buttrio 1882–84 + Censo 1895" },
  { id: "G5_ANNA_PASSON", ahnen: 61, name: "Anna Passon Manzan", dates: "s. XIX", place: "Premariacco / Buttrio, Udine, Friuli", placeId: "friuli", quadrant: "rossi", status: "confirmed", relation: "Trastatarabuela materna", bio: "Documentada en Portale Antenati (Archivio di Stato di Udine) como esposa de Geremia Cadò y madre de Lodovico Cadò (4 mar 1879, Premariacco), Luigi Settimino (1882, Buttrio) y Maria Cadò (1884, Buttrio).", fsUrl: "https://antenati.cultura.gov.it/ark:/12657/an_ud15881133?lang=it", sourceRef: "Portale Antenati Udine (an_ud15881133 / an_ud15509041)" },

  // Gen VI → Gen XI · Rama Véneta (Mareno di Piave, Treviso, Italia — 1665–1874)
  { id: "G6_ANDREA_DEZ", ahnen: 108, name: "Andrea de Zotti", dates: "1820 – 1874", place: "Mareno di Piave, Treviso, Véneto", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "6.ª generación (FS)", bio: "Padre de Pietro Salezze / Dezzotti en Mareno di Piave, Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/LKWF-KFH", sourceRef: "FS LKWF-KFH" },
  { id: "G6_ELENA_NEG", ahnen: 109, name: "Elena De Negri", dates: "n. 1826", place: "Mareno di Piave, Treviso, Véneto", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "6.ª generación (FS)", bio: "Madre de Pietro Salezze / Dezzotti en Mareno di Piave, Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/LKWF-KFH", sourceRef: "FS LKWF-KFH" },
  { id: "G6_BERN_SCUD", ahnen: 110, name: "Bernardo G. Scudeller", dates: "1822 – 1878", place: "Mareno di Piave, Treviso, Véneto", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "6.ª generación (FS)", bio: "Padre de Andreanna Margarita Scudeller (1851) en Mareno di Piave, Treviso.", fsUrl: "https://www.familysearch.org/es/tree/person/details/L1J1-TX5", sourceRef: "FS L1J1-TX5" },
  { id: "G6_MTERESA_BIA", ahnen: 111, name: "Maria Teresa Del Bianco", dates: "1823 – 1889", place: "Mareno di Piave, Treviso, Véneto", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "6.ª generación (FS)", bio: "Madre de Andreanna Margarita Scudeller en Mareno di Piave, Treviso.", fsUrl: "https://www.familysearch.org/es/tree/person/details/L1K4-BP3", sourceRef: "FS L1K4-BP3" },

  { id: "G7_GB_SCUD", ahnen: 220, name: "Giovanni B. Scudeller", dates: "n. 1796", place: "Mareno di Piave, Treviso, Véneto", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "7.ª generación (FS)", bio: "Padre de Bernardo Giovanni Scudeller en Mareno di Piave.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso Parish" },
  { id: "G7_CATT_PER", ahnen: 221, name: "Cattarina Peruzza", dates: "1799 – 1866", place: "Mareno di Piave, Treviso, Véneto", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "7.ª generación (FS)", bio: "Esposa de Giovanni Battista Scudeller en Mareno di Piave.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso Parish" },
  { id: "G7_DOM_BIANCO", ahnen: 222, name: "Domenico Dal Bianco", dates: "1793 – 1874", place: "Mareno di Piave, Treviso, Véneto", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "7.ª generación (FS)", bio: "Padre de Maria Teresa Del Bianco en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso Parish" },
  { id: "G7_ELENA_BORT", ahnen: 223, name: "Elena Bortolon", dates: "n. 1792", place: "Mareno di Piave, Treviso, Véneto", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "7.ª generación (FS)", bio: "Madre de Maria Teresa Del Bianco en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso Parish" },

  { id: "G8_BERN_SCUD", ahnen: 440, name: "Bernardino Scudeller", dates: "1765 – 1845", place: "Treviso, Véneto, Italia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "8.ª generación (FS)", bio: "Nacido en la República de Venecia (1765); padre de Giovanni Battista Scudeller.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G8_TERESA_VAL", ahnen: 441, name: "Teresa Valeri", dates: "1772 – 1845", place: "Treviso, Véneto, Italia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "8.ª generación (FS)", bio: "Esposa de Bernardino Scudeller en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G8_ANDREA_PER", ahnen: 442, name: "Andrea Peruzzetto", dates: "1767 – 1843", place: "Treviso, Véneto, Italia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "8.ª generación (FS)", bio: "Padre de Cattarina Peruzza en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G8_GIOV_BALD", ahnen: 443, name: "Giovanna Baldessin", dates: "1767 – 1848", place: "Treviso, Véneto, Italia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "8.ª generación (FS)", bio: "Madre de Cattarina Peruzza en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G8_ANG_BIANCO", ahnen: 444, name: "Angelo Dal Bianco", dates: "1761 – 1838", place: "Treviso, Véneto, Italia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "8.ª generación (FS)", bio: "Padre de Domenico Dal Bianco en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G8_ANG_ARM", ahnen: 445, name: "Angela Dall'Armellina", dates: "1766 – 1838", place: "Treviso, Véneto, Italia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "8.ª generación (FS)", bio: "Madre de Domenico Dal Bianco en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },

  { id: "G9_BORT_SCUD", ahnen: 880, name: "Bortolo Scudeller", dates: "1739 – 1800", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "9.ª generación (FS)", bio: "Nacido en 1739 en la República de Venecia; padre de Bernardino Scudeller.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G9_ANNA_CIT", ahnen: 881, name: "Anna Cittrina", dates: "1745 – 1800", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "9.ª generación (FS)", bio: "Esposa de Bortolo Scudeller en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G9_NAT_VAL", ahnen: 882, name: "Natale Valeri Col", dates: "1726 – 1803", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "9.ª generación (FS)", bio: "Padre de Teresa Valeri en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G9_LOR_BIANCO", ahnen: 888, name: "Lorenzo Dal Bianco", dates: "1722 – 1795", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "9.ª generación (FS)", bio: "Padre de Angelo Dal Bianco en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G9_MARIA_PIN", ahnen: 889, name: "Maria Pinese", dates: "1726 – 1779", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "9.ª generación (FS)", bio: "Madre de Angelo Dal Bianco en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },

  { id: "G10_CARLO_SCUD", ahnen: 1760, name: "Carlo V. Scudeller", dates: "1696 – 1762", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "10.ª generación (FS)", bio: "Nacido en 1696 en Treviso (República de Venecia); padre de Bortolo Scudeller.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G10_ANNA_SCUD", ahnen: 1761, name: "Anna Maria (Scudeller)", dates: "1699 – 1776", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "10.ª generación (FS)", bio: "Esposa de Carlo Valentino Scudeller en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G10_DOM_BIANCO", ahnen: 1776, name: "Domenico Dal Bianco", dates: "1701 – 1772", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "10.ª generación (FS)", bio: "Padre de Lorenzo Dal Bianco en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },
  { id: "G10_ANG_ARM", ahnen: 1780, name: "Angelo Dall'Armellina", dates: "1689 – 1759", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "10.ª generación (FS)", bio: "Nacido en 1689 en Treviso (República de Venecia).", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1JG-R4V", sourceRef: "FS Treviso" },

  { id: "G11_ANT_SCUD", ahnen: 3520, name: "Antonio Scudeller", dates: "1672 – 1751", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "11.ª generación (FS)", bio: "Hijo de Francesco Scudeller y Bernardina; casado con Orsola (1680–1740) en Treviso, República de Venecia.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1J1-TX5", sourceRef: "FS L1J1-TX5" },
  { id: "G11_ORSOLA_SCUD", ahnen: 3521, name: "Orsola (Scudeller)", dates: "1680 – 1740", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "11.ª generación (FS)", bio: "Esposa de Antonio Scudeller (1672–1751) en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1J1-TX5", sourceRef: "FS L1J1-TX5" },
  { id: "G11_IOH_PER", ahnen: 3536, name: "Iohannis Peruzzetto", dates: "1655 – 1709", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "11.ª generación (FS)", bio: "Nacido en 1655 en la República de Venecia; padre de Urban Peruzzetto.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1J1-TX5", sourceRef: "FS L1J1-TX5" },
  { id: "G11_ANT_BALD", ahnen: 3544, name: "Antonio Baldissin", dates: "n. 1678", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "11.ª generación (FS)", bio: "Hijo de Bortolamio Baldissin; casado con Cecilia Cenedes (1683–1730) en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1J1-TX5", sourceRef: "FS L1J1-TX5" },
  { id: "G11_FRANC_BIA", ahnen: 3552, name: "Franciscus Dal Bianco", dates: "1665 – 1741", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "11.ª generación (FS)", bio: "Hijo de Joannes Dominicus De Bianco y Dominica; padre de Domenico Dal Bianco (1701) en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1K4-BP3", sourceRef: "FS L1K4-BP3" },
  { id: "G11_LUCIA_SIE", ahnen: 3553, name: "Lucia De Siè", dates: "1671 – 1741", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "11.ª generación (FS)", bio: "Hija de Angelus De Siè y Margarita; esposa de Franciscus Dal Bianco en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1K4-BP3", sourceRef: "FS L1K4-BP3" },

  // Gen XII · Rama Véneta (c. 1635–1650 · República de Venecia)
  { id: "G12_FRANC_SCUD", ahnen: 7040, name: "Francesco Scudeller", dates: "c. 1645", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "12.ª generación (FS)", bio: "Ancestro más antiguo documentado de la línea Scudeller (Treviso, República de Venecia); padre de Antonio Scudeller (1672–1751).", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1J1-TX5", sourceRef: "FS L1J1-TX5" },
  { id: "G12_BERN_SCUD", ahnen: 7041, name: "Bernardina (Scudeller)", dates: "c. 1648", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "12.ª generación (FS)", bio: "Esposa de Francesco Scudeller en Treviso, República de Venecia.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1J1-TX5", sourceRef: "FS L1J1-TX5" },
  { id: "G12_BORT_BALD", ahnen: 7088, name: "Bortolamio Baldissin", dates: "c. 1650", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "12.ª generación (FS)", bio: "Padre de Antonio Baldissin (1678) en Treviso, República de Venecia.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1J1-TX5", sourceRef: "FS L1J1-TX5" },
  { id: "G12_JDOM_BIA", ahnen: 7104, name: "Joannes D. De Bianco", dates: "c. 1638", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "12.ª generación (FS)", bio: "Padre de Franciscus Dal Bianco (1665–1741) en Treviso, República de Venecia.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1K4-BP3", sourceRef: "FS L1K4-BP3" },
  { id: "G12_DOM_BIA", ahnen: 7105, name: "Dominica (De Bianco)", dates: "c. 1640", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "12.ª generación (FS)", bio: "Esposa de Joannes Dominicus De Bianco en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1K4-BP3", sourceRef: "FS L1K4-BP3" },
  { id: "G12_ANG_SIE", ahnen: 7106, name: "Angelus De Siè", dates: "c. 1642", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "12.ª generación (FS)", bio: "Padre de Lucia De Siè (1671–1741) en Treviso, República de Venecia; hijo de Pasqualino De Siè (c. 1607).", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1K4-BP3", sourceRef: "FS L1K4-BP3" },
  { id: "G12_MARG_SIE", ahnen: 7107, name: "Margarita (De Siè)", dates: "c. 1645", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "12.ª generación (FS)", bio: "Esposa de Angelus De Siè en Treviso.", fsUrl: "https://www.familysearch.org/es/tree/pedigree/fanchart/L1K4-BP3", sourceRef: "FS L1K4-BP3" },
  // Gen XIII · Rama Véneta (c. 1607–1613 · República de Venecia — ancestros italianos más antiguos del archivo)
  { id: "G13_FRANC_BIA", ahnen: 14208, name: "Franciscus De Bianco", dates: "c. 1613", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "13.ª generación (FS)", bio: "Padre de Joannes Dominicus De Bianco (1637) en Treviso, República de Venecia (FS LDHK-FR1).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDHK-FR1", sourceRef: "FS LDHK-FR1 (Treviso)" },
  { id: "G13_PASQ_SIE", ahnen: 14212, name: "Pasqualino De Siè", dates: "c. 1607", place: "Treviso, Rep. de Venecia", placeId: "treviso", quadrant: "palladino", status: "candidate", relation: "13.ª generación (FS)", bio: "Padre de Angelus De Siè (1643) en Treviso, República de Venecia; ancestro italiano más antiguo documentado del archivo (c. 1607, FS LDHL-88R).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDHL-88R", sourceRef: "FS LDHL-88R (Treviso, 1607)" },

  // Gen VI (64..87)
  { id: "G6_CIPRIANO_1799", ahnen: 64, name: "Cipriano Villarroel", dates: "1799 – 1841", place: "Rosario, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "6.ª generación (FS)", bio: "Bautizado el 24 oct 1799 en Ntra. Sra. del Rosario; casado el 5 ago 1830 con María Hilaria Medina; fallecido el 22 jul 1841.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDB1-334", sourceRef: "FS LDB1-334 (13 fuentes)" },
  { id: "G6_HILARIA", ahnen: 65, name: "María Hilaria Medina", dates: "baut. 3 ago 1810", place: "Barrancas → Rosario, SF", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "6.ª generación (FS)", bio: "Bautizada en San Jerónimo, Barrancas; casada en Rosario en 1830.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KGFB-KQD", sourceRef: "FS KGFB-KQD (13 fuentes)" },
  { id: "G6_MANUEL", ahnen: 66, name: "Manuel Baigorri", dates: "baut. 13 jun 1803", place: "Barrancas / Coronda, SF", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "6.ª generación (FS)", bio: "Bautizado en San Jerónimo, Barrancas; padre de María Jacinta Baigorry.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KG52-G4N", sourceRef: "FS KG52-G4N (13 fuentes)" },
  { id: "G6_MARTINA", ahnen: 67, name: "María Martina Gómez", dates: "baut. 21 jul 1815", place: "Barrancas / Coronda, SF", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "6.ª generación (FS)", bio: "Bautizada en San Jerónimo, Barrancas; madre de María Jacinta Baigorry.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KG5X-6TR", sourceRef: "FS KG5X-6TR (13 fuentes)" },
  { id: "G6_MATTIA_CENA", ahnen: 84, name: "Mattia Cena", dates: "1786 – 1858", place: "Chivasso, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (confirmada)", bio: "Nacido el 29 nov 1786 y fallecido el 1 feb 1858 en Chivasso; casado el 19 abr 1830 con Maria Pogliano.", fsUrl: "https://www.familysearch.org/es/tree/person/details/G7Z5-6F1", sourceRef: "FS G7Z5-6F1 (Diocesi di Ivrea)" },
  { id: "G6_MARIA_POG", ahnen: 85, name: "Maria Pogliano", dates: "s. XIX", place: "Chivasso, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (confirmada)", bio: "Hija de Giovanni Pogliano; casada con Mattia Cena en 1830 en Chivasso.", fsUrl: "https://www.familysearch.org/es/tree/person/details/GC9B-2QR", sourceRef: "FS GC9B-2QR" },
  { id: "G6_FRANC_FOR", ahnen: 86, name: "Francesco Foresto", dates: "f. 13 sep 1859", place: "Chivasso, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (confirmada)", bio: "Padre de Margherita Foresto en Chivasso.", fsUrl: "https://www.familysearch.org/es/tree/person/details/GQKC-C3K", sourceRef: "FS GQKC-C3K" },
  { id: "G6_ROSA_BAIL", ahnen: 87, name: "Rosa Bailetto (Baglietto)", dates: "1822 – 1892", place: "Candia Canavese → Chivasso, Torino", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (confirmada)", bio: "Nacida en 1822 en Candia Canavese (Torino, Piamonte), hija de Domenico Baglietto; esposa de Francesco Foresto; fallecida el 17 nov 1892 en Chivasso (Stato Civile Torino, FS X3G9-K1H4).", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:X3G9-K1H4?lang=es", sourceRef: "FS X3G9-K1H4 · GC9B-93M (Defunción Chivasso 1892)" },
  { id: "G6_GIOV_DAN", ahnen: 88, name: "Giovanni Daniele", dates: "1790 – 1858", place: "Verolengo, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (confirmada)", bio: "Padre de Antonio Daniele (1819) en Verolengo / Torrazza Piemonte, Torino (2 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LBXQ-H11", sourceRef: "FS LBXQ-H11 (2 fuentes)" },
  { id: "G6_ORS_GAST", ahnen: 89, name: "Orsola Gastaldi", dates: "1790 – 1853", place: "Verolengo, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (confirmada)", bio: "Esposa de Giovanni Daniele en Verolengo, Torino (2 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LK9F-BYF", sourceRef: "FS LK9F-BYF (2 fuentes)" },
  { id: "G6_MASS_MIN", ahnen: 90, name: "Massimo Minetti", dates: "1800 – 1870", place: "Torino, Piamonte, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (FS)", bio: "Padre de Francesca Minetti (1830) en Torino.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LK9N-MW9", sourceRef: "FS LK9N-MW9" },
  { id: "G6_MAR_GAST", ahnen: 91, name: "Maria Gastaldo", dates: "f. 1853", place: "Torino, Piamonte, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (FS)", bio: "Esposa de Massimo Minetti en Torino.", fsUrl: "https://www.familysearch.org/es/tree/person/details/PMBF-4RH", sourceRef: "FS PMBF-4RH" },
  { id: "G6_PIET_MEIN", ahnen: 92, name: "Pietro Meinardi", dates: "f. 1873", place: "Verolengo, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (FS)", bio: "Padre de Baldassarre Meinardi (1832) en Torino.", fsUrl: "https://www.familysearch.org/es/tree/person/details/PMB9-3TH", sourceRef: "FS PMB9-3TH" },
  { id: "G6_MAR_MON", ahnen: 93, name: "Maria Monaco", dates: "f. 1854", place: "Verolengo, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (FS)", bio: "Esposa de Pietro Meinardi en Torino.", fsUrl: "https://www.familysearch.org/es/tree/person/details/PMB3-JPQ", sourceRef: "FS PMB3-JPQ" },
  { id: "G6_GANT_MON", ahnen: 94, name: "Giuseppe Antonio Monaco", dates: "f. 1859", place: "Verolengo, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (confirmada)", bio: "Padre de Catterina Monaco (1836) en Torino (1 fuente).", fsUrl: "https://www.familysearch.org/es/tree/person/details/PMB9-3RG", sourceRef: "FS PMB9-3RG (1 fuente)" },
  { id: "G6_TER_CARR", ahnen: 95, name: "Teresa Carrera", dates: "f. 1854", place: "Verolengo, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "6.ª generación (confirmada)", bio: "Esposa de Giuseppe Antonio Monaco en Torino (1 fuente).", fsUrl: "https://www.familysearch.org/es/tree/person/details/PMB3-G2G", sourceRef: "FS PMB3-G2G (1 fuente)" },

  // Gen VII (128..171)
  { id: "G7_FRANCISCO", ahnen: 128, name: "Francisco Villarroel Moreyra", dates: "c. 1760 – 1816", place: "Rosario, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "7.ª generación (FS)", bio: "45 fuentes parroquiales en Rosario; casado el 17 jun 1787 con María Magdalena Ayrala.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KGRV-Y9N", sourceRef: "FS KGRV-Y9N (45 fuentes)" },
  { id: "G7_MAGDALENA", ahnen: 129, name: "María Magdalena Ayrala", dates: "1769 – 1842", place: "Rosario, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "7.ª generación (FS)", bio: "31 fuentes parroquiales en Rosario; nacida el 31 jul 1769.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KGRV-Y9V", sourceRef: "FS KGRV-Y9V (31 fuentes)" },
  { id: "G7_BENITO", ahnen: 130, name: "Benito Medina", dates: "n. 1775", place: "Coronda, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "7.ª generación (FS)", bio: "Casado el 4 ago 1802 en Coronda con María Lorenza Gómez.", fsUrl: "https://www.familysearch.org/es/tree/person/details/GJTB-RS8", sourceRef: "FS GJTB-RS8" },
  { id: "G7_LORENZA", ahnen: 131, name: "María Lorenza Gómez", dates: "n. 1780", place: "Coronda, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "7.ª generación (FS)", bio: "Madre de María Hilaria Medina (1810).", fsUrl: "https://www.familysearch.org/es/tree/person/details/GJTB-NWV", sourceRef: "FS GJTB-NWV" },
  { id: "G7_MARIANO", ahnen: 132, name: "José Mariano Baigorri", dates: "n. 1770", place: "Coronda, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "7.ª generación (FS)", bio: "Casado el 24 ene 1791 en Coronda con María de la Trinidad Leiva.", fsUrl: "https://www.familysearch.org/es/tree/person/details/G7TF-8NR", sourceRef: "FS G7TF-8NR" },
  { id: "G7_TRINIDAD", ahnen: 133, name: "María de la Trinidad Leiva", dates: "n. 1771", place: "Coronda, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "7.ª generación (FS)", bio: "Madre de Manuel Baigorri (1803).", fsUrl: "https://www.familysearch.org/es/tree/person/details/G7TF-RHL", sourceRef: "FS G7TF-RHL" },
  { id: "G7_ANT_CENA_SR", ahnen: 168, name: "Antonio Cena", dates: "s. XVIII", place: "Chivasso, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "7.ª generación (confirmada)", bio: "Padre de Mattia Cena (1786) en registros parroquiales de la Diócesis de Ivrea. Ancestro 100% confirmado más antiguo de la línea Pogliano–Cena.", fsUrl: "https://www.familysearch.org/es/tree/person/details/P3DR-YB4", sourceRef: "FS P3DR-YB4 (Diocesi di Ivrea)" },
  { id: "G7_MADD_CENA", ahnen: 169, name: "Maddalena Cena", dates: "s. XVIII", place: "Chivasso, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "7.ª generación (confirmada)", bio: "Madre de Mattia Cena (1786) en Chivasso.", fsUrl: "https://www.familysearch.org/es/tree/person/details/P3DT-QHT", sourceRef: "FS P3DT-QHT (Diocesi di Ivrea)" },
  { id: "G7_GIOV_POG", ahnen: 170, name: "Giovanni Pogliano", dates: "s. XVIII–XIX", place: "Chivasso, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "7.ª generación (confirmada)", bio: "Padre de Maria Pogliano en Chivasso (pista Diocesi di Ivrea con Agnese Pogliano).", fsUrl: "https://www.familysearch.org/es/tree/person/details/P3DT-7MD", sourceRef: "FS P3DT-7MD" },
  { id: "G7_AGNESE_POG", ahnen: 171, name: "Agnese Pogliano", dates: "s. XVIII–XIX", place: "Chivasso, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "candidate", relation: "7.ª generación (pista)", bio: "Pista de cónyuge de Giovanni Pogliano en la Diócesis de Ivrea.", fsUrl: "https://www.familysearch.org/es/tree/person/research-help/P3DT-7MD", sourceRef: "FS P3DT-7MD hint" },
  { id: "G7_DOM_BAGL", ahnen: 174, name: "Domenico Baglietto", dates: "s. XVIII–XIX", place: "Candia Canavese, Torino, Italia", placeId: "chivasso", quadrant: "pogliano", status: "confirmed", relation: "7.ª generación (confirmada)", bio: "Padre de Rosa Baglietto (Bailetto, n. 1822 en Candia Canavese – f. 17 nov 1892 en Chivasso), confirmado por el acta civil de defunción de 1892 en Chivasso (FS X3G9-K1H4).", fsUrl: "https://www.familysearch.org/ark:/61903/1:1:X3G9-K1H4?lang=es", sourceRef: "FS X3G9-K1H4 (Stato Civile Torino 1892)" },

  // Gen VIII → Gen XV (Línea colonial Villarroel / Ludueña / Arroyo / Rosales / Madeira)
  { id: "G8_IGNACIO", ahnen: 256, name: "Ignacio Villarroel Ludueña", dates: "baut. 9 sep 1731", place: "Rosario, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "8.ª generación (FS)", bio: "Bautizado en Ntra. Sra. del Rosario en 1731 (17 fuentes); casado en 1752 con María Josefa Moreyra.", fsUrl: "https://www.familysearch.org/es/tree/person/details/G3CW-7Y4", sourceRef: "FS G3CW-7Y4 (17 fuentes)" },
  { id: "G8_MJOSEFA", ahnen: 257, name: "María Josefa Moreyra", dates: "c. 1732 – 1761", place: "Rosario, Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "8.ª generación (FS)", bio: "Fallecida el 8 nov 1761 en Rosario (9 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/GZGQ-LL1", sourceRef: "FS GZGQ-LL1" },
  { id: "G9_JOSEPH_VIL", ahnen: 512, name: "Joseph González de Villarroel", dates: "c. 1690 – 1769", place: "Santa Fe → Rosario", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "9.ª generación (FS)", bio: "Casado el 5 nov 1718 en la Catedral Todos los Santos de Santa Fe con Ana Francisca Ludueña; poblador temprano del Pago de los Arroyos; fallecido el 25 oct 1769 en Rosario.", fsUrl: "https://www.familysearch.org/es/tree/person/details/GHFG-HP5", sourceRef: "FS GHFG-HP5 (11 fuentes · Acta 1718)" },
  { id: "G9_ANA_LUD", ahnen: 513, name: "Ana Francisca Ludueña", dates: "c. 1699", place: "Córdoba → Santa Fe / Rosario", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "9.ª generación (FS)", bio: "Hija de Antonio Ludueña (familia que dio nombre al Arroyo Ludueña en Rosario) y Ana Álvarez de Irala.", fsUrl: "https://www.familysearch.org/es/tree/person/details/GHFG-CZ4", sourceRef: "FS GHFG-CZ4 (11 fuentes)" },
  { id: "G10_ANT_LUD", ahnen: 1026, name: "Antonio Ludueña", dates: "c. 1655 – 1743", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "10.ª generación (FS)", bio: "Poblador del Pago de los Arroyos junto a los Villarroel hacia 1718; dio nombre al Arroyo Ludueña.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LYV8-C7Y", sourceRef: "FS LYV8-C7Y (10 fuentes)" },
  { id: "G10_ANA_IRALA", ahnen: 1027, name: "Ana Álvarez de Irala", dates: "c. 1660", place: "Paraguay / Córdoba", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "10.ª generación (FS)", bio: "Esposa de Antonio Ludueña (7 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LYV8-89D", sourceRef: "FS LYV8-89D" },
  { id: "G11_JUAN_LUD", ahnen: 2052, name: "Juan de Ludueña R. Arroyo", dates: "n. 1613", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "11.ª generación (FS)", bio: "Casado el 30 ago 1650 en la Catedral Ntra. Sra. de la Asunción, Córdoba con Pascuala Gutiérrez Jacome.", fsUrl: "https://www.familysearch.org/es/tree/person/details/2H27-SNS", sourceRef: "FS 2H27-SNS (8 fuentes)" },
  { id: "G11_PASCUALA", ahnen: 2053, name: "Pascuala Gutiérrez Jacome", dates: "n. 1630", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "11.ª generación (FS)", bio: "Hija de Blas Gutiérrez y María Jacome; casada en 1650 en la Catedral de Córdoba.", fsUrl: "https://www.familysearch.org/es/tree/person/details/99RN-6M6", sourceRef: "FS 99RN-6M6 (8 fuentes)" },
  { id: "G12_MANUEL_RAV", ahnen: 4104, name: "Manuel Rodríguez Ravanal", dates: "1568 – 1648", place: "Funchal, Madeira → Río Segundo", placeId: "madeira", quadrant: "villarruel", status: "confirmed", relation: "12.ª generación (FS)", bio: "Nacido en Funchal, Madeira (Portugal); dote de 1590, protocolo AGN 1630 y testamento en Río Segundo, Córdoba (1648).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LBPD-948", sourceRef: "FS LBPD-948 (7 fuentes coloniales)" },
  { id: "G12_JUANA_ARROYO", ahnen: 4105, name: "Juana de Arroyo (Ludueña)", dates: "c. 1576 – 1625", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "12.ª generación (FS)", bio: "Casada el 21 sep 1590 en Córdoba con Manuel Rodríguez Ravanal.", fsUrl: "https://www.familysearch.org/es/tree/person/details/M2JZ-R2Q", sourceRef: "FS M2JZ-R2Q (8 fuentes)" },
  { id: "G12_BLAS_GUT", ahnen: 4106, name: "Blas Gutiérrez", dates: "c. 1600", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "12.ª generación (FS)", bio: "Documentado en 11 registros parroquiales coloniales de Córdoba.", fsUrl: "https://www.familysearch.org/es/tree/person/details/G46Y-YLR", sourceRef: "FS G46Y-YLR (11 fuentes)" },
  { id: "G12_MARIA_JAC", ahnen: 4107, name: "María Jacome", dates: "c. 1604", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "12.ª generación (FS)", bio: "Esposa de Blas Gutiérrez (8 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/G46B-S9B", sourceRef: "FS G46B-S9B" },
  { id: "G13_MANUEL_ROD", ahnen: 8208, name: "Manuel Rodrigues", dates: "c. 1540", place: "Arco da Calheta, Madeira", placeId: "madeira", quadrant: "villarruel", status: "confirmed", relation: "13.ª generación (FS)", bio: "Padre de Manuel Rodríguez Ravanal en la isla de Madeira, Portugal.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LHCX-8MJ", sourceRef: "FS LHCX-8MJ (4 fuentes)" },
  { id: "G13_INACIA_GOM", ahnen: 8209, name: "Inácia Gomes", dates: "c. 1550", place: "Madeira, Portugal", placeId: "madeira", quadrant: "villarruel", status: "confirmed", relation: "13.ª generación (FS)", bio: "Esposa de Manuel Rodrigues en Madeira.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LHCX-8MV", sourceRef: "FS LHCX-8MV" },
  { id: "G13_JUAN_LUD", ahnen: 8210, name: "Capt. Juan de Ludueña", dates: "baut. 1556 – 1625", place: "Medina de Rioseco, Valladolid → Cba.", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "13.ª generación (FS)", bio: "Bautizado el 21 sep 1556 en Medina de Rioseco, Valladolid; licencia de la Casa de Contratación de Sevilla (25 nov 1559); fallecido en Córdoba en 1625.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LTY5-C9G", sourceRef: "FS LTY5-C9G (6 fuentes)" },
  { id: "G13_ISABEL_ROS", ahnen: 8211, name: "Isabel de Rosales", dates: "1559 – c. 1582", place: "Santiago del Estero → Córdoba", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "13.ª generación (FS)", bio: "Hija del Capt. Blas de Rosales; casada el 2 nov 1576 en la Catedral de Córdoba con el Capt. Juan de Ludueña.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KJ4G-BYZ", sourceRef: "FS KJ4G-BYZ" },
  { id: "G14_PEDRO_LUD", ahnen: 16420, name: "Pedro de Ludueña Gómez", dates: "1522 – 1579", place: "Ocaña, Toledo → Córdoba", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "14.ª generación (FS)", bio: "Nacido en Ocaña, Toledo; Regidor y Tesorero del Cabildo de Córdoba; fallecido en Córdoba en 1579.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KP7W-G6H", sourceRef: "FS KP7W-G6H (11 fuentes)" },
  { id: "G14_JUANA_ARR", ahnen: 16421, name: "Juana de Arroyo Sánchez", dates: "c. 1522", place: "Valladolid, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "14.ª generación (FS)", bio: "Casada c. 1543 en Valladolid con Pedro de Ludueña Gómez.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KJ4G-BQH", sourceRef: "FS KJ4G-BQH (9 fuentes)" },
  { id: "G14_BLAS_ROS", ahnen: 16422, name: "Capt. Blas de Rosales", dates: "1514 – 1574", place: "Granada, España → Córdoba", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "14.ª generación (FS)", bio: "Nacido en Granada; co-fundador de la ciudad de Córdoba junto a Jerónimo Luis de Cabrera en 1573; muerto en Ongamira el 14 feb 1574.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LV8Q-RM7", sourceRef: "FS LV8Q-RM7" },
  { id: "G15_LORENZO_LUD", ahnen: 32840, name: "Lorenzo de Ludueña", dates: "c. 1500", place: "Ocaña, Toledo, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Nombrado en la licencia de pasajeros a Indias de Sevilla (25 nov 1559).", fsUrl: "https://www.familysearch.org/es/tree/person/details/KJ4G-BDR", sourceRef: "Licencia Sevilla 1559" },
  { id: "G15_ISABEL_GOM", ahnen: 32841, name: "Isabel Gómez", dates: "c. 1500", place: "Ocaña, Toledo, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Esposa de Lorenzo de Ludueña en Ocaña, Toledo.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KJ4G-1QC", sourceRef: "Licencia Sevilla 1559" },
  { id: "G15_MIGUEL_ARR", ahnen: 32842, name: "Miguel de Arroyo", dates: "c. 1504", place: "Valladolid, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Padre de Juana de Arroyo Sánchez en Valladolid.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KHBM-CKV", sourceRef: "Licencia Sevilla 1559" },
  { id: "G15_CATALINA_SAN", ahnen: 32843, name: "Catalina Sánchez", dates: "c. 1506", place: "Valladolid, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Madre de Juana de Arroyo Sánchez en Valladolid.", fsUrl: "https://www.familysearch.org/es/tree/person/details/KFNT-8M6", sourceRef: "Licencia Sevilla 1559" },

  // Gen VIII → Gen XVII · Línea Baigorri → Tejeda → Juan de Garay → Suárez de Toledo / Sanabria (1456–1787 · con fuentes reales en cada generación)
  { id: "G8_JC_BAIG", ahnen: 264, name: "Juan Clemente Baigorri", dates: "c. 1725 – 1787", place: "Calamuchita, Cba. → Coronda, SF", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "8.ª generación (Auditada)", bio: "Natural de Calamuchita (Córdoba), hijo del Maestre de Campo Juan Clemente de Baigorrí y Tejeda y María Francisca de Ávila y Ferreira. Casado en Coronda (San Jerónimo, Santa Fe) en agosto de 1750 con Rosa Oroño; padre de Mariano Baigorri (confirmado en acta matrimonial de 24 ene 1791, FS QPCW-M54R).", fsUrl: "https://www.familysearch.org/es/tree/person/details/G7TY-S6W", sourceRef: "Auditado: Matrim. Coronda 1750 + Acta 1791 (QPCW-M54R) · CEG Rosario" },
  { id: "G8_ROSA_ORO", ahnen: 265, name: "Rosa Oroño", dates: "1729 – 1819", place: "Santa Fe / Coronda", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "8.ª generación (Auditada)", bio: "Hija del Cap. Esteban de Oroño y Calderón y Gerarda Godoy; casada en agosto de 1750 en Coronda con Juan Clemente Baigorri; madre de Mariano Baigorri (acta 1791, QPCW-M54R) (21 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LK4X-QRC", sourceRef: "Auditado: Matrim. Coronda 1750 + QPCW-M54R (21 fuentes)" },
  { id: "G9_JOSE_BAIG", ahnen: 528, name: "Mtre. Juan C. de Baigorrí y Tejeda", dates: "c. 1690 – s. XVIII", place: "Córdoba / Calamuchita", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "9.ª generación (Auditada)", bio: "Maestre de Campo Juan Clemente de Baigorrí y Tejeda (corregido tras auditoría frente a su hermano José); hijo de Juan Clemente de Baigorrí y Brizuela y Gabriela de Tejeda y Garay; casado con María Francisca de Ávila y Ferreira.", fsUrl: "https://www.familysearch.org/es/tree/person/details/L83K-3PM", sourceRef: "Auditado: Centro de Estudios Genealógicos de Rosario / Córdoba" },
  { id: "G9_MARIANA_BAZ", ahnen: 529, name: "María F. de Ávila y Ferreira", dates: "c. 1700", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "9.ª generación (Auditada)", bio: "María Francisca de Ávila y Ferreira; esposa del Maestre de Campo Juan Clemente de Baigorrí y Tejeda y madre de Juan Clemente Baigorri (m. 1750 Coronda).", sourceRef: "Auditado: CEG Rosario / Córdoba" },
  { id: "G9_ESTEBAN_ORO", ahnen: 530, name: "Cap. Esteban de Oroño", dates: "1693 – 1751", place: "Santa Fe colonial", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "9.ª generación (FS)", bio: "Capitán Esteban de Oroño y Calderón; casado con Gerarda Godoy (18 fuentes coloniales).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LCTG-LD2", sourceRef: "FS LCTG-LD2 (18 fuentes)" },
  { id: "G9_GERARDA_GOD", ahnen: 531, name: "Gerarda Godoy", dates: "n. 1698", place: "Santa Fe colonial", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "9.ª generación (FS)", bio: "Esposa del Cap. Esteban de Oroño y madre de Rosa Oroño (22 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/GR9K-TDG", sourceRef: "FS GR9K-TDG (22 fuentes)" },
  { id: "G10_JC_BAIG_BRIZ", ahnen: 1056, name: "Juan C. de Baigorrí y Brizuela", dates: "1658 – 1723", place: "Córdoba / La Rioja colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "10.ª generación (FS)", bio: "Hijo de Juan Martínez de Baigorri Elso y Paula María de Brizuela y Doria; casado con Gabriela de Tejeda y Garay (15 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/L83K-3PM", sourceRef: "FS L83K-3PM (15 fuentes)" },
  { id: "G10_GAB_TEJ", ahnen: 1057, name: "Gabriela de Tejeda y Garay", dates: "1667 – 1726", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "10.ª generación (FS)", bio: "Hija de Juan de Tejeda Garay y Francisca de Cárdenas Figueroa; une el linaje Baigorri con los Tejeda y los Garay (7 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/K1KW-NK9", sourceRef: "FS K1KW-NK9 (7 fuentes)" },
  { id: "G11_JUAN_BAIG_ELSO", ahnen: 2112, name: "Juan M. de Baigorri Elso", dates: "1632 – 1678", place: "Navarra → Córdoba colonial", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "11.ª generación (FS)", bio: "Juan Martínez de Baigorri y Elso; casado con Paula María de Brizuela y Doria (5 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/L83K-3TW", sourceRef: "FS L83K-3TW (5 fuentes)" },
  { id: "G11_PAULA_BRIZ", ahnen: 2113, name: "Paula M. de Brizuela y Doria", dates: "n. 1638", place: "La Rioja / Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "11.ª generación (FS)", bio: "Hija del Gral. Pedro Nicolás Gómez de Brizuela y Mariana Doria Salcedo (4 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/L83K-3YK", sourceRef: "FS L83K-3YK (4 fuentes)" },
  { id: "G11_JUAN_TEJ", ahnen: 2114, name: "Juan de Tejeda Garay", dates: "n. 1628", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "11.ª generación (FS)", bio: "Hijo de Hernando de Tejeda Mexía Mirabal e Isabel de Garay Saavedra; casado con Francisca de Cárdenas Figueroa (13 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/MX9B-RHL", sourceRef: "FS MX9B-RHL (13 fuentes)" },
  { id: "G11_FRANC_CARD", ahnen: 2115, name: "Francisca de Cárdenas Figueroa", dates: "n. 1643", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "11.ª generación (FS)", bio: "Esposa de Juan de Tejeda Garay (8 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/L6G6-W5D", sourceRef: "FS L6G6-W5D (8 fuentes)" },
  { id: "G12_HERN_TEJ", ahnen: 4228, name: "Hernando de Tejeda Mirabal", dates: "1590 – 1665", place: "Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "12.ª generación (FS)", bio: "Hijo del co-fundador de Córdoba Tristán de Tejeda y Clara Leonor Mexía Mirabal; casado con Isabel de Garay Saavedra (11 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/KDBJ-RRC", sourceRef: "FS KDBJ-RRC (11 fuentes)" },
  { id: "G12_ISAB_GARAY", ahnen: 4229, name: "Isabel de Garay Saavedra", dates: "n. 1595", place: "Santa Fe / Córdoba colonial", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "12.ª generación (FS)", bio: "Hija del Gral. Juan de Garay Becerra y Juana de Saavedra y Sanabria; nieta de Juan de Garay (fundador de Santa Fe y Buenos Aires) y sobrina de Hernandarias (8 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/L83K-Q3C", sourceRef: "FS L83K-Q3C (8 fuentes)" },
  { id: "G13_TRISTAN_TEJ", ahnen: 8456, name: "Cap. Tristán de Tejeda", dates: "1532 – 1617", place: "España → Co-fund. Córdoba 1573", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "13.ª generación (FS)", bio: "Capitán Tristán de Tejeda y Ocález; co-fundador de la ciudad de Córdoba en 1573 junto a Jerónimo Luis de Cabrera; casado con Clara Leonor Mexía Mirabal (19 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/L83K-7HJ", sourceRef: "FS L83K-7HJ (19 fuentes)" },
  { id: "G13_CLARA_MEX", ahnen: 8457, name: "Clara Leonor Mexía Mirabal", dates: "1550 – 1612", place: "Santiago del Estero → Córdoba", placeId: "cordoba", quadrant: "villarruel", status: "confirmed", relation: "13.ª generación (FS)", bio: "Esposa del Cap. Tristán de Tejeda en Córdoba (5 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDMD-R9B", sourceRef: "FS LDMD-R9B (5 fuentes)" },
  { id: "G13_JGARAY_MOZO", ahnen: 8458, name: "Gral. Juan de Garay Becerra", dates: "1568 – 1638", place: "Santa Fe / Asunción", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "13.ª generación (FS)", bio: "Hijo de Juan de Garay e Isabel de Becerra y Contreras Mendoza; casado con Juana de Saavedra y Sanabria.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LD5W-N16", sourceRef: "FS LD5W-N16" },
  { id: "G13_JUANA_SAA", ahnen: 8459, name: "Juana de Saavedra y Sanabria", dates: "1575 – 1640", place: "Asunción → Santa Fe", placeId: "rosario", quadrant: "villarruel", status: "confirmed", relation: "13.ª generación (FS)", bio: "Hija de Martín Suárez de Toledo y María de Sanabria Calderón; hermana del gobernador Hernandarias.", fsUrl: "https://www.familysearch.org/es/tree/person/details/PXGR-JKT", sourceRef: "FS PXGR-JKT" },
  { id: "G14_JUAN_GARAY", ahnen: 16916, name: "Juan de Garay", dates: "1528 – 1583", place: "Orduña / Burgos → Fund. Sta. Fe y Bs. As.", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "14.ª generación (FS)", bio: "Conquistador y explorador español; fundador de Santa Fe (1573) y de la segunda Buenos Aires (1580). Casado con Isabel de Becerra y Contreras Mendoza (6 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/L6NB-GMZ", sourceRef: "FS L6NB-GMZ (6 fuentes)" },
  { id: "G14_ISAB_BEC", ahnen: 16917, name: "Isabel de Becerra y Mendoza", dates: "1529 – 1615", place: "Cáceres, España → Santa Fe", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "14.ª generación (FS)", bio: "Esposa de Juan de Garay (3 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LJ5Z-PWQ", sourceRef: "FS LJ5Z-PWQ (3 fuentes)" },
  { id: "G14_MARTIN_SUA", ahnen: 16918, name: "Martín Suárez de Toledo", dates: "1520 – 1584", place: "Sevilla → Gob. Río de la Plata", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "14.ª generación (FS)", bio: "Nacido en Sevilla; Gobernador del Río de la Plata y del Paraguay (1572–1574); esposo de María de Sanabria Calderón y padre de Hernandarias y de Juana de Saavedra (17 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LD53-CX9", sourceRef: "FS LD53-CX9 (17 fuentes)" },
  { id: "G14_MARIA_SAN", ahnen: 16919, name: "María de Sanabria Calderón", dates: "1533 – 1614", place: "Medellín, España → Asunción", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "14.ª generación (FS)", bio: "Hija del Adelantado Juan de Sanabria y Mencía Calderón; esposa de Martín Suárez de Toledo y madre de Hernandarias (18 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LD73-SJH", sourceRef: "FS LD73-SJH (18 fuentes)" },
  { id: "G15_CAT_MEND", ahnen: 33833, name: "Catalina de Mendieta y Zárate", dates: "n. 1512", place: "Orduña / Álava, País Vasco", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Madre de Juan de Garay; hija de Lope Ortiz de Mendieta y Juana Ortiz de Zárate.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LX7T-PTD", sourceRef: "FS LX7T-PTD" },
  { id: "G15_JUAN_SAN", ahnen: 33838, name: "Juan de Sanabria", dates: "1504 – 1549", place: "Medellín, Extremadura, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Nombrado Adelantado del Río de la Plata por Carlos V en 1547; esposo de Mencía Calderón Ocampo (5 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/G57G-YHS", sourceRef: "FS G57G-YHS (5 fuentes)" },
  { id: "G15_MENCIA_CAL", ahnen: 33839, name: "Mencía Calderón Ocampo", dates: "1514 – 1593", place: "Extremadura → Asunción", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Conocida como «La Adelantada»: tras la muerte de su esposo Juan de Sanabria, lideró la expedición femenina de 1550 hacia el Río de la Plata y Asunción (8 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/KN68-GM8", sourceRef: "FS KN68-GM8 (8 fuentes)" },
  { id: "G16_LOPE_MEND", ahnen: 67666, name: "Lope Ortiz de Mendieta", dates: "1488 – 1553", place: "Álava / Vizcaya, País Vasco", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "16.ª generación (FS)", bio: "Lope Ortiz de Mendieta y Sáenz de Angulo; abuelo materno de Juan de Garay (4 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/KH99-TLT", sourceRef: "FS KH99-TLT (4 fuentes)" },
  { id: "G16_JUANA_ZAR", ahnen: 67667, name: "Juana Ortiz de Zárate", dates: "n. 1489", place: "Álava, País Vasco, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "16.ª generación (FS)", bio: "Esposa de Lope Ortiz de Mendieta y abuela materna de Juan de Garay (2 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/KJ45-CHX", sourceRef: "FS KJ45-CHX (2 fuentes)" },
  { id: "G17_LOPE_SR", ahnen: 135332, name: "Lope Ortiz de Mendieta (Sr.)", dates: "c. 1460", place: "País Vasco, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "17.ª generación (FS)", bio: "Ancestro vasco documentado más antiguo con fuentes en la rama Garay–Mendieta; padre de Lope Ortiz de Mendieta (1488) (2 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/MQ8C-X73", sourceRef: "FS MQ8C-X73 (2 fuentes)" },
  { id: "G17_ELVIRA_ANG", ahnen: 135333, name: "Elvira Sáenz de Angulo", dates: "c. 1464", place: "País Vasco, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "17.ª generación (FS)", bio: "Esposa de Lope Ortiz de Mendieta (1460) (2 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/KCKD-BNC", sourceRef: "FS KCKD-BNC (2 fuentes)" },
  { id: "G17_JUANA_HDEZ", ahnen: 135335, name: "Juana Hdez. de Zárate y Ugarte", dates: "c. 1456", place: "Álava, País Vasco, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "17.ª generación (FS)", bio: "Madre de Juana Ortiz de Zárate (1489) en el País Vasco; ancestro documentado más antiguo del archivo (c. 1456, 2 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/G3SN-GT8", sourceRef: "FS G3SN-GT8 (2 fuentes)" },

  // Gen XIV → Gen XVI · Linaje judeoconverso Tejeda–Ocález–Laínez (Soria, 1471–1537 · RAMHG / Inquisición de Cuenca)
  { id: "G14_TRISTAN_SR", ahnen: 16912, name: "Tristán Tejeda (Sr.)", dates: "c. 1510", place: "Deza, Soria, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "14.ª generación (FS)", bio: "Padre del co-fundador de Córdoba Cap. Tristán de Tejeda; casado con María Beltrán de Ocález en Deza, Soria.", fsUrl: "https://www.familysearch.org/es/tree/person/details/L83K-7RJ", sourceRef: "FS L83K-7RJ · RAMHG" },
  { id: "G14_MARIA_OCA", ahnen: 16913, name: "María Beltrán de Ocález", dates: "c. 1519", place: "Deza, Soria, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "14.ª generación (FS)", bio: "Madre del Cap. Tristán de Tejeda; hija de Diego de Ocález y Luisa Laínez (Deza, Soria).", fsUrl: "https://www.familysearch.org/es/tree/person/details/L83K-7TS", sourceRef: "FS L83K-7TS · RAMHG" },
  { id: "G15_DIEGO_OCA", ahnen: 33826, name: "Diego de Ocález Hernández", dates: "c. 1494", place: "Deza, Soria, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Vecino de Deza (Soria); esposo de Luisa Laínez y abuelo materno del co-fundador de Córdoba Cap. Tristán de Tejeda.", fsUrl: "https://www.familysearch.org/es/tree/person/details/GZVP-6VJ", sourceRef: "FS GZVP-6VJ · RAMHG" },
  { id: "G15_LUISA_LAIN", ahnen: 33827, name: "Luisa Laínez", dates: "c. 1498 – post 1537", place: "Almazán / Deza, Soria, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Documentada en los archivos de la Inquisición de Cuenca (procesada en 1537 acusada de judaizar) y en la RAMHG. Tía carnal del Padre Diego Laínez (2.º General de los Jesuitas, sucesor de San Ignacio de Loyola) y abuela materna del Cap. Tristán de Tejeda.", fsUrl: "https://www.familysearch.org/es/tree/person/details/L2ZB-F5Q", sourceRef: "FS L2ZB-F5Q · Inquisición de Cuenca 1537 / RAMHG" },
  { id: "G16_DIEGO_LAIN", ahnen: 67654, name: "Diego Laínez", dates: "1471 – 1524", place: "Almazán, Soria, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "16.ª generación (FS)", bio: "Mercader judeoconverso de Almazán, Soria (linaje Abén Rodrique, vinculado a las redes conversas castellanas de Soria/Bienveniste). Padre de Luisa Laínez y abuelo del Padre Diego Laínez (2.º General de los Jesuitas).", fsUrl: "https://www.familysearch.org/es/tree/person/details/P3XV-XR8", sourceRef: "FS P3XV-XR8 (3 fuentes) · RAMHG" },

  // Gen XV → Gen XVI · Linaje extremeño Becerra–Contreras Carvajal (Cáceres / Mérida, c. 1480–1553 · RAH)
  { id: "G15_FRANC_BEC", ahnen: 33834, name: "Cap. Francisco de Becerra", dates: "1509 – 1553", place: "Cáceres / Medellín, Extremadura", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Capitán extremeño, esposo de Isabel de Contreras Mendoza y padre de Isabel de Becerra (esposa de Juan de Garay).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LJ5Z-5KH", sourceRef: "FS LJ5Z-5KH · RAH" },
  { id: "G15_ISAB_CONT", ahnen: 33835, name: "Isabel de Contreras Mendoza", dates: "c. 1512", place: "Mérida / Medellín, Extremadura", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (FS)", bio: "Hija de Álvaro de Contreras y Carvajal y Juana Carrillo de Mendoza; madre de Isabel de Becerra (quien viajó con ella en la expedición de Mencía Calderón en 1550).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LJ5Z-PWQ", sourceRef: "Real Academia de la Historia (RAH)" },
  { id: "G16_ALV_CONT", ahnen: 67670, name: "Álvaro de Contreras y Carvajal", dates: "c. 1480", place: "Badajoz / Mérida, Extremadura", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "16.ª generación (FS)", bio: "Alcaide de la fortaleza de Mérida (Badajoz); casado con Juana Carrillo de Mendoza; entronca con la Casa extremeña de los Carvajal de Plasencia.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LJ5Z-TVS", sourceRef: "Real Academia de la Historia (RAH)" },
  { id: "G16_JUANA_CARR", ahnen: 67671, name: "Juana Carrillo de Mendoza", dates: "c. 1470", place: "Extremadura, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "16.ª generación (FS)", bio: "Esposa de Álvaro de Contreras y Carvajal; abuela materna de Isabel de Becerra (esposa de Juan de Garay) (3 fuentes).", fsUrl: "https://www.familysearch.org/es/tree/person/details/LJ5Z-TVS", sourceRef: "FS LJ5Z-TVS (3 fuentes) · RAH" },

  // Gen XV → Gen XVI · Casa de Saavedra (Sevilla · padres y abuelos de Martín Suárez de Toledo, RAH)
  { id: "G15_HERN_SAA", ahnen: 33836, name: "Hernando Arias de Saavedra", dates: "c. 1475", place: "Sevilla, Andalucía, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (RAH)", bio: "Correo Mayor de Sevilla; esposo de Beatriz Suárez de Figueroa Moscoso; padre de Martín Suárez de Toledo y abuelo paterno de Hernandarias (que llevó su nombre).", fsUrl: "https://www.familysearch.org/es/tree/person/details/GKP4-9B8", sourceRef: "Real Academia de la Historia (RAH) · FS GKP4-9B8" },
  { id: "G15_BEAT_FIG", ahnen: 33837, name: "Beatriz Suárez de Figueroa", dates: "c. 1495 – 1550", place: "Sevilla, Andalucía, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "15.ª generación (RAH)", bio: "Beatriz Suárez de Figueroa Moscoso; madre de Martín Suárez de Toledo en Sevilla.", fsUrl: "https://www.familysearch.org/es/tree/person/details/G57G-91D", sourceRef: "Real Academia de la Historia (RAH) · FS G57G-91D" },
  { id: "G16_HERN_ZAH", ahnen: 67672, name: "Hernando Arias, II Sr. de Zahara", dates: "c. 1445", place: "Sevilla / Zahara, Andalucía", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "16.ª generación (RAH)", bio: "Hernando Arias de Saavedra, II Señor de Zahara; casado con Juana de Mendoza Marmolejo en Sevilla.", fsUrl: "https://www.familysearch.org/es/tree/person/details/GKP4-9B8", sourceRef: "RAH · Casa de Saavedra de Sevilla" },
  { id: "G16_JUANA_MARM", ahnen: 67673, name: "Juana de Mendoza Marmolejo", dates: "c. 1450", place: "Sevilla, Andalucía, España", placeId: "espana", quadrant: "villarruel", status: "confirmed", relation: "16.ª generación (RAH)", bio: "Esposa de Hernando Arias de Saavedra, II Señor de Zahara (Sevilla).", fsUrl: "https://www.familysearch.org/es/tree/person/details/GKP4-9B8", sourceRef: "RAH · Casa de Saavedra de Sevilla" },

  // Gen XVII → Gen XL · Autopista Medieval Real: Carvajal → Casa de la Cerda → Alfonso X el Sabio & San Luis IX → Condes de Flandes → Carlomagno (742–1450)
  { id: "G17_GONZ_CONT", ahnen: 135340, name: "Gonzalo de Contreras Carvajal", dates: "c. 1445", place: "Mérida / Plasencia, Extremadura", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "17.ª generación (Crónicas)", bio: "Hijo de Fernán Núñez de Contreras y Sarra González de Carvajal; padre de Álvaro de Contreras y Carvajal (Alcaide de Mérida).", sourceRef: "Genealogía clásica extremeña (Plasencia / Mérida)" },
  { id: "G18_FERN_CONT", ahnen: 270680, name: "Fernán Núñez de Contreras", dates: "c. 1410", place: "Extremadura, España", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "18.ª generación (Crónicas)", bio: "Esposo de Sarra González de Carvajal.", sourceRef: "Crónicas nobiliarias de Plasencia" },
  { id: "G18_SARRA_CARV", ahnen: 270681, name: "Sarra González de Carvajal", dates: "c. 1415", place: "Plasencia, Extremadura", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "18.ª generación (Crónicas)", bio: "Hija de Diego González de Carvajal «el Bueno» y Sevilla López de Villalobos y de la Cerda; une a los Contreras con la Casa de Carvajal.", sourceRef: "Crónicas de Plasencia · Salazar y Castro" },
  { id: "G19_DIEGO_CARV", ahnen: 541362, name: "Diego G. de Carvajal «el Bueno»", dates: "1321 – 1400", place: "Plasencia, Extremadura", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "19.ª generación (Crónicas)", bio: "Diego González de Carvajal y Vargas II «el Bueno», Señor de la Casa de Carvajal en Plasencia; tronco de los Carvajal extremeños.", fsUrl: "https://www.familysearch.org/es/tree/person/details/GZZF-FMY", sourceRef: "FS GZZF-FMY (8 fuentes) · Salazar y Castro" },
  { id: "G19_SEVILLA_VIL", ahnen: 541363, name: "Sevilla López de Villalobos", dates: "c. 1325", place: "León / Plasencia, España", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "19.ª generación (Crónicas)", bio: "Sevilla López de Villalobos y de la Cerda; hija de Fernán Rodríguez de Villalobos e Inés de la Cerda; esposa de Diego González de Carvajal.", fsUrl: "https://www.familysearch.org/es/tree/person/details/LDK8-S61", sourceRef: "FS LDK8-S61 (3 fuentes) · Casa de la Cerda" },
  { id: "G20_FERN_VIL", ahnen: 1082726, name: "Fernán Rodríguez de Villalobos", dates: "c. 1300 – 1349", place: "Villalobos, León, España", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "20.ª generación (Crónicas)", bio: "Señor de Villalobos y Autillo; casado con Inés de la Cerda.", sourceRef: "Nobleza de León y Castilla" },
  { id: "G20_INES_CERDA", ahnen: 1082727, name: "Inés de la Cerda", dates: "c. 1305", place: "Castilla, España", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "20.ª generación (Crónicas)", bio: "Señora de Bembibre; conecta la casa de Villalobos y Carvajal con la Casa Real de la Cerda (rama primogénita de Alfonso X el Sabio).", sourceRef: "Salazar y Castro · Casa de la Cerda" },
  { id: "G21_ALF_CERDA", ahnen: 2165454, name: "Alfonso de la Cerda", dates: "1270 – 1333", place: "Valladolid / Francia", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "21.ª generación (Real)", bio: "Alfonso de la Cerda «el Desheredado», nieto primogénito de Alfonso X el Sabio y de San Luis IX de Francia; casado con Mafalda de Narbona.", sourceRef: "Historia Real de Castilla" },
  { id: "G21_MAF_NARB", ahnen: 2165455, name: "Mafalda de Narbona", dates: "c. 1275 – 1348", place: "Narbona, Francia", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "21.ª generación (Real)", bio: "Hija del vizconde Aymeric IV de Narbona; esposa de Alfonso de la Cerda.", sourceRef: "Historia Real de Castilla y Francia" },
  { id: "G22_FERN_CERDA", ahnen: 4330908, name: "Infante Fernando de la Cerda", dates: "1255 – 1275", place: "Valladolid, Castilla", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "22.ª generación (Real)", bio: "Hijo primogénito y heredero del Rey Alfonso X «el Sabio» de Castilla; casado en 1269 con Blanca de Francia.", sourceRef: "Crónica de Alfonso X" },
  { id: "G22_BLANCA_FR", ahnen: 4330909, name: "Blanca de Francia", dates: "1253 – 1320", place: "Jaffa / París → Castilla", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "22.ª generación (Real)", bio: "Princesa de Francia, hija del Rey San Luis IX de Francia y Margarita de Provenza; esposa del Infante Fernando de la Cerda.", sourceRef: "Casa Real Capeta de Francia" },
  { id: "G23_ALFONSO_X", ahnen: 8661816, name: "Rey Alfonso X «el Sabio»", dates: "1221 – 1284", place: "Toledo / Sevilla, Castilla", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "23.ª generación (Real)", bio: "Rey de Castilla y León (1252–1284), impulsor de la Escuela de Traductores de Toledo, las Siete Partidas y la astronomía medieval. Casado con Violante de Aragón.", sourceRef: "Casa Real de Castilla y León" },
  { id: "G23_VIOL_ARAG", ahnen: 8661817, name: "Violante de Aragón", dates: "1236 – 1301", place: "Zaragoza → Castilla", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "23.ª generación (Real)", bio: "Reina consorte de Castilla; hija del Rey Jaime I «el Conquistador» de Aragón y Violante de Hungría.", sourceRef: "Casa Real de Aragón" },
  { id: "G23_SAN_LUIS", ahnen: 8661818, name: "Rey San Luis IX de Francia", dates: "1214 – 1270", place: "Poissy / París, Francia", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "23.ª generación (Real)", bio: "Rey de Francia (1226–1270), único monarca francés canonizado; constructor de la Sainte-Chapelle de París. Casado con Margarita de Provenza.", sourceRef: "Casa Real Capeta de Francia" },
  { id: "G24_FERNANDO_III", ahnen: 17323632, name: "Rey San Fernando III", dates: "1199 – 1252", place: "Castilla y León → Sevilla", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "24.ª generación (Real)", bio: "Rey de Castilla y de León; unificó ambos reinos en 1230 y conquistó Córdoba (1236) y Sevilla (1248); padre de Alfonso X «el Sabio».", sourceRef: "Casa Real de Castilla y León" },
  { id: "G24_LUIS_VIII", ahnen: 17323636, name: "Rey Luis VIII de Francia", dates: "1187 – 1226", place: "París, Francia", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "24.ª generación (Real)", bio: "Luis VIII «el León», Rey de Francia (1223–1226); esposo de Blanca de Castilla y padre de San Luis IX.", sourceRef: "Casa Real Capeta de Francia" },
  { id: "G24_BLANCA_CAS", ahnen: 17323637, name: "Blanca de Castilla", dates: "1188 – 1252", place: "Palencia → París, Francia", placeId: "espana", quadrant: "villarruel", status: "candidate", relation: "24.ª generación (Real)", bio: "Reina consorte y regente de Francia; hija de Alfonso VIII de Castilla y Leonor Plantagenet; madre de San Luis IX.", sourceRef: "Casa Real de Castilla / Francia" },
  { id: "G25_FELIPE_II", ahnen: 34647272, name: "Rey Felipe II Augusto", dates: "1165 – 1223", place: "París, Francia", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "25.ª generación (Real)", bio: "Primer monarca en titularse «Rey de Francia» (1180–1223); vencedor de Bouvines; casado con Isabel de Henao.", sourceRef: "Casa Real Capeta de Francia" },
  { id: "G25_ISAB_HENAO", ahnen: 34647273, name: "Isabel de Henao", dates: "1170 – 1190", place: "Lille → París, Francia", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "25.ª generación (Real)", bio: "Reina de Francia; descendiente directa de Carlomagno por los Condes de Henao y Flandes, devolvió la sangre carolingia a la dinastía Capeta.", sourceRef: "Crónicas de Henao y Francia" },
  { id: "G26_BALD_V_HEN", ahnen: 69294546, name: "Balduino V de Henao", dates: "1150 – 1195", place: "Mons, Henao (Bélgica)", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "26.ª generación (Medieval)", bio: "Conde de Henao y de Flandes (Balduino VIII); padre de la Reina Isabel de Henao.", sourceRef: "Casa de Henao y Flandes" },
  { id: "G27_BALD_IV_HEN", ahnen: 138589092, name: "Balduino IV de Henao", dates: "1108 – 1171", place: "Henao (Bélgica / Francia)", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "27.ª generación (Medieval)", bio: "Conde de Henao («el Constructor»); casado con Alicia de Namur.", sourceRef: "Casa de Henao" },
  { id: "G28_BALD_III_HEN", ahnen: 277178184, name: "Balduino III de Henao", dates: "1088 – 1120", place: "Henao", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "28.ª generación (Medieval)", bio: "Conde de Henao; hijo de Balduino II e Ida de Lovaina.", sourceRef: "Casa de Henao" },
  { id: "G29_BALD_II_HEN", ahnen: 554356368, name: "Balduino II de Henao", dates: "1056 – 1098", place: "Henao → Primera Cruzada", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "29.ª generación (Medieval)", bio: "Conde de Henao; participó en la Primera Cruzada junto a Godofredo de Bouillón y desapareció en Anatolia en 1098.", sourceRef: "Casa de Henao" },
  { id: "G30_BALD_VI_FLA", ahnen: 1108712736, name: "Balduino VI de Flandes", dates: "1030 – 1070", place: "Flandes / Henao", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "30.ª generación (Medieval)", bio: "Conde de Flandes y de Henao; casado con Riquilda de Henao.", sourceRef: "Casa de Flandes" },
  { id: "G31_BALD_V_FLA", ahnen: 2217425472, name: "Balduino V de Flandes", dates: "1012 – 1067", place: "Brujas / Lille, Flandes", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "31.ª generación (Medieval)", bio: "Conde de Flandes y regente de Francia; casado con Adela de Francia (hija del Rey Roberto II).", sourceRef: "Casa de Flandes" },
  { id: "G32_BALD_IV_FLA", ahnen: 4434850944, name: "Balduino IV de Flandes", dates: "980 – 1035", place: "Flandes", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "32.ª generación (Medieval)", bio: "Conde de Flandes («el Barbudo»); fortaleció el condado de Flandes en el año 1000.", sourceRef: "Casa de Flandes" },
  { id: "G33_ARN_II_FLA", ahnen: 8869701888, name: "Arnulfo II de Flandes", dates: "960 – 988", place: "Gante, Flandes", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "33.ª generación (Medieval)", bio: "Conde de Flandes; casado con Rozala de Italia (hija del rey Berengario II de Italia).", sourceRef: "Casa de Flandes" },
  { id: "G34_BALD_III_FLA", ahnen: 17739403776, name: "Balduino III de Flandes", dates: "940 – 962", place: "Flandes", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "34.ª generación (Medieval)", bio: "Co-conde de Flandes; casado con Matilde de Sajonia.", sourceRef: "Casa de Flandes" },
  { id: "G35_ARN_I_FLA", ahnen: 35478807552, name: "Arnulfo I «el Grande»", dates: "890 – 965", place: "Flandes", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "35.ª generación (Medieval)", bio: "Conde de Flandes; hijo de Balduino II y Elfrida de Wessex (hija de Alfredo el Grande).", sourceRef: "Casa de Flandes" },
  { id: "G36_BALD_II_FLA", ahnen: 70957615104, name: "Balduino II de Flandes", dates: "865 – 918", place: "Brujas, Flandes", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "36.ª generación (Medieval)", bio: "Conde de Flandes; casado con Elfrida de Wessex (hija del Rey Alfredo el Grande de Inglaterra).", sourceRef: "Casa de Flandes / Wessex" },
  { id: "G36_ELFRIDA_WES", ahnen: 70957615105, name: "Elfrida de Wessex", dates: "877 – 929", place: "Wessex, Inglaterra → Flandes", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "36.ª generación (Medieval)", bio: "Princesa anglosajona, hija del Rey Alfredo el Grande de Wessex; esposa de Balduino II de Flandes.", sourceRef: "Casa Real de Wessex" },
  { id: "G37_BALD_I_FLA", ahnen: 141915230208, name: "Balduino I «Brazo de Hierro»", dates: "c. 830 – 879", place: "Flandes, Imperio Carolingio", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "37.ª generación (Carolingia)", bio: "Primer Conde de Flandes; raptó y desposó en 862 a la princesa Judit de Francia (nieta de Luis el Piadoso).", sourceRef: "Anales de San Bertín" },
  { id: "G37_JUDIT_FR", ahnen: 141915230209, name: "Judit de Francia", dates: "844 – 870", place: "Francia Occidental → Flandes", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "37.ª generación (Carolingia)", bio: "Princesa carolingia, hija del Emperador Carlos II «el Calvo» y bisnieta de Carlomagno; esposa de Balduino I de Flandes.", sourceRef: "Dinastía Carolingia" },
  { id: "G38_CARLOS_CALVO", ahnen: 283830460418, name: "Carlos II «el Calvo»", dates: "823 – 877", place: "Fráncfort / Francia Occidental", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "38.ª generación (Carolingia)", bio: "Rey de Francia Occidental (Tratado de Verdún, 843) y Emperador de Occidente (875–877); nieto de Carlomagno.", sourceRef: "Dinastía Carolingia" },
  { id: "G39_LUIS_PIAD", ahnen: 567660920836, name: "Luis I «el Piadoso»", dates: "778 – 840", place: "Aquisgrán, Imperio Carolingio", placeId: "francia", quadrant: "villarruel", status: "candidate", relation: "39.ª generación (Carolingia)", bio: "Emperador de Occidente (814–840); hijo y sucesor de Carlomagno e Hildegarda; padre de Carlos el Calvo.", sourceRef: "Dinastía Carolingia" },
  { id: "G40_CARLOMAGNO", ahnen: 1135321841672, name: "Carlomagno", dates: "742 – 814", place: "Aquisgrán, Imperio Carolingio", placeId: "francia", quadrant: "root", status: "candidate", relation: "40.ª generación · Emperador", bio: "Rey de los Francos (768) y Emperador de Occidente (coronado en Roma en la Navidad del año 800). Conectado al archivo vía Isabel de Becerra (esposa de Juan de Garay) → Carvajal → Casa de la Cerda → San Luis IX de Francia → Isabel de Henao → Condes de Flandes → Judit de Francia → Carlos el Calvo → Luis el Piadoso. (Sujeto a validación del puente 1894 de José Deolindo Villarruel y las crónicas medievales de Plasencia).", sourceRef: "Dinastía Carolingia · 40 generaciones hasta Santiago" },
  { id: "G40_HILDEGARDA", ahnen: 1135321841673, name: "Hildegarda de Anglachgau", dates: "758 – 783", place: "Suabia / Aquisgrán", placeId: "francia", quadrant: "root", status: "candidate", relation: "40.ª generación · Emperatriz", bio: "Reina de los Francos, esposa de Carlomagno y madre del Emperador Luis I «el Piadoso».", sourceRef: "Dinastía Carolingia" },
];

const artifacts = [
  {
    id: "DOC01",
    type: "Esquema familiar",
    date: "Dic 2026",
    title: "Diagrama manuscrito — Rama materna",
    image: "media/rama-materna-palladino-rossi.jpg",
    summary: "Mapa dibujado a mano por la familia que destrabó la relación exacta entre Juan Palladino × Inés Orso, Antonio Palladino × María Raimondo y Jacinto Rossi × María Magdalena Cadó.",
    facts: ["Juan Palladino × Inés Orso", "Antonio Palladino × María Raimondo", "Jacinto Rossi × María Magdalena Cadó", "Resuelve origen de Orso"],
    transcription: "Rama de Jaqui (Jaqueline Palladino) × José: padres Osvaldo Palladino y Judit Rossi. Padres de Osvaldo: Juan Palladino e Inés Orso. Padres de Juan: Antonio Palladino y María Raimondo. Padres de Judit: Jacinto Rossi y María Magdalena Cadó.",
    citation: "Archivo personal · archive/rama-materna-palladino-rossi.jpg (Fuente S003)",
    linkedIds: ["I003", "I006", "I007", "I012", "I018", "I017", "I013", "I014", "I015"],
  },
  {
    id: "DOC02",
    type: "Confirmación parroquial",
    date: "10 jul 1914",
    title: "Capilla de Inriville (Yurriville) — Familia Paladino",
    image: "",
    summary: "Registro original no indexado hallado por Full-Text Search en el libro de Confirmaciones de Cruz Alta (folios 176–177), donde se confirman juntos tres hijos de Antonio Paladino y María Antonia Raimondo.",
    facts: ["10 de julio de 1914", "Juan Paladino (11 años · c. 1903)", "María (12) y Luís (9)", "Padrinos: Domingo Raimondi y María de Biasi"],
    transcription: "Capilla de Yurriville (Inriville), 10 de julio de 1914: Juan Paladino (11 años), María Paladino (12 años) y Luís Paladino (9 años), hijos legítimos de Antonio Paladino y María Antonia Reimandi/Remondi/Remondo. Padrinos: Domingo Raimondi, María de Biasi y Luís Remonde (24 años).",
    citation: "FamilySearch · Parroquia Ntra. Sra. del Rosario, Cruz Alta, Confirmaciones 1903–1922, Im. 98 (ARK S3HY-65J9-Z4L)",
    url: "https://www.familysearch.org/ark:/61903/3:1:S3HY-65J9-Z4L",
    linkedIds: ["I012", "I017", "I013", "I019", "I020"],
  },
  {
    id: "DOC03",
    type: "Registro civil italiano",
    date: "11 jul 1882",
    title: "Acta original — Mariantonia Raimondo (Campobasso, Molise)",
    image: "media/acta-mariantonia-raimondo-1882-campobasso.png",
    summary: "Acta civil original manuscrita (Nati 1882, Acta #363, pág. 128) del Archivio di Stato di Campobasso: revela la edad exacta de Domenico Raimondo (28 años · n. c. 1853–1854), su domicilio en Via Calvario y su firma autógrafa.",
    facts: ["11 de julio de 1882 (Acta #363)", "Via Calvario, Campobasso, Molise", "Domenico Raimondo: 28 años (n. c. 1854), contadino", "Firmó de puño y letra «Raimondo Domenico»", "Esposa: Maria Di Biase, contadina"],
    transcription: "Stato Civile di Campobasso, Nati 1882, Acta #363 (pág. 128): «è comparso Raimondo Domenico, di anni ventotto, contadino, domiciliato in Campobasso... nella casa posta in Via Calvario... dalla sua moglie Di Biase Maria, contadina, è nato un bambino di sesso femminile a cui dà il nome di Mariantonia». Al pie consta la firma autógrafa «Raimondo Domenico».",
    citation: "Portale Antenati · Archivio di Stato di Campobasso, Nati 1882, Acta #363 (ARK an_ud15655552 / FS KDG2-1T3)",
    url: "https://antenati.cultura.gov.it/ark:/12657/an_ud15655552?lang=it",
    linkedIds: ["I013", "I019", "I020"],
  },
  {
    id: "DOC04",
    type: "Confirmación parroquial",
    date: "10 jul 1914",
    title: "Capilla del Saladillo — Inés Orso (y origen Carrara)",
    image: "",
    summary: "Confirmación realizada el mismo día que los Paladino en la capilla vecina del Saladillo (folio 204, #68), registrando a Inés, hija de Juan B. Orso y Teresa Dessotti.",
    facts: ["10 de julio de 1914", "Capilla del Saladillo, Cruz Alta", "Juan B. Orso × Teresa Dessotti", "Abuelos de Carrara · Barco Singapore (1885)"],
    transcription: "Capilla del Saladillo, 10 de julio de 1914, entrada #68: Inés, hija de Juan B. Orso (n. 1887 Santa Teresa) y Teresa Dessotti (n. 1890 San José de la Esquina, casados en Cruz Alta en 1912). Nietos de Giorgio Orso y Annunziata Maula (Carrara, Toscana, arribados el 7 ene 1885 en el barco Singapore).",
    citation: "FamilySearch · Cruz Alta, Confirmaciones 1903–1922, folio 204 (ARK S3HY-65J9-ZQL)",
    url: "https://www.familysearch.org/ark:/61903/3:1:S3HY-65J9-ZQL",
    linkedIds: ["I018", "G4_JUAN_ORSO", "G4_TERESA_DES", "G5_GIORGIO_ORSO", "G5_ANNUNZIATA"],
  },
  {
    id: "DOC05",
    type: "Matrimonio colonial",
    date: "5 nov 1718",
    title: "Catedral de Santa Fe — Joseph González de Villarroel × Ana Ludueña",
    image: "",
    summary: "Manuscrito original colonial leído directamente de la imagen 134 (DGS 004482420). Une el linaje Villarroel con la familia de Antonio Ludueña en el nacimiento del Pago de los Arroyos (Rosario).",
    facts: ["5 de noviembre de 1718", "Catedral Todos los Santos, Santa Fe", "Testigos: Jerónimo Barreto y Bernardina de Almirón", "Defunción 1769 en Rosario"],
    transcription: "«En sinco dias del mes de Nouiembre de 1718 case y uele... a Joseph Gonzalez de Villa Roel con Ana de Ludueña... testigos Jeronimo Barreto, Bernardina de Almiron su muger». Firma: Mro. Gonzalez Bautista.",
    citation: "FamilySearch · Santa Fe, Registros Parroquiales 1634–2003, Im. 134 (ARK S3HT-65P9-Y7Q)",
    url: "https://www.familysearch.org/ark:/61903/3:1:S3HT-65P9-Y7Q?view=index&personArk=%2Fark%3A%2F61903%2F1%3A1%3AXF51-NYR&action=view",
    linkedIds: ["G9_JOSEPH_VIL", "G9_ANA_LUD", "G10_ANT_LUD", "G8_IGNACIO"],
  },
  {
    id: "DOC06",
    type: "Esquema familiar",
    date: "Dic 2026",
    title: "Diagrama manuscrito — Rama Cadó (Jeremy Cadeau → Ludovico × Lucía Piuzzi)",
    image: "media/rama-materna-cado-rossi.jpg",
    summary: "Segundo esquema familiar manuscrito que reveló la generación exacta entre Jeremy Cadeau (Francia) y María Magdalena Cadó: sus padres Ludovico Cadó (Italia, censado en Sunchales en 1895) y Lucía Piuzzi.",
    facts: ["Jeremy Cadeau (francés · n. c. 1843)", "Ludovico Cadó (Italia · n. 1879, Sunchales 1895)", "Lucía Piuzzi (esposa de Ludovico)", "Padres de María Magdalena Cadó"],
    transcription: "Francés: Jeremy Cadeau → Italia: Ludovico Cadó × Lucía Piuzzi → María Magdalena Cadó × Jacinto Rossi → Judit Rossi.",
    citation: "Archivo personal · archive/rama-materna-cado-rossi.jpg + Censo 1895 Sunchales (MW4C-3FT / MW4C-3F5)",
    linkedIds: ["G5_JEREMY_CADEAU", "G4_LUDOVICO_CADO", "G4_LUCIA_PIUZZI", "I015", "I014", "I007"],
  },
  {
    id: "DOC07",
    type: "Registro civil italiano",
    date: "4 mar 1879",
    title: "Acta original — Lodovico Cadò en Orsaria, Premariacco (Udine)",
    image: "media/acta-lodovico-cado-1879-premariacco.png",
    summary: "Acta manuscrita original (Premariacco, Nati 1879, Acta #19, pág. 15) del Archivio di Stato di Udine. Hallazgo clave: fue encabezada como «Candotti Lodovico» y corregida al margen a «Cadó Lodovico»; fija la edad de Geremia Cadó (35 años · n. c. 1843–1844) y su domicilio en Orsaria.",
    facts: ["4 de marzo de 1879 · 6:00 AM (Acta #19)", "Orsaria (Premariacco), Udine, Friuli", "Corrección marginal: Candotti → Cadó", "Geremia Cadó: 35 años (n. c. 1843–44), villico", "Madre: Anna Passon-Manzan, villica"],
    transcription: "Comune di Premariacco, Nati 1879, Acta #19 (pág. 15, registrada el 8 mar 1879): «è comparso Cadó Geremia, di anni Trentacinque, villico, domiciliato in Orsaria... alle ore sei antimeridiane del dì quattro del corrente mese... da Passon-Manzan Anna, villica... è nato un bambino di sesso maschile a cui dà il nome di Lodovico». Encabezado corregido de «Candotti» a «Cadó». Geremia no firma por declararse analfabeto.",
    citation: "Portale Antenati · Archivio di Stato di Udine, Premariacco, Nati 1879, Acta #19 (ARK an_ud15881133)",
    url: "https://antenati.cultura.gov.it/ark:/12657/an_ud15881133?lang=it",
    linkedIds: ["G4_LUDOVICO_CADO", "G5_JEREMY_CADEAU", "G5_ANNA_PASSON", "I015"],
  },
  {
    id: "DOC08",
    type: "Bautismo parroquial",
    date: "6 dic 1903",
    title: "Cañada de Gómez — Pía Rossi (hija de Juan Rossi × Argia Garutti)",
    image: "",
    summary: "Acta parroquial original de San Pedro Apóstol (Cañada de Gómez, Bautismos 1902–1904, pág. 450, Im. 232) que confirma el relato familiar al llegar a Argentina y fija los años exactos de nacimiento de Juan Rossi (~1873) y Argia Garutti (~1881).",
    facts: ["Nacida 3 dic 1903 · Bautizada 6 dic 1903", "Juan Rossi: italiano, 30 años (n. c. 1873)", "Argia Garutti: italiana, 22 años (n. c. 1881)", "Padrinos: César/Cosme Garutti (50) y Rosa Rossi (43 · n. c. 1860)"],
    transcription: "Parroquia San Pedro Apóstol, Cañada de Gómez, 6 de diciembre de 1903 (pág. 450): bautismo de Pía Rossi, nacida el 3 de diciembre de 1903, hija legítima de Don Juan Rossi, italiano de 30 años, y Doña Argia Garutti, italiana de 22 años. Padrinos: Don César/Cosme Garutti (50 años, italiano) y Doña Rosa Rossi (43 años, italiana).",
    citation: "FamilySearch · San Pedro Apóstol, Cañada de Gómez, Bautismos 1902–1904, pág. 450, Im. 232 (ARK 9396-FNLV-2 / XNH2-84G)",
    url: "https://www.familysearch.org/ark:/61903/1:1:XNH2-84G?lang=es",
    linkedIds: ["G4_JUAN_ROSSI", "I014", "I007"],
  },
  {
    id: "DOC09",
    type: "Fotografía / Lápida",
    date: "7 jul 1984",
    title: "Lápida y retrato de José D. Villarruel (Nicho 90)",
    image: "media/lapida-jose-deolindo-villarruel-1984.jpg",
    summary: "Fotografía directa de la lápida (con retrato en porcelana) de José Deolindo Villarruel: fija su fecha exacta de fallecimiento (7 de julio de 1984, a los 91 años), dato clave para solicitar el acta de defunción 1984 en CiDi y validar todo el tronco Villarroel–Baigorri–Garay.",
    facts: ["JOSE D. VILLARRUEL · Q.E.P.D.", "Fallecido: 7 de julio de 1984", "Edad declarada: 91 años (n. c. 1893 ±1 año)", "Nicho 90 · Retrato fotográfico original"],
    transcription: "JOSE D. VILLARRUEL · Q.E.P.D. · † 7.7.1984 · A LOS 91 AÑOS (Nicho 90).",
    citation: "Archivo fotográfico familiar (dic 2026) · media/lapida-jose-deolindo-villarruel-1984.jpg",
    linkedIds: ["I010", "I004", "I002", "G4_CIPRIANO"],
  },
  {
    id: "DOC10",
    type: "Fotografía / Lápida",
    date: "20 ene 1974",
    title: "Lápida y retrato de José Isidro Pogliano (1896–1974)",
    image: "media/lapida-jose-isidro-pogliano-1974.jpg",
    summary: "Prueba definitiva del puente Pogliano–Cena: su fecha de nacimiento (15 de mayo de 1896) coincide exactamente con el bautismo 3 meses después en Totoras, Santa Fe (23 ago 1896, FS G5T8-1KQ), sellando al 100% toda la línea piamontesa hasta Chivasso (1786).",
    facts: ["JOSE I. POGLIANO · Q.E.P.D.", "Nacido: 15 de mayo de 1896", "Fallecido: 20 de enero de 1974", "Coincide 100% con bautismo en Totoras (23 ago 1896)"],
    transcription: "JOSE I. POGLIANO · Q.E.P.D. · * 15 · 5 · 1896 · † 20 · 1 · 1974 · SUS HIJOS A SU QUERIDA MEMORIA.",
    citation: "Archivo fotográfico familiar (dic 2026) · media/lapida-jose-isidro-pogliano-1974.jpg",
    linkedIds: ["I008", "I005", "G4_ANGEL", "G4_ANA", "G6_MATTIA_CENA"],
  },
  {
    id: "DOC11",
    type: "Fotografía / Lápida",
    date: "4 jun 1952",
    title: "Lápida y retrato de María Daniele de Pogliano (1900–1952)",
    image: "media/lapida-maria-daniele-pogliano-1952.jpg",
    summary: "Revela el nombre completo y las fechas exactas de la bisabuela materna paterna: María Daniele (28 oct 1900 – 4 jun 1952), esposa de José Isidro Pogliano.",
    facts: ["MARIA D. DE POGLIANO · Q.E.P.D.", "Nacida: 28 de octubre de 1900", "Fallecida: 4 de junio de 1952 (51 años)", "Retrato fotográfico original"],
    transcription: "MARIA D. DE POGLIANO · Q.E.P.D. · * 28 · 10 · 1900 · † 4 · 6 · 1952 · SUS HIJOS A SU QUERIDA MEMORIA.",
    citation: "Archivo fotográfico familiar (dic 2026) · media/lapida-maria-daniele-pogliano-1952.jpg",
    linkedIds: ["I009", "I008", "I005"],
  },
  {
    id: "DOC12",
    type: "Fotografía / Lápida",
    date: "13 dic 1992",
    title: "Lápida y retrato de Juana Geremia de Villarruel (Nicho 91)",
    image: "media/lapida-juana-geremia-villarruel-1992.jpg",
    summary: "Nicho 91 (contiguo al Nicho 90 de José D. Villarruel): fallecida el 13 de diciembre de 1992 a los 88 años, lo que coincide exactamente (88 años y 5 meses) con el bautismo de Juana Geremía el 24 jun 1904 en Monte Maíz / Bell Ville (FS VKMH-HGS).",
    facts: ["JUANA G. de VILLARRUEL · Q.E.P.D.", "Fallecida: 13 de diciembre de 1992", "Edad: 88 años (calza exacto con 24 jun 1904)", "Nicho 91 · Contiguo a José D. Villarruel"],
    transcription: "JUANA G. de VILLARRUEL · Q.E.P.D. · † 13.12.1992 · A LOS 88 AÑOS (Nicho 91).",
    citation: "Archivo fotográfico familiar (dic 2026) · media/lapida-juana-geremia-villarruel-1992.jpg",
    linkedIds: ["I011", "I010", "I004", "G4_RAFAEL", "G4_ANGELA"],
  },
  {
    id: "DOC13",
    type: "Registro Civil (CiDi Córdoba)",
    date: "8 jul 1984",
    title: "Acta oficial de defunción — José Deolindo Villarruel (Inriville, 1984)",
    image: "media/acta-defuncion-jose-deolindo-villarruel-1984.png",
    summary: "LA LLAVE MAESTRA DEL ARCHIVO: copia fiel digital certificada por el Registro Civil de Inriville (Tomo 1, Acta 29, Folio 29, Año 1984). Confirma al 100% que José Deolindo Villarruel nació en San Lorenzo (Santa Fe) en 1894, hijo de Cipriano Villarruel e Irinea Ferreyra, sellando definitivamente toda la ascendencia colonial hasta 1456 (Juan de Garay, Tristán de Tejeda, Blas de Rosales y Martín Suárez de Toledo).",
    facts: ["Tomo 1 · Acta 29 · Folio 29 · Año 1984 (Inriville)", "Hijo de Cipriano Villarruel (fdo.) e Irinea Ferreyra (fda.)", "Nacido en San Lorenzo (Santa Fe) el 15 oct 1894", "Casado con Juana Geremia · Doc. 2.824.357 · Hipólito Irigoyen 762", "Fallecido el 7 de julio de 1984 en Inriville"],
    transcription: "Registro Civil de Inriville, Dpto. Marcos Juárez, Córdoba, 8 de julio de 1984 (Tomo 1, Acta 29): Defunción de José Deolindo VILLARRUEL, argentino, masculino, casado c/ Juana GEREMIA, jubilado, Doc. Ident. 2.824.357, domicilio Hipólito Irigoyen 762 - Inriville, hijo de Cipriano VILLARRUEL (fdo.) y de Irinea FERREYRA (fda.), nacido en San Lorenzo (S. Fe) el 15 de octubre de 1894. Fallecido el 07 de julio de 1984 en Inriville.",
    citation: "Registro del Estado Civil y Capacidad de las Personas de Córdoba · Oficina N.º 766 Inriville · Tomo 1, Acta 29, Folio 29, Año 1984 (Solicitud CiDi 3733119)",
    linkedIds: ["I010", "I011", "G4_CIPRIANO", "G4_IRENEA", "G14_JUAN_GARAY", "G13_TRISTAN_TEJ", "G14_BLAS_ROS"],
  },
  {
    id: "DOC14",
    type: "Retrato histórico",
    date: "c. 1890–1910",
    title: "Retrato de Agostino Massimo Daniele (1858–1942 · Torrazza Piemonte → Camilo Aldao)",
    image: "media/retrato-agostino-massimo-daniele-1858-1942.jpg",
    summary: "Fotografía histórica original del tatarabuelo piamontés Agostino Massimo Daniele (n. 28 nov 1858 Torrazza Piemonte / Verolengo, Torino – f. 24 jun 1942 Camilo Aldao), esposo de Domenica (Teresa) Meinardi y padre de María Daniele (1900–1952).",
    facts: ["Agostino Massimo Daniele (1858–1942)", "Nacido en Torrazza Piemonte (a 8 km de Chivasso)", "Esposo de Domenica (Teresa) Meinardi (m. 1888 Verolengo)", "Fallecido en Camilo Aldao, Marcos Juárez, Córdoba"],
    transcription: "Retrato ovalado de estudio de Agostino Massimo Daniele (abuelo materno de Olga Pogliano), conservado en Recuerdos de FamilySearch (27PT-993).",
    citation: "FamilySearch Memories · Persona 27PT-993 (Agostino Massimo Daniele) · media/retrato-agostino-massimo-daniele-1858-1942.jpg",
    url: "https://www.familysearch.org/es/tree/person/details/27PT-993",
    linkedIds: ["G4_DANIELE_SR", "G4_TERESA_MEIN", "I009", "I005"],
  },
];

const places = [
  { id: "inriville", short: "Inriville", name: "Inriville", region: "Depto. Marcos Juárez, Córdoba", span: "1914 – 2026", x: 300, y: 482, dx: 0, dy: 26, note: "Corazón moderno de las cuatro ramas familiares. Confirmación de los Paladino en 1914 y nacimiento de José Luis y Jaqueline en 1963." },
  { id: "cruzalta", short: "Cruz Alta", name: "Cruz Alta / Saladillo", region: "Marcos Juárez, Cba. · S. José de la Esquina, SF", span: "1890 – 1925", x: 365, y: 472, dx: 26, dy: 22, note: "Parroquia cabecera donde se casaron Teresa Pogliano (1912) y Juan B. Orso × Teresa Dessotti (1912), y donde se confirmó Inés Orso (1914)." },
  { id: "bellville", short: "Monte Maíz", name: "Monte Maíz / Bell Ville / Casilda", region: "Corredor Unión (Cba.) – Caseros (SF)", span: "1888 – 1907", x: 245, y: 454, dx: -26, dy: 22, note: "Corredor de la familia Geremía–Mariano: Juana bautizada en Monte Maíz/Bell Ville (1904), Filomena en San José de la Esquina (1906) y Rafael Félix en Casilda (1907)." },
  { id: "rosario", short: "Rosario", name: "Rosario / Serodino / San Lorenzo", region: "Sur de Santa Fe (Pago de los Arroyos)", span: "1718 – 1898", x: 382, y: 418, dx: 26, dy: 4, note: "Asentamiento histórico de los Villarroel, Ludueña, Baigorri y Medina desde 1718; bautismo de José Deolindo Villarroel en Serodino (1894)." },
  { id: "cordoba", short: "Córdoba", name: "Córdoba Colonial", region: "Ciudad de Córdoba y Río Segundo", span: "1573 – 1700", x: 256, y: 392, dx: -16, dy: -20, note: "Co-fundación en 1573 (Blas de Rosales), Cabildo (Pedro de Ludueña), matrimonios en la Catedral en 1576, 1590 y 1650." },
  { id: "espana", short: "España", name: "Ocaña, Valladolid y Granada", region: "Castilla y Andalucía, España", span: "1500 – 1559", x: 552, y: 174, dx: -12, dy: -20, note: "Raíz ibérica más antigua documentada: Lorenzo de Ludueña (Ocaña ~1500), Miguel de Arroyo (Valladolid ~1504), Blas de Rosales (Granada 1514) y licencia de Indias de 1559." },
  { id: "francia", short: "Francia", name: "Francia (rama Cadó)", region: "Francia (tradición familiar)", span: "s. XIX", x: 586, y: 132, dx: -24, dy: -16, note: "Origen tradicional de Jeremías Cadó (nacido en un convento en Francia), padre de los 4 hermanos Cadó de Camilo Aldao / Saladillo / Inriville (María Magdalena, Aquilino Geremía, César y Anita)." },
  { id: "madeira", short: "Madeira", name: "Funchal / Arco da Calheta", region: "Isla de Madeira, Portugal", span: "1540 – 1568", x: 486, y: 224, dx: 0, dy: 26, note: "Origen portugués de Manuel Rodrigues (~1540) y su hijo Manuel Rodríguez Ravanal (1568), emigrado a Córdoba antes de 1590." },
  { id: "chivasso", short: "Chivasso", name: "Chivasso, Torino", region: "Piamonte, Italia", span: "1750 – 1889", x: 622, y: 122, dx: 0, dy: -20, note: "Cuna de los Cena, Pogliano y Foresto (Diócesis de Ivrea). Matrimonio de Angelo Pogliano × Anna Maria Cena el 28 abr 1889 antes de viajar a Argentina." },
  { id: "carrara", short: "Carrara", name: "Carrara, Massa-Carrara", region: "Toscana, Italia", span: "1843 – 1885", x: 656, y: 162, dx: 34, dy: -6, note: "Origen de Giorgio Orso (1843) y Annunziata Maula (1854), emigrados desde Génova a Buenos Aires en el vapor Singapore (7 ene 1885)." },
  { id: "treviso", short: "Treviso", name: "Mareno di Piave, Treviso", region: "Véneto (Rep. de Venecia), Italia", span: "1635 – 1874", x: 676, y: 126, dx: 0, dy: -20, note: "Cuna de los Scudeller, Dal Bianco, Valeri y De Zotti (parroquia SS. Pietro e Paolo Apostoli). Siete generaciones documentadas desde ~1635 hasta el matrimonio de Pietro Dezzotti × Andreanna Scudeller (1874)." },
  { id: "friuli", short: "Friuli (Udine)", name: "Premariacco y Buttrio, Udine", region: "Friuli-Venezia Giulia, Italia", span: "1879 – 1884", x: 712, y: 112, dx: 24, dy: -16, note: "Origen oficial documentado de los Cadò: nacimiento de Lodovico Cadò (4 mar 1879, Premariacco) y sus hermanos Luigi Settimino (1882) y Maria (1884) en Buttrio, hijos de Geremia Cadò y Anna Passon Manzan." },
  { id: "campobasso", short: "Campobasso", name: "Campobasso", region: "Molise, Italia", span: "1850 – 1890", x: 702, y: 196, dx: 0, dy: 26, note: "Origen confirmado de Domenico Raimondo × Maria Di Biase y nacimiento de Mariantonia Raimondo (11 jul 1882) y Luigi (1889)." },
];

const timelineStories = [
  { year: "742 – 1284", title: "De Carlomagno a San Luis IX de Francia y Alfonso X «el Sabio»", kind: "story", text: "Por la línea medieval documentada de Isabel de Becerra (esposa de Juan de Garay) → Casa de Carvajal → Casa de la Cerda, el abanico asciende hasta el Rey Alfonso X «el Sabio» (1221–1284), San Fernando III (1199–1252) y el Rey San Luis IX de Francia (1214–1270), y de allí a través de Isabel de Henao y los Condes de Flandes hasta el Emperador Carlomagno (742–814) en la 40.ª generación.", ids: ["G40_CARLOMAGNO", "G38_CARLOS_CALVO", "G25_ISAB_HENAO", "G23_SAN_LUIS", "G23_ALFONSO_X", "G19_DIEGO_CARV"] },
  { year: "1456 – 1583", title: "País Vasco, Extremadura y los fundadores (Garay, Tejeda, Suárez de Toledo)", kind: "story", text: "Por la rama Baigorri–Tejeda, el archivo asciende hasta el País Vasco de 1456 (Juana Hernández de Zárate y Lope Ortiz de Mendieta, abuelos de Juan de Garay) y Extremadura (Mencía Calderón «La Adelantada», 1514). En América confluyen Juan de Garay (fundador de Santa Fe 1573 y Buenos Aires 1580), Tristán de Tejeda (co-fundador de Córdoba 1573) y Martín Suárez de Toledo (padre de Hernandarias).", ids: ["G17_JUANA_HDEZ", "G17_LOPE_SR", "G15_MENCIA_CAL", "G14_JUAN_GARAY", "G14_MARTIN_SUA", "G13_TRISTAN_TEJ"] },
  { year: "1500 – 1559", title: "De Toledo, Valladolid y Madeira hacia América", kind: "story", text: "Lorenzo de Ludueña en Ocaña y Miguel de Arroyo en Valladolid aparecen en la licencia de pasajeros a Indias de 1559. En 1573 el capitán Blas de Rosales co-funda la ciudad de Córdoba, y en 1590 Manuel Rodríguez Ravanal (nacido en Madeira) se casa en Córdoba con Juana de Arroyo.", ids: ["G15_LORENZO_LUD", "G14_PEDRO_LUD", "G14_BLAS_ROS", "G12_MANUEL_RAV"] },
  { year: "1665 – 1874", title: "Seis generaciones en la República de Venecia (Treviso)", kind: "story", text: "En Mareno di Piave (Treviso, Véneto) los libros parroquiales documentan a los Scudeller, Dal Bianco, Valeri y De Zotti desde ~1665 (Antonio Scudeller y Franciscus Dal Bianco) hasta el matrimonio de Pietro Dezzotti × Andreanna Margarita Scudeller el 11 de febrero de 1874, antes de emigrar a San José de la Esquina (Santa Fe).", ids: ["G11_ANT_SCUD", "G10_CARLO_SCUD", "G6_BERN_SCUD", "G5_ADRIANNA", "G5_PIETRO_DEZ"] },
  { year: "1718", title: "El Arroyo Ludueña y el Pago de los Arroyos", kind: "story", text: "El 5 de noviembre de 1718 se casan en la Catedral de Santa Fe Joseph González de Villarroel y Ana Francisca Ludueña. Sus familias se asientan juntas en el futuro Rosario, donde durante cinco generaciones permanecen los Villarroel, Moreyra, Ayrala, Medina y Baigorri.", ids: ["G9_JOSEPH_VIL", "G9_ANA_LUD", "G10_ANT_LUD", "G7_FRANCISCO", "G6_CIPRIANO_1799"] },
  { year: "1786 – 1889", title: "Un siglo en Chivasso, Piamonte", kind: "story", text: "En Chivasso (Torino) nacen Mattia Cena (1786), su hijo Antonio Cena (1839) y su nieta Anna Maria Cena (1867). El 28 de abril de 1889 Anna Maria se casa allí con Angelo Pogliano antes de cruzar el Atlántico hacia Santa Fe y Cruz Alta.", ids: ["G6_MATTIA_CENA", "G5_ANT_CENA", "G4_ANA", "G4_ANGEL"] },
  { year: "1882 – 1885", title: "Campobasso y el vapor Singapore desde Carrara", kind: "story", text: "En 1882 nace Mariantonia Raimondo en Campobasso (Molise), hija de Domenico Raimondo y Maria Di Biase. Tres años después, el 7 de enero de 1885, Giorgio Orso y Annunziata Maula (de Carrara, Toscana) desembarcan en Buenos Aires a bordo del Singapore.", ids: ["I013", "I019", "I020", "G5_GIORGIO_ORSO", "G5_ANNUNZIATA"] },
  { year: "1894 – 1904", title: "El corredor Serodino – Monte Maíz – Cruz Alta", kind: "event", text: "En 1894 nacen en la misma parroquia de Serodino José Deolindo Villarroel (marzo) y Teresa Poliano Cena (agosto). En 1904 nace Juana Geremía en Monte Maíz (a 25 km de Inriville).", ids: ["I010", "I011", "G4_RAFAEL"] },
  { year: "10 jul 1914", title: "Un mismo día en las capillas de Inriville y Saladillo", kind: "story", text: "El 10 de julio de 1914 el obispo visita las capillas rurales de Cruz Alta: en Inriville (Yurriville) se confirman Juan Paladino (11 años) y sus hermanos junto a sus abuelos Raimondo–Di Biase; ese mismo día, en el vecino Saladillo, se confirma Inés Orso (futura esposa de Juan).", ids: ["I012", "I017", "I013", "I018", "G4_JUAN_ORSO"] },
  { year: "1933 – 1963", title: "Las cuatro ramas convergen en Inriville", kind: "event", text: "Nacen los cuatro abuelos —Osvaldo Palladino (~1933), Yudith Rossi (~1935), Deolindo Eldo Villarruel (~1938) y Olga Pogliano (~1941)— y en 1963 nacen en Inriville José Luis Villarruel y Jaqueline María Alejandra Palladino.", ids: ["I004", "I005", "I006", "I007", "I002", "I003", "I001"] },
];

const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=4.0" />
  <title>Explorar (41 Generaciones · 742–2026) — Archivo Villarruel Palladino</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #faf8f3;
      --surface: #ffffff;
      --surface-soft: #f2ede3;
      --ink: #1c1b18;
      --muted: #6e695e;
      --border: #e3dcd0;
      --accent: #2d5a43;
      --font-serif: "Newsreader", Georgia, serif;
      --font-sans: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
    }
    * { box-sizing: border-box; }
    html, body { margin: 0; height: 100%; width: 100%; max-width: 100vw; overflow-x: hidden; background: var(--bg); color: var(--ink); font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }
    a { color: var(--accent); text-decoration: none; }

    /* Top Chrome */
    .exp-topbar {
      position: fixed; top: max(10px, env(safe-area-inset-top)); left: 12px; right: 12px; z-index: 30;
      display: flex; justify-content: space-between; align-items: center; gap: 8px; pointer-events: none;
    }
    .exp-topbar > * { pointer-events: auto; }
    .pill-btn {
      background: rgba(255,255,255,0.94); backdrop-filter: blur(10px);
      border: 1px solid var(--border); color: var(--ink);
      padding: 0.45rem 0.85rem; border-radius: 999px; font: inherit; font-size: 0.84rem; font-weight: 500;
      display: inline-flex; align-items: center; gap: 0.4rem; cursor: pointer;
      box-shadow: 0 4px 14px rgba(28,27,24,0.07);
    }
    .pill-btn:hover { background: #fff; }
    .kbd { font-size: 0.72rem; color: var(--muted); background: var(--surface-soft); padding: 1px 6px; border-radius: 5px; }

    /* Bottom Dock */
    .exp-dock {
      position: fixed; left: 50%; transform: translateX(-50%);
      bottom: max(14px, env(safe-area-inset-bottom)); z-index: 35;
      background: rgba(255,255,255,0.95); backdrop-filter: blur(12px);
      border: 1px solid var(--border); border-radius: 999px;
      padding: 4px; display: flex; gap: 2px;
      box-shadow: 0 10px 30px rgba(28,27,24,0.12);
      max-width: calc(100vw - 20px); overflow-x: auto; scrollbar-width: none;
    }
    .exp-dock::-webkit-scrollbar { display: none; }
    .dock-tab {
      border: 0; background: transparent; color: var(--muted);
      padding: 0.48rem 0.85rem; border-radius: 999px; font: inherit; font-size: 0.82rem; font-weight: 500;
      cursor: pointer; white-space: nowrap; transition: background 0.15s, color 0.15s;
    }
    .dock-tab.is-active { background: var(--ink); color: #fff; }

    /* Views */
    .view-panel { display: none; min-height: 100dvh; }
    .view-panel.is-active { display: block; }

    /* 1. FAN CHART VIEW */
    #view-fan { position: relative; width: 100vw; max-width: 100%; height: 100dvh; overflow: hidden; }
    .fan-viewport {
      position: relative; width: 100%; height: 100%; overflow: hidden; touch-action: none; user-select: none; cursor: grab;
      background: radial-gradient(circle at 50% 82%, rgba(201,169,110,0.08), transparent 60%);
    }
    .fan-viewport:active { cursor: grabbing; }
    .fan-svg { position: absolute; top: 0; left: 0; display: block; width: 1800px; height: 1040px; transform-origin: 0 0; will-change: transform; }
    .fan-wedge { stroke: #faf8f3; stroke-width: 1.2; cursor: pointer; transition: opacity 0.15s, filter 0.15s; }
    .fan-wedge:hover { filter: brightness(0.93); }
    .fan-wedge.is-candidate { stroke-dasharray: 3 2; }
    .fan-label { font-family: var(--font-sans); fill: #1c1b18; pointer-events: none; font-weight: 500; }
    .fan-controls {
      position: fixed; right: 12px; bottom: max(70px, calc(env(safe-area-inset-bottom) + 58px)); z-index: 30;
      display: flex; gap: 6px; align-items: center;
    }
    .fan-tooltip {
      position: fixed; z-index: 45; pointer-events: none;
      background: #1c1b18; color: #fff; font-size: 0.78rem; padding: 5px 10px; border-radius: 8px;
      box-shadow: 0 6px 18px rgba(0,0,0,0.2); white-space: nowrap;
    }
    .fan-tooltip[hidden] { display: none; }

    /* 2. ARTIFACTS VIEW */
    .content-wrap { max-width: 980px; margin: 0 auto; padding: 76px 18px 100px; }
    .view-head { margin-bottom: 1.6rem; }
    .view-head h1 { font-family: var(--font-serif); font-weight: 500; font-size: clamp(1.8rem, 4vw, 2.4rem); margin: 0 0 0.25rem; }
    .view-head p { color: var(--muted); margin: 0; font-size: 0.94rem; }
    .doc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
    .doc-card {
      background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;
      cursor: pointer; transition: transform 0.15s, box-shadow 0.15s; display: flex; flex-direction: column;
    }
    .doc-card:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(28,27,24,0.08); }
    .doc-thumb { height: 150px; background: #efe9dc; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .doc-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .doc-thumb-folio {
      padding: 1rem; font-family: var(--font-serif); font-style: italic; color: #5b5447; font-size: 0.9rem; text-align: center;
      background: repeating-linear-gradient(0deg, #f4efe4, #f4efe4 22px, #e8e0cf 23px); width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
    }
    .doc-body { padding: 1rem 1.1rem; display: flex; flex-direction: column; gap: 0.35rem; flex: 1; }
    .doc-meta { font-size: 0.76rem; color: var(--accent); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .doc-body h3 { font-family: var(--font-serif); font-size: 1.15rem; font-weight: 600; margin: 0; }
    .doc-body p { font-size: 0.86rem; color: var(--muted); margin: 0; line-height: 1.5; }

    /* Dark-Room Document Modal */
    .dark-modal {
      position: fixed; inset: 0; z-index: 60; background: #141311; color: #f3efe7;
      display: grid; grid-template-columns: 1.2fr 0.8fr; overflow: hidden;
    }
    .dark-modal[hidden] { display: none; }
    .dm-left { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; background: #0e0d0c; position: relative; overflow: auto; }
    .dm-left img { max-width: 100%; max-height: 76vh; border-radius: 8px; }
    .dm-manuscript-box { max-width: 520px; background: #1d1b18; border: 1px solid #33302a; border-radius: 12px; padding: 1.8rem; font-family: var(--font-serif); font-size: 1.12rem; line-height: 1.7; color: #ebe4d6; }
    .dm-right { padding: 1.8rem 1.5rem; overflow-y: auto; border-left: 1px solid #2b2824; display: flex; flex-direction: column; gap: 1rem; }
    .dm-close { position: absolute; top: 14px; right: 16px; background: rgba(255,255,255,0.1); border: 0; color: #fff; width: 36px; height: 36px; border-radius: 999px; font-size: 1.3rem; cursor: pointer; z-index: 5; }
    .fact-chips, .linked-chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .fact-chip { font-size: 0.78rem; padding: 0.3rem 0.65rem; border-radius: 999px; background: #26231f; border: 1px solid #3b3630; color: #e2dacb; }
    .linked-chip { font-size: 0.78rem; padding: 0.32rem 0.7rem; border-radius: 999px; background: #2d5a43; color: #fff; border: 0; cursor: pointer; }
    .dm-cite { font-size: 0.78rem; color: #9c9589; border-top: 1px solid #2b2824; padding-top: 0.8rem; }

    /* 3. TIMELINE VIEW */
    .seg-toggle { display: inline-flex; background: var(--surface-soft); padding: 3px; border-radius: 999px; margin-top: 0.8rem; }
    .seg-btn { border: 0; background: transparent; padding: 0.38rem 0.9rem; border-radius: 999px; font: inherit; font-size: 0.82rem; cursor: pointer; color: var(--muted); }
    .seg-btn.is-active { background: var(--surface); color: var(--ink); font-weight: 500; box-shadow: 0 2px 6px rgba(0,0,0,0.06); }
    .tl-feed { position: relative; margin-top: 1.5rem; padding-left: 24px; border-left: 2px solid var(--border); display: flex; flex-direction: column; gap: 1.8rem; }
    .tl-entry { position: relative; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.2rem 1.3rem; }
    .tl-entry::before { content: ""; position: absolute; left: -31px; top: 20px; width: 12px; height: 12px; border-radius: 50%; background: var(--accent); border: 2px solid var(--bg); }
    .tl-year { font-family: var(--font-serif); font-size: 1.25rem; color: var(--accent); font-weight: 600; }
    .tl-entry h3 { font-family: var(--font-serif); font-size: 1.3rem; font-weight: 500; margin: 0.2rem 0 0.45rem; }
    .tl-entry p { margin: 0 0 0.8rem; color: var(--ink); font-size: 0.93rem; line-height: 1.6; }
    .person-tag { font-size: 0.78rem; padding: 0.25rem 0.65rem; border-radius: 999px; background: var(--surface-soft); border: 1px solid var(--border); color: var(--ink); cursor: pointer; }
    .person-tag:hover { border-color: var(--accent); }

    /* 4. PLACES MAP VIEW */
    .places-layout { display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 1.25rem; align-items: start; }
    .map-canvas {
      background: #e9f1f5; border: 1px solid var(--border); border-radius: 14px; overflow: hidden; position: relative;
    }
    .map-svg { display: block; width: 100%; height: auto; }
    .map-pin { cursor: pointer; }
    .map-pin circle { transition: transform 0.15s; transform-box: fill-box; transform-origin: center; }
    .map-pin:hover circle { transform: scale(1.15); }
    .place-drawer {
      background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 1.25rem;
      max-height: 70vh; overflow-y: auto;
    }
    .place-drawer h2 { font-family: var(--font-serif); margin: 0 0 0.2rem; font-size: 1.4rem; }
    .place-person-row {
      padding: 0.65rem 0; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; gap: 8px; cursor: pointer;
    }
    .place-person-row:hover strong { color: var(--accent); }

    /* 5. SUMMARY ESSAY VIEW */
    .essay { max-width: 680px; margin: 0 auto; font-family: var(--font-serif); font-size: 1.12rem; line-height: 1.8; color: #24221e; }
    .essay h1 { font-size: clamp(2rem, 4.5vw, 2.7rem); font-weight: 500; line-height: 1.15; margin: 0 0 0.5rem; }
    .essay .deck { font-family: var(--font-sans); font-size: 0.94rem; color: var(--muted); margin-bottom: 2rem; }
    .essay h2 { font-size: 1.45rem; font-weight: 600; margin: 2.2rem 0 0.6rem; color: var(--accent); }
    .fn { font-family: var(--font-sans); font-size: 0.72rem; font-weight: 600; color: var(--accent); cursor: pointer; padding: 0 2px; }
    .footnotes { margin-top: 2.5rem; padding-top: 1.2rem; border-top: 1px solid var(--border); font-family: var(--font-sans); font-size: 0.82rem; color: var(--muted); }
    .footnotes li { margin-bottom: 0.45rem; }

    /* PERSON DRAWER (Right / Bottom Sheet) */
    .person-drawer {
      position: fixed; right: 14px; top: 64px; bottom: 74px; width: min(380px, calc(100vw - 28px));
      z-index: 50; background: rgba(255,255,255,0.98); backdrop-filter: blur(14px);
      border: 1px solid var(--border); border-radius: 16px; padding: 1.25rem;
      box-shadow: 0 18px 46px rgba(28,27,24,0.18); overflow-y: auto; display: flex; flex-direction: column; gap: 0.85rem;
    }
    .person-drawer[hidden] { display: none; }
    .pd-head { display: flex; gap: 0.85rem; align-items: center; padding-right: 28px; }
    .pd-avatar {
      width: 46px; height: 46px; border-radius: 50%; background: var(--surface-soft); border: 1.5px solid var(--accent);
      display: grid; place-items: center; font-family: var(--font-serif); font-weight: 700; color: var(--accent); flex-shrink: 0;
    }
    .pd-head h2 { font-family: var(--font-serif); font-size: 1.28rem; font-weight: 600; margin: 0; line-height: 1.2; }
    .pd-sub { font-size: 0.82rem; color: var(--muted); margin-top: 2px; }
    .pd-close { position: absolute; top: 12px; right: 14px; border: 0; background: transparent; font-size: 1.5rem; color: var(--muted); cursor: pointer; }
    .pd-path { background: var(--surface-soft); border-radius: 10px; padding: 0.65rem 0.8rem; font-size: 0.8rem; color: var(--ink); line-height: 1.5; }
    .pd-path summary { cursor: pointer; font-weight: 600; color: var(--accent); }
    .pd-tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--border); padding-bottom: 6px; }
    .pd-tab { border: 0; background: transparent; padding: 0.35rem 0.7rem; border-radius: 8px; font: inherit; font-size: 0.82rem; color: var(--muted); cursor: pointer; }
    .pd-tab.is-active { background: var(--surface-soft); color: var(--ink); font-weight: 600; }
    .pd-body { font-size: 0.88rem; line-height: 1.6; color: var(--ink); }
    .pd-link-row { display: flex; flex-direction: column; gap: 0.45rem; }
    .pd-rel-btn { text-align: left; background: var(--bg); border: 1px solid var(--border); border-radius: 9px; padding: 0.55rem 0.75rem; font: inherit; font-size: 0.84rem; cursor: pointer; }
    .pd-rel-btn:hover { border-color: var(--accent); }

    /* Command Search Modal (⌘K) */
    .cmd-modal {
      position: fixed; inset: 0; z-index: 70; background: rgba(20,19,17,0.45); backdrop-filter: blur(4px);
      display: flex; align-items: flex-start; justify-content: center; padding: 12vh 14px 20px;
    }
    .cmd-modal[hidden] { display: none; }
    .cmd-box {
      width: min(520px, 100%); background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
      box-shadow: 0 24px 60px rgba(0,0,0,0.22); overflow: hidden;
    }
    .cmd-input { width: 100%; padding: 1rem 1.1rem; border: 0; border-bottom: 1px solid var(--border); font: inherit; font-size: 0.98rem; outline: none; }
    .cmd-results { max-height: 55vh; overflow-y: auto; }
    .cmd-item {
      width: 100%; text-align: left; border: 0; background: transparent; padding: 0.75rem 1.1rem;
      border-bottom: 1px solid var(--surface-soft); cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 8px; font: inherit;
    }
    .cmd-item:hover { background: var(--bg); }
    .cmd-item strong { font-family: var(--font-serif); font-size: 1rem; display: block; }
    .cmd-item span { font-size: 0.78rem; color: var(--muted); }

    @media (max-width: 820px) {
      .places-layout { grid-template-columns: 1fr; }
      .dark-modal { grid-template-columns: 1fr; grid-template-rows: 42vh 1fr; }
      .dm-right { border-left: 0; border-top: 1px solid #2b2824; }
      .person-drawer { left: 10px; right: 10px; top: auto; bottom: 72px; width: auto; max-height: 62dvh; }
      .kbd { display: none; }
    }
    @media (max-width: 640px) {
      .hide-mobile { display: none; }
      .pill-btn { padding: 0.42rem 0.72rem; font-size: 0.8rem; }
      .exp-dock { padding: 3px; gap: 1px; max-width: calc(100vw - 14px); }
      .dock-tab { padding: 0.44rem 0.62rem; font-size: 0.75rem; }
      .fan-controls { right: 10px; left: auto; bottom: max(66px, calc(env(safe-area-inset-bottom) + 56px)); }
    }
  </style>
</head>
<body>
  <!-- Floating Top Bar -->
  <header class="exp-topbar">
    <a href="index.html" class="pill-btn">← Archivo</a>
    <div style="display:flex; gap:6px;">
      <button type="button" id="open-search" class="pill-btn">🔍 Buscar <span class="kbd">⌘K</span></button>
      <a href="arbol.html" class="pill-btn hide-mobile">Árbol clásico</a>
    </div>
  </header>

  <!-- 1. ABANICO RADIAL (FAN CHART) -->
  <section id="view-fan" class="view-panel is-active">
    <div class="fan-viewport" id="fan-viewport">
      <svg id="fan-svg" class="fan-svg" viewBox="0 0 1800 1040" xmlns="http://www.w3.org/2000/svg"></svg>
    </div>
    <div class="fan-controls">
      <select id="fan-depth" class="pill-btn" aria-label="Generaciones visibles">
        <option value="6">6 gen · 1800</option>
        <option value="12">12 gen · 1590</option>
        <option value="18">18 gen · 1456</option>
        <option value="41" selected>41 gen · Carlomagno (742)</option>
      </select>
      <button type="button" id="fan-reset" class="pill-btn" title="Centrar abanico">⊙</button>
    </div>
    <div id="fan-tooltip" class="fan-tooltip" hidden></div>
  </section>

  <!-- 2. DOCUMENTOS (ARTIFACTS) -->
  <section id="view-docs" class="view-panel">
    <div class="content-wrap">
      <div class="view-head">
        <h1>Documentos y fuentes primarias</h1>
        <p>Actas parroquiales, registros civiles italianos y esquemas familiares. Tocá cualquiera para abrir el visor de análisis.</p>
      </div>
      <div class="doc-grid" id="doc-grid"></div>
    </div>
  </section>

  <!-- 3. LÍNEA DE TIEMPO -->
  <section id="view-timeline" class="view-panel">
    <div class="content-wrap">
      <div class="view-head">
        <h1>Línea de tiempo</h1>
        <p>Cinco siglos conectando España, Madeira, Piamonte, Molise, Toscana, Santa Fe y Córdoba.</p>
        <div class="seg-toggle">
          <button type="button" class="seg-btn is-active" data-tl="all">Todo</button>
          <button type="button" class="seg-btn" data-tl="story">Solo historias</button>
        </div>
      </div>
      <div class="tl-feed" id="tl-feed"></div>
    </div>
  </section>

  <!-- 4. LUGARES (MAPA HISTÓRICO) -->
  <section id="view-places" class="view-panel">
    <div class="content-wrap">
      <div class="view-head">
        <h1>Lugares de la familia</h1>
        <p>Tocá cualquier pin numerado para ver todas las personas y fechas vinculadas a esa localidad.</p>
      </div>
      <div class="places-layout">
        <div class="map-canvas">
          <svg id="places-svg" class="map-svg" viewBox="0 0 800 540" xmlns="http://www.w3.org/2000/svg">
            <!-- Siluetas estilizadas América del Sur y Europa Occidental -->
            <rect width="800" height="540" fill="#e6eff4" />
            <!-- Sudamérica (simplificada) -->
            <path d="M 190 250 L 290 230 L 385 280 L 420 355 L 365 445 L 310 515 L 265 525 L 245 455 L 220 385 L 185 320 Z" fill="#f5f1e6" stroke="#cfc6b5" stroke-width="1.5" />
            <!-- Europa Occidental / Italia / España -->
            <path d="M 520 120 L 620 95 L 720 115 L 745 165 L 700 205 L 675 185 L 640 165 L 615 170 L 585 205 L 535 198 L 525 160 Z" fill="#f5f1e6" stroke="#cfc6b5" stroke-width="1.5" />
            <!-- Rutas migratorias -->
            <path d="M 565 176 Q 430 240 266 418" fill="none" stroke="#2b6cb0" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.7" />
            <path d="M 626 146 Q 490 290 336 458" fill="none" stroke="#2f7d36" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.7" />
            <path d="M 676 178 Q 520 320 315 465" fill="none" stroke="#c03f3a" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.7" />
            <path d="M 643 158 Q 505 305 336 458" fill="none" stroke="#7446ad" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.7" />
            <text x="275" y="340" font-size="11" fill="#8b8477" font-weight="600" letter-spacing="2">ARGENTINA</text>
            <text x="600" y="128" font-size="11" fill="#8b8477" font-weight="600" letter-spacing="2">EUROPA</text>
            <g id="map-pins"></g>
          </svg>
        </div>
        <aside class="place-drawer" id="place-drawer"></aside>
      </div>
    </div>
  </section>

  <!-- 5. HISTORIA (ENSAYO NARRATIVO) -->
  <section id="view-story" class="view-panel">
    <div class="content-wrap">
      <article class="essay">
        <h1>Cinco siglos hasta Inriville</h1>
        <p class="deck">Crónica documental de la familia Villarruel Palladino · 1500 – 2026</p>

        <h2>I. Raíces coloniales: de Castilla y Madeira a Córdoba y Rosario (1500–1894)</h2>
        <p>
          La línea más antigua documentada en este archivo comienza hacia el año 1500 en <strong>Ocaña (Toledo)</strong> y <strong>Valladolid</strong>, donde las licencias de pasajeros a Indias de 1559 registran a los padres de <strong>Pedro de Ludueña Gómez</strong> y <strong>Juana de Arroyo</strong>.<sup class="fn" data-fn="1">[1]</sup> En 1573, el capitán granadino <strong>Blas de Rosales</strong> participa en la co-fundación de la ciudad de Córdoba, y pocos años después su hija Isabel se casa en la Catedral con el capitán <strong>Juan de Ludueña</strong>. A esa misma Córdoba colonial llega desde Funchal (isla de Madeira, Portugal) <strong>Manuel Rodríguez Ravanal</strong>, cuyo testamento de 1648 en Río Segundo une definitivamente estas ramas.
        </p>
        <p>
          El 5 de noviembre de 1718, en la Catedral Todos los Santos de Santa Fe, <strong>Joseph González de Villarroel</strong> se casa con <strong>Ana Francisca Ludueña</strong>.<sup class="fn" data-fn="2">[2]</sup> Sus familias se establecen a orillas del arroyo que hoy lleva el nombre de <em>Ludueña</em>, en el antiguo Pago de los Arroyos (origen de Rosario). Durante cinco generaciones sus descendientes —Villarroel, Moreyra, Ayrala, Medina y Baigorri— permanecen en el sur santafesino hasta el nacimiento de <strong>José Deolindo Villarroel</strong> en Froilán Palacios (bautizado en Serodino en 1894).<sup class="fn" data-fn="3">[3]</sup>
        </p>

        <h2>II. La gran ola italiana: Chivasso, Campobasso y Carrara (1880–1914)</h2>
        <p>
          Entre 1880 y 1910 convergen en el corredor Córdoba–Santa Fe las tres grandes corrientes italianas de la familia. Desde <strong>Chivasso (Torino, Piamonte)</strong> —donde los registros de la Diócesis de Ivrea documentan a <strong>Mattia Cena</strong> ya en 1786— emigran <strong>Angelo Pogliano</strong> y <strong>Anna Maria Cena</strong> tras casarse el 28 de abril de 1889.<sup class="fn" data-fn="4">[4]</sup> Desde <strong>Carrara (Toscana)</strong> zarpan <strong>Giorgio Orso</strong> y <strong>Annunziata Maula</strong> el 7 de enero de 1885 a bordo del vapor <em>Singapore</em>. Y desde <strong>Campobasso (Molise)</strong> llegan <strong>Domenico Raimondo</strong> y <strong>Maria Di Biase</strong> junto a su hija <strong>Mariantonia Raimondo</strong> (nacida el 11 de julio de 1882).<sup class="fn" data-fn="5">[5]</sup>
        </p>

        <h2>III. El 10 de julio de 1914 en Inriville y Saladillo</h2>
        <p>
          Un hallazgo extraordinario en los libros parroquiales no indexados de Cruz Alta fotografió en una sola jornada el encuentro de estas familias: el <strong>10 de julio de 1914</strong>, en la capilla de Inriville (<em>Yurriville</em>), se confirman <strong>Juan Paladino</strong> (11 años) y sus hermanos junto a sus abuelos Raimondo–Di Biase; ese mismo día, en la vecina capilla del Saladillo, se confirma <strong>Inés Orso</strong>, hija de Juan B. Orso y Teresa Dessotti.<sup class="fn" data-fn="6">[6]</sup> Dos décadas más tarde, en Inriville nacen los cuatro abuelos y, en 1963, José Luis Villarruel y Jaqueline María Alejandra Palladino.
        </p>

        <ol class="footnotes">
          <li id="fn-1">FamilySearch Tree: <code>KP7W-G6H</code>, <code>LTY5-C9G</code> (Licencia Casa de Contratación, 25 nov 1559) y <code>LBPD-948</code> (Testamento de Manuel Rodríguez, 1648).</li>
          <li id="fn-2">Catedral Todos los Santos, Santa Fe, Matrimonios 1718, Im. 134 (ARK <code>S3HT-65P9-Y7Q</code>).</li>
          <li id="fn-3">Parroquia San José, Serodino, Bautismos 1894 (ARK <code>QGX6-T4BN</code>) y Tarjeta Militar <code>6TH9-GTL8</code> (candidato a confirmar con acta CiDi 1938).</li>
          <li id="fn-4">Diocesi di Ivrea y Torino Stato Civile: <code>G7Z5-6F1</code> (Mattia Cena 1786–1858) y <code>PWK5-PL6</code> (Anna Maria Cena, m. 28 abr 1889 Chivasso).</li>
          <li id="fn-5">Archivio di Stato di Campobasso, Stato Civile, Nati 1882 (ARK <code>KDG2-1T3</code>).</li>
          <li id="fn-6">Parroquia Ntra. Sra. del Rosario, Cruz Alta, Confirmaciones 1903–1922, folios 176–177 y 204 (ARKs <code>S3HY-65J9-Z4L</code> y <code>S3HY-65J9-ZQL</code>).</li>
        </ol>
      </article>
    </div>
  </section>

  <!-- Floating Bottom Mode Dock -->
  <nav class="exp-dock" aria-label="Vistas del explorador">
    <button type="button" class="dock-tab is-active" data-view="fan">Abanico</button>
    <button type="button" class="dock-tab" data-view="docs">Documentos</button>
    <button type="button" class="dock-tab" data-view="timeline">Línea de tiempo</button>
    <button type="button" class="dock-tab" data-view="places">Lugares</button>
    <button type="button" class="dock-tab" data-view="story">Historia</button>
  </nav>

  <!-- Rich Person Drawer -->
  <aside id="person-drawer" class="person-drawer" hidden>
    <button type="button" class="pd-close" id="pd-close" aria-label="Cerrar">×</button>
    <div class="pd-head">
      <div class="pd-avatar" id="pd-avatar"></div>
      <div>
        <h2 id="pd-name"></h2>
        <div class="pd-sub" id="pd-sub"></div>
      </div>
    </div>
    <details class="pd-path" open>
      <summary id="pd-path-title">Camino hasta Santiago</summary>
      <div id="pd-path-body" style="margin-top:6px;"></div>
    </details>
    <div class="pd-tabs">
      <button type="button" class="pd-tab is-active" data-pdtab="bio">Historia</button>
      <button type="button" class="pd-tab" data-pdtab="fam">Familia</button>
      <button type="button" class="pd-tab" data-pdtab="src">Fuentes</button>
    </div>
    <div class="pd-body" id="pd-body"></div>
  </aside>

  <!-- Dark-Room Document Inspector -->
  <div id="dark-modal" class="dark-modal" hidden role="dialog" aria-modal="true">
    <button type="button" class="dm-close" id="dm-close" aria-label="Cerrar">×</button>
    <div class="dm-left" id="dm-left"></div>
    <div class="dm-right" id="dm-right"></div>
  </div>

  <!-- Command Search Modal (⌘K) -->
  <div id="cmd-modal" class="cmd-modal" hidden role="dialog" aria-modal="true">
    <div class="cmd-box">
      <input type="search" id="cmd-input" class="cmd-input" placeholder="Buscar persona, apellido, año o lugar (ej. Campobasso, 1556, Chivasso)..." />
      <div class="cmd-results" id="cmd-results"></div>
    </div>
  </div>

  <script>
    const PEOPLE = ${JSON.stringify(people)};
    const ARTIFACTS = ${JSON.stringify(artifacts)};
    const PLACES = ${JSON.stringify(places)};
    const TIMELINE = ${JSON.stringify(timelineStories)};

    const byId = new Map(PEOPLE.map(p => [p.id, p]));
    const byAhnen = new Map(PEOPLE.map(p => [p.ahnen, p]));

    const QUAD_COLORS = {
      root: ["#fef6e4", "#c48a1e"],
      villarruel: ["#dfeefb", "#2b6cb0"],
      pogliano: ["#e2f3e4", "#2f7d36"],
      palladino: ["#fbe4e3", "#c03f3a"],
      rossi: ["#fcedd6", "#c97716"],
    };

    // 1. DOCK NAVIGATION
    const dockTabs = document.querySelectorAll(".dock-tab");
    const panels = document.querySelectorAll(".view-panel");
    function switchView(name, updateHash = true) {
      const valid = ["fan", "docs", "timeline", "places", "story"];
      if (!valid.includes(name)) name = "fan";
      dockTabs.forEach(t => t.classList.toggle("is-active", t.dataset.view === name));
      panels.forEach(p => p.classList.toggle("is-active", p.id === "view-" + name));
      if (updateHash && location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
      if (name === "fan") requestAnimationFrame(resetFan);
    }
    dockTabs.forEach(t => t.addEventListener("click", () => switchView(t.dataset.view)));
    window.addEventListener("hashchange", () => switchView(location.hash.replace("#", ""), false));

    // 2. SEMICIRCULAR RADIAL FAN CHART (16 GENERACIONES)
    const fanSvg = document.getElementById("fan-svg");
    const fanViewport = document.getElementById("fan-viewport");
    const fanDepthSel = document.getElementById("fan-depth");
    const fanTooltip = document.getElementById("fan-tooltip");

    function polar(cx, cy, r, angleDeg) {
      const rad = (angleDeg * Math.PI) / 180;
      return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
    }

    function wedgePath(cx, cy, rIn, rOut, a0, a1) {
      const [x0, y0] = polar(cx, cy, rOut, a0);
      const [x1, y1] = polar(cx, cy, rOut, a1);
      const [x2, y2] = polar(cx, cy, rIn, a1);
      const [x3, y3] = polar(cx, cy, rIn, a0);
      const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
      return \`M \${x0} \${y0} A \${rOut} \${rOut} 0 \${large} 1 \${x1} \${y1} L \${x2} \${y2} A \${rIn} \${rIn} 0 \${large} 0 \${x3} \${y3} Z\`;
    }

    let fanW = 1800, fanH = 1040;
    function renderFan(maxGen) {
      const isDeep = maxGen > 18;
      fanW = isDeep ? 3100 : 1800;
      fanH = isDeep ? 1680 : 1040;
      fanSvg.setAttribute("viewBox", \`0 0 \${fanW} \${fanH}\`);
      const cx = fanW / 2;
      const cy = isDeep ? 1590 : 945;
      const baseR = maxGen <= 6 ? 115 : maxGen <= 12 ? 86 : maxGen <= 18 ? 62 : 52;
      const ringW = maxGen <= 6 ? 132 : maxGen <= 12 ? 72 : maxGen <= 18 ? 48 : 36;
      let out = "";

      // Anillos guía sutiles + marcas de siglo en el borde derecho
      const genEras = {
        3: "Gen III · 1900",
        6: "Gen VI · 1800",
        9: "Gen IX · 1690",
        12: "Gen XII · 1590",
        15: "Gen XV · 1500",
        18: "Gen XVIII · 1410",
        23: "Gen XXIII · 1220 (Reyes)",
        30: "Gen XXX · 1030 (Flandes)",
        37: "Gen XXXVII · 840",
        40: "Gen XL · 742 (Carlomagno)",
      };
      for (let g = 1; g < maxGen; g++) {
        const r = baseR + g * ringW;
        out += \`<path d="M \${cx - r} \${cy} A \${r} \${r} 0 0 1 \${cx + r} \${cy}" fill="none" stroke="#e4ddd0" stroke-width="1" stroke-dasharray="3 3" />\`;
        if (genEras[g]) {
          const [tx, ty] = polar(cx, cy, r - ringW * 0.35, 356);
          out += \`<text x="\${tx}" y="\${ty}" text-anchor="end" font-size="\${isDeep ? 12 : 10.5}" fill="#9a9284" font-weight="600">\${genEras[g]}</text>\`;
        }
      }

      // Calcular arcos sin superposición:
      // Gen 1..5 usan proporciones Ahnentafel puras; Gen 6..15 expanden suavemente los ancestros reales para que los 4 de 1500 sean 100% visibles y legibles.
      const byGen = new Map();
      for (const p of PEOPLE) {
        const gen = Math.floor(Math.log2(p.ahnen));
        if (gen >= maxGen) continue;
        if (!byGen.has(gen)) byGen.set(gen, []);
        byGen.get(gen).push(p);
      }

      for (const [gen, list] of byGen.entries()) {
        list.sort((a, b) => a.ahnen - b.ahnen);

        if (gen === 0) {
          const p = list[0];
          const [fill, stroke] = QUAD_COLORS[p.quadrant];
          out += \`
            <g class="fan-node" data-id="\${p.id}">
              <circle cx="\${cx}" cy="\${cy}" r="\${baseR}" fill="\${fill}" stroke="\${stroke}" stroke-width="3" style="cursor:pointer;" />
              <text x="\${cx}" y="\${cy - 7}" text-anchor="middle" font-family="Newsreader,serif" font-size="\${maxGen <= 6 ? 21 : 16}" font-weight="700" fill="#1c1b18">Santiago</text>
              <text x="\${cx}" y="\${cy + 14}" text-anchor="middle" font-size="\${maxGen <= 6 ? 13 : 10.5}" fill="#7a5410" font-weight="600">Villarruel Palladino</text>
            </g>\`;
          continue;
        }

        const rIn = baseR + (gen - 1) * ringW;
        const rOut = baseR + gen * ringW;
        const midR = (rIn + rOut) / 2;
        const slots = Math.pow(2, gen);

        // Agrupar por cuadrante para expansión limpia en gen >= 6
        const clusters = new Map();
        for (const p of list) {
          if (!clusters.has(p.quadrant)) clusters.set(p.quadrant, []);
          clusters.get(p.quadrant).push(p);
        }

        for (const [quad, qList] of clusters.entries()) {
          qList.forEach((p, qi) => {
            const [fill, stroke] = QUAD_COLORS[p.quadrant] || ["#eee", "#666"];
            let a0, a1;
            if (gen <= 5) {
              const idx = p.ahnen - slots;
              const span = 180 / slots;
              a0 = 180 + idx * span;
              a1 = a0 + span;
            } else if (gen >= 18) {
              // Espiral medieval real (Gen 18..40 hasta Carlomagno): centrada arriba a la izquierda con arcos amplios y muy legibles
              const unitSpan = qList.length === 1 ? 18 : qList.length === 2 ? 14 : 11;
              const startBase = 192;
              a0 = startBase + qi * unitSpan;
              a1 = a0 + unitSpan;
            } else {
              // Ancho angular generoso y sin colisiones para espirales coloniales (izq), Chivasso (centro-izq) y Treviso/Véneto (der)
              const unitSpan = quad === "villarruel" && qList.length > 7 ? Math.min(7.8, 92 / qList.length) : (gen <= 7 ? 7.0 : gen <= 9 ? 7.8 : 8.2);
              const startBase = quad === "villarruel" ? 180.4 : quad === "pogliano" ? 236 : 284;
              a0 = startBase + qi * unitSpan;
              a1 = a0 + unitSpan;
            }

            const d = wedgePath(cx, cy, rIn, rOut, a0, a1);
            const midA = (a0 + a1) / 2;
            const [lx, ly] = polar(cx, cy, midR, midA);
            const arcLen = midR * ((a1 - a0) * Math.PI / 180);
            const cleanName = p.name.replace(/\\s*\\([^)]*\\)/g, "");
            let labelMarkup = "";

            if (gen <= 3) {
              const fs = maxGen <= 6 ? (gen === 1 ? 18 : gen === 2 ? 15 : 13) : (gen === 1 ? 13 : gen === 2 ? 11.5 : 10);
              const maxChars = Math.max(6, Math.floor((arcLen - 14) / (fs * 0.56)));
              const rot = midA - 270;
              const txt = cleanName.length > maxChars ? cleanName.slice(0, maxChars - 1) + "…" : cleanName;
              const showYear = gen <= 2;
              labelMarkup = showYear
                ? \`<text x="\${lx}" y="\${ly - 6}" text-anchor="middle" dominant-baseline="middle" transform="rotate(\${rot}, \${lx}, \${ly})" class="fan-label" font-size="\${fs}" font-weight="600">\${txt}</text><text x="\${lx}" y="\${ly + 10}" text-anchor="middle" dominant-baseline="middle" transform="rotate(\${rot}, \${lx}, \${ly})" class="fan-label" font-size="\${fs - 2.5}" fill="#5b5447">\${p.dates}</text>\`
                : \`<text x="\${lx}" y="\${ly}" text-anchor="middle" dominant-baseline="middle" transform="rotate(\${rot}, \${lx}, \${ly})" class="fan-label" font-size="\${fs}">\${txt}</text>\`;
            } else if (gen <= 5) {
              const fs = maxGen <= 6 ? (gen === 4 ? 12.5 : 11) : (gen === 4 ? 9.5 : 8.5);
              const maxChars = Math.max(5, Math.floor((ringW - 8) / (fs * 0.54)));
              const txt = cleanName.length > maxChars ? cleanName.slice(0, maxChars - 1) + "…" : cleanName;
              const radialRot = midA < 270 ? midA - 180 : midA;
              labelMarkup = \`<text x="\${lx}" y="\${ly}" text-anchor="middle" dominant-baseline="middle" transform="rotate(\${radialRot}, \${lx}, \${ly})" class="fan-label" font-size="\${fs}">\${txt}</text>\`;
            } else {
              // Gen 6..15: texto tangencial limpio dentro de cada cuña expandida (arcLen ~ 65-120px!)
              const fs = gen <= 7 ? 8.5 : 9.2;
              const maxChars = Math.max(6, Math.floor((arcLen - 10) / (fs * 0.54)));
              const rot = midA - 270;
              const txt = cleanName.length > maxChars ? cleanName.slice(0, maxChars - 1) + "…" : cleanName;
              labelMarkup = \`
                <text x="\${lx}" y="\${ly - 5}" text-anchor="middle" dominant-baseline="middle" transform="rotate(\${rot}, \${lx}, \${ly})" class="fan-label" font-size="\${fs}" font-weight="600">\${txt}</text>
                <text x="\${lx}" y="\${ly + 7}" text-anchor="middle" dominant-baseline="middle" transform="rotate(\${rot}, \${lx}, \${ly})" class="fan-label" font-size="\${fs - 1.6}" fill="#475569">\${p.dates.slice(0, 14)}</text>\`;
            }

            out += \`
              <g class="fan-node" data-id="\${p.id}">
                <path d="\${d}" fill="\${fill}" stroke="\${stroke}" class="fan-wedge\${p.status === 'candidate' ? ' is-candidate' : ''}" />
                \${labelMarkup}
              </g>\`;
          });
        }
      }

      fanSvg.innerHTML = out;
      fanSvg.querySelectorAll(".fan-node").forEach((el) => {
        const p = byId.get(el.dataset.id);
        if (!p) return;
        el.addEventListener("click", (e) => { if (!fanMoved) { e.stopPropagation(); openPerson(p.id); } });
        el.addEventListener("mouseenter", (e) => {
          fanTooltip.textContent = \`\${p.name} · \${p.dates} · \${p.place}\`;
          fanTooltip.hidden = false;
        });
        el.addEventListener("mousemove", (e) => {
          fanTooltip.style.left = Math.min(window.innerWidth - 260, e.clientX + 12) + "px";
          fanTooltip.style.top = Math.max(12, e.clientY - 34) + "px";
        });
        el.addEventListener("mouseleave", () => { fanTooltip.hidden = true; });
      });
    }

    // 60fps Pinch-to-Zoom + Pan para el Abanico
    let fScale = 1, fTx = 0, fTy = 0, fanMoved = false;
    function applyFan(anim = false) {
      fanSvg.style.transition = anim ? "transform 260ms cubic-bezier(0.22,1,0.36,1)" : "none";
      fanSvg.style.transform = \`translate3d(\${fTx}px, \${fTy}px, 0) scale(\${fScale})\`;
    }
    function resetFan() {
      const vw = fanViewport.clientWidth;
      const vh = fanViewport.clientHeight;
      fScale = Math.min((vw - 16) / (fanW - 20), (vh - 110) / (fanH - 40));
      fScale = Math.max(0.14, Math.min(1.0, fScale));
      fTx = (vw - fanW * fScale) / 2;
      fTy = (vh - (fanH - 20) * fScale) / 2 + 10;
      applyFan(true);
    }
    fanDepthSel.addEventListener("change", () => { renderFan(Number(fanDepthSel.value)); resetFan(); });
    document.getElementById("fan-reset").addEventListener("click", resetFan);

    let fDrag = false, fSx = 0, fSy = 0, fPinchD = 0, fMidX = 0, fMidY = 0;
    fanViewport.addEventListener("mousedown", (e) => { fDrag = true; fanMoved = false; fSx = e.clientX; fSy = e.clientY; });
    window.addEventListener("mouseup", () => { fDrag = false; });
    window.addEventListener("mousemove", (e) => {
      if (!fDrag) return;
      const dx = e.clientX - fSx, dy = e.clientY - fSy;
      if (Math.hypot(dx, dy) > 3) fanMoved = true;
      fTx += dx; fTy += dy; fSx = e.clientX; fSy = e.clientY; applyFan(false);
    });
    fanViewport.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.002);
      const next = Math.min(3.5, Math.max(0.28, fScale * factor));
      const r = next / fScale;
      const rect = fanViewport.getBoundingClientRect();
      const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
      fTx = cx - (cx - fTx) * r; fTy = cy - (cy - fTy) * r; fScale = next; applyFan(false);
    }, { passive: false });

    fanViewport.addEventListener("touchstart", (e) => {
      fanMoved = false;
      if (e.touches.length === 1) { fSx = e.touches[0].clientX; fSy = e.touches[0].clientY; }
      else if (e.touches.length === 2) {
        fanMoved = true;
        fPinchD = Math.hypot(e.touches[1].clientX - e.touches[0].clientX, e.touches[1].clientY - e.touches[0].clientY);
        fMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        fMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      }
    }, { passive: true });
    fanViewport.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (e.touches.length === 1) {
        const dx = e.touches[0].clientX - fSx, dy = e.touches[0].clientY - fSy;
        if (Math.hypot(dx, dy) > 3) fanMoved = true;
        fTx += dx; fTy += dy; fSx = e.touches[0].clientX; fSy = e.touches[0].clientY; applyFan(false);
      } else if (e.touches.length === 2) {
        const d = Math.hypot(e.touches[1].clientX - e.touches[0].clientX, e.touches[1].clientY - e.touches[0].clientY);
        const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        if (fPinchD > 0) {
          const next = Math.min(3.5, Math.max(0.28, fScale * (d / fPinchD)));
          const r = next / fScale;
          fTx = mx - (fMidX - fTx) * r; fTy = my - (fMidY - fTy) * r; fScale = next; applyFan(false);
        }
        fPinchD = d; fMidX = mx; fMidY = my;
      }
    }, { passive: false });

    // 3. PERSON DRAWER (con "Camino hasta Santiago" + Historia / Familia / Fuentes)
    const drawer = document.getElementById("person-drawer");
    let currentPerson = null, currentPdTab = "bio";

    function buildPathToRoot(person) {
      const chain = [];
      let cur = person.ahnen;
      while (cur >= 1) {
        const node = byAhnen.get(cur);
        if (node) chain.push(node);
        cur = Math.floor(cur / 2);
      }
      return chain;
    }

    function renderPersonTab() {
      if (!currentPerson) return;
      const body = document.getElementById("pd-body");
      const p = currentPerson;
      if (currentPdTab === "bio") {
        body.innerHTML = \`<p style="margin:0 0 0.7rem;">\${p.bio}</p><p style="margin:0; font-size:0.8rem; color:var(--muted);">Lugar: <strong>\${p.place}</strong></p>\`;
      } else if (currentPdTab === "fam") {
        const father = byAhnen.get(p.ahnen * 2);
        const mother = byAhnen.get(p.ahnen * 2 + 1);
        const child = p.ahnen > 1 ? byAhnen.get(Math.floor(p.ahnen / 2)) : null;
        const spouse = p.ahnen > 1 ? byAhnen.get(p.ahnen % 2 === 0 ? p.ahnen + 1 : p.ahnen - 1) : null;
        const rows = [
          father ? ["Padre", father] : null,
          mother ? ["Madre", mother] : null,
          spouse ? ["Cónyuge", spouse] : null,
          child ? ["Hijo/a", child] : null,
        ].filter(Boolean);
        body.innerHTML = rows.length
          ? \`<div class="pd-link-row">\${rows.map(([lbl, rel]) => \`<button type="button" class="pd-rel-btn" data-open="\${rel.id}"><strong>\${lbl}:</strong> \${rel.name} <span style="color:var(--muted)">(\${rel.dates})</span></button>\`).join("")}</div>\`
          : \`<p style="color:var(--muted)">Sin vínculos adicionales cargados en este nivel.</p>\`;
        body.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => openPerson(b.dataset.open)));
      } else {
        body.innerHTML = \`
          <p style="margin:0 0 0.7rem;"><strong>Referencia:</strong> \${p.sourceRef || "Archivo familiar"}</p>
          \${p.fsUrl ? \`<a href="\${p.fsUrl}" target="_blank" rel="noopener" class="pill-btn" style="background:var(--accent);color:#fff;border-color:var(--accent);">Ver acta en FamilySearch ↗</a>\` : ""}
        \`;
      }
    }

    function openPerson(id) {
      const p = byId.get(id);
      if (!p) return;
      currentPerson = p;
      const initials = p.name.split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
      document.getElementById("pd-avatar").textContent = initials;
      document.getElementById("pd-name").textContent = p.name;
      document.getElementById("pd-sub").textContent = \`\${p.relation} · \${p.dates}\`;
      const chain = buildPathToRoot(p);
      document.getElementById("pd-path-title").textContent = \`Camino hasta Santiago (\${chain.length - 1} saltos)\`;
      document.getElementById("pd-path-body").innerHTML = chain.map((n, i) => \`\${i > 0 ? " → " : ""}<a href="#" data-jump-id="\${n.id}">\${n.name}</a>\`).join("");
      document.getElementById("pd-path-body").querySelectorAll("[data-jump-id]").forEach(a => {
        a.addEventListener("click", (e) => { e.preventDefault(); openPerson(a.dataset.jumpId); });
      });
      renderPersonTab();
      drawer.hidden = false;
    }

    document.getElementById("pd-close").addEventListener("click", () => { drawer.hidden = true; });
    document.querySelectorAll(".pd-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".pd-tab").forEach(t => t.classList.remove("is-active"));
        tab.classList.add("is-active");
        currentPdTab = tab.dataset.pdtab;
        renderPersonTab();
      });
    });

    // 4. DOCUMENTOS & DARK-ROOM MODAL
    const docGrid = document.getElementById("doc-grid");
    const darkModal = document.getElementById("dark-modal");
    docGrid.innerHTML = ARTIFACTS.map(d => \`
      <article class="doc-card" data-doc="\${d.id}">
        <div class="doc-thumb">
          \${d.image ? \`<img src="\${d.image}" alt="\${d.title}" loading="lazy" />\` : \`<div class="doc-thumb-folio">“\${d.transcription.slice(0, 120)}…”</div>\`}
        </div>
        <div class="doc-body">
          <div class="doc-meta">\${d.type} · \${d.date}</div>
          <h3>\${d.title}</h3>
          <p>\${d.summary}</p>
        </div>
      </article>\`).join("");

    docGrid.querySelectorAll(".doc-card").forEach(c => {
      c.addEventListener("click", () => {
        const d = ARTIFACTS.find(x => x.id === c.dataset.doc);
        if (!d) return;
        document.getElementById("dm-left").innerHTML = d.image
          ? \`<img src="\${d.image}" alt="\${d.title}" />\`
          : \`<div class="dm-manuscript-box"><div style="font-family:Inter,sans-serif;font-size:0.75rem;color:#a89f8f;text-transform:uppercase;margin-bottom:0.7rem;">Transcripción verificada</div>\${d.transcription}</div>\`;
        document.getElementById("dm-right").innerHTML = \`
          <div><div class="doc-meta" style="color:#89c2a3;">\${d.type} · \${d.date}</div><h2 style="font-family:var(--font-serif);margin:4px 0 6px;">\${d.title}</h2><p style="font-size:0.88rem;color:#c9c1b4;margin:0;">\${d.summary}</p></div>
          <div><div style="font-size:0.75rem;text-transform:uppercase;color:#9c9589;margin-bottom:6px;">Hechos clave</div><div class="fact-chips">\${d.facts.map(f => \`<span class="fact-chip">◎ \${f}</span>\`).join("")}</div></div>
          <div><div style="font-size:0.75rem;text-transform:uppercase;color:#9c9589;margin-bottom:6px;">Personas vinculadas</div><div class="linked-chips">\${d.linkedIds.map(id => { const p = byId.get(id); return p ? \`<button type="button" class="linked-chip" data-p="\${p.id}">\${p.name}</button>\` : ""; }).join("")}</div></div>
          \${d.url ? \`<div><a href="\${d.url}" target="_blank" rel="noopener" class="pill-btn" style="background:#2d5a43;color:#fff;border-color:#2d5a43;">Abrir imagen original en FamilySearch ↗</a></div>\` : ""}
          <div class="dm-cite">\${d.citation}</div>
        \`;
        document.getElementById("dm-right").querySelectorAll("[data-p]").forEach(b => {
          b.addEventListener("click", () => { darkModal.hidden = true; openPerson(b.dataset.p); });
        });
        darkModal.hidden = false;
      });
    });
    document.getElementById("dm-close").addEventListener("click", () => { darkModal.hidden = true; });

    // 5. TIMELINE
    const tlFeed = document.getElementById("tl-feed");
    function renderTimeline(filter) {
      const list = filter === "story" ? TIMELINE.filter(x => x.kind === "story") : TIMELINE;
      tlFeed.innerHTML = list.map(ev => \`
        <article class="tl-entry">
          <div class="tl-year">\${ev.year}</div>
          <h3>\${ev.title}</h3>
          <p>\${ev.text}</p>
          <div class="fact-chips">\${ev.ids.map(id => { const p = byId.get(id); return p ? \`<button type="button" class="person-tag" data-p="\${p.id}">\${p.name}</button>\` : ""; }).join("")}</div>
        </article>\`).join("");
      tlFeed.querySelectorAll("[data-p]").forEach(b => b.addEventListener("click", () => openPerson(b.dataset.p)));
    }
    document.querySelectorAll("[data-tl]").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll("[data-tl]").forEach(x => x.classList.remove("is-active"));
      b.classList.add("is-active");
      renderTimeline(b.dataset.tl);
    }));

    // 6. PLACES MAP & DRAWER
    const mapPinsG = document.getElementById("map-pins");
    const placeDrawer = document.getElementById("place-drawer");
    let activePlaceId = "inriville";

    function renderPlaces() {
      mapPinsG.innerHTML = PLACES.map(pl => {
        const count = PEOPLE.filter(p => p.placeId === pl.id).length;
        const isSel = pl.id === activePlaceId;
        return \`
          <g class="map-pin" data-pl="\${pl.id}" transform="translate(\${pl.x}, \${pl.y})">
            <circle r="\${isSel ? 16 : 12.5}" fill="\${isSel ? '#a66b24' : '#252420'}" stroke="#fff" stroke-width="2" />
            <text y="4" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">\${count}</text>
            <text x="\${pl.dx || 0}" y="\${pl.dy || 26}" text-anchor="middle" fill="#1c1b18" font-size="11" font-weight="600" paint-order="stroke" stroke="#e6eff4" stroke-width="3">\${pl.short || pl.name}</text>
          </g>\`;
      }).join("");
      mapPinsG.querySelectorAll(".map-pin").forEach(g => g.addEventListener("click", () => { activePlaceId = g.dataset.pl; renderPlaces(); }));

      const pl = PLACES.find(x => x.id === activePlaceId) || PLACES[0];
      const rel = PEOPLE.filter(p => p.placeId === pl.id);
      placeDrawer.innerHTML = \`
        <div class="doc-meta">\${pl.region} · \${pl.span}</div>
        <h2>\${pl.name}</h2>
        <p style="font-size:0.86rem;color:var(--muted);margin:0.3rem 0 0.9rem;">\${pl.note}</p>
        <div style="font-size:0.76rem;text-transform:uppercase;color:var(--muted);margin-bottom:4px;">\${rel.length} personas vinculadas</div>
        \${rel.map(p => \`<div class="place-person-row" data-p="\${p.id}"><div><strong>\${p.name}</strong><div style="font-size:0.78rem;color:var(--muted);">\${p.relation}</div></div><span style="font-size:0.78rem;color:var(--accent);font-weight:600;">\${p.dates}</span></div>\`).join("")}
      \`;
      placeDrawer.querySelectorAll("[data-p]").forEach(r => r.addEventListener("click", () => openPerson(r.dataset.p)));
    }

    // 7. FOOTNOTES IN STORY
    document.querySelectorAll(".fn").forEach(el => {
      el.addEventListener("click", () => {
        const target = document.getElementById("fn-" + el.dataset.fn);
        if (target) { target.scrollIntoView({ behavior: "smooth", block: "center" }); target.style.color = "#1c1b18"; setTimeout(() => { target.style.color = ""; }, 1800); }
      });
    });

    // 8. COMMAND SEARCH (⌘K)
    const cmdModal = document.getElementById("cmd-modal");
    const cmdInput = document.getElementById("cmd-input");
    const cmdResults = document.getElementById("cmd-results");

    function renderSearch(q) {
      const s = (q || "").trim().toLowerCase();
      const hits = PEOPLE.filter(p => !s || \`\${p.name} \${p.dates} \${p.place} \${p.relation}\`.toLowerCase().includes(s)).slice(0, 14);
      cmdResults.innerHTML = hits.map(p => \`
        <button type="button" class="cmd-item" data-p="\${p.id}">
          <div><strong>\${p.name}</strong><span>\${p.relation} · \${p.place}</span></div>
          <span style="color:var(--accent);font-weight:600;">\${p.dates}</span>
        </button>\`).join("") || \`<div style="padding:1rem;color:var(--muted);font-size:0.88rem;">Sin resultados para "\${q}"</div>\`;
      cmdResults.querySelectorAll("[data-p]").forEach(b => b.addEventListener("click", () => { cmdModal.hidden = true; openPerson(b.dataset.p); }));
    }

    function openSearch() { cmdModal.hidden = false; cmdInput.value = ""; renderSearch(""); setTimeout(() => cmdInput.focus(), 30); }
    document.getElementById("open-search").addEventListener("click", openSearch);
    cmdInput.addEventListener("input", () => renderSearch(cmdInput.value));
    cmdModal.addEventListener("click", (e) => { if (e.target === cmdModal) cmdModal.hidden = true; });
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
      if (e.key === "Escape") { cmdModal.hidden = true; darkModal.hidden = true; drawer.hidden = true; }
    });

    // INIT
    renderFan(41);
    resetFan();
    renderTimeline("all");
    renderPlaces();
    if (location.hash) switchView(location.hash.replace("#", ""), false);
    window.addEventListener("resize", () => { if (document.getElementById("view-fan").classList.contains("is-active")) resetFan(); });
  </script>
</body>
</html>`;

await Bun.write(join(ROOT, "explorar.html"), html);
const elapsed = (performance.now() - startMs).toFixed(1);
console.log(`✅ Sección aislada explorar.html compilada en ${elapsed} ms (${people.length} personas, ${artifacts.length} documentos, ${places.length} lugares).`);
