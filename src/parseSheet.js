import Papa from "papaparse";
import { CSV_URL } from "./config";

// ── Estructura real de la planilla "Plani Laconique 2026" ──────────────────
// Fila de encabezado de semana:  A=Semana N, B="Tipo de contenido", C=Responsable,
//   D=Estado, E=Objetivo, I=Copy + Hashtags (F,G,H vacíos)
// Fila siguiente (sub-encabezado): F=Formato, G=Imagenes, H=Texto de Diseño
// Filas de día: A=nombre del día (solo en la primera fila de ese día, celda
//   combinada), B..I = datos del post. Puede haber varias filas de post bajo
//   el mismo día, y filas "de continuación" que solo completan G/H/I de un
//   post ya empezado (typicamente imágenes extra).
const COL = {
  DAY: 0,
  TIPO: 1,
  RESPONSABLE: 2,
  ESTADO: 3,
  OBJETIVO: 4,
  FORMATO: 5,
  IMAGEN: 6,
  DISENO: 7,
  COPY: 8,
};

const WEEK_HEADER_MARKER = "Tipo de contenido";

function cell(row, idx) {
  return (row[idx] ?? "").toString().trim();
}

export function parseWeeksFromRows(rows) {
  const weeks = [];
  let i = 0;

  while (i < rows.length) {
    if (cell(rows[i], COL.TIPO) !== WEEK_HEADER_MARKER) {
      i++;
      continue;
    }

    const weekName = cell(rows[i], COL.DAY);
    i += 2; // salta la fila de encabezado de semana + la de sub-encabezado (Formato/Imagenes/Texto de Diseño)

    const days = [];
    let currentDay = null;

    while (i < rows.length && cell(rows[i], COL.TIPO) !== WEEK_HEADER_MARKER) {
      const row = rows[i];
      const dayNameRaw = cell(row, COL.DAY);
      const tipo = cell(row, COL.TIPO);
      const responsable = cell(row, COL.RESPONSABLE);
      const estado = cell(row, COL.ESTADO);
      const objetivo = cell(row, COL.OBJETIVO);
      const formato = cell(row, COL.FORMATO);
      const imagen = cell(row, COL.IMAGEN);
      const diseno = cell(row, COL.DISENO);
      const copy = cell(row, COL.COPY);

      if (dayNameRaw) {
        currentDay = { name: dayNameRaw, posts: [] };
        days.push(currentDay);
      }

      // Un post nuevo se identifica por tener Tipo o Estado cargado. Filas
      // que solo traen imagen/diseño/copy (sin tipo ni estado) son
      // continuación del post anterior dentro del mismo día.
      const isPost = Boolean(tipo || estado);

      if (isPost && currentDay) {
        currentDay.posts.push({ tipo, responsable, estado, objetivo, formato, imagen, diseno, copy });
      } else if (currentDay?.posts.length && (imagen || diseno || copy)) {
        const last = currentDay.posts[currentDay.posts.length - 1];
        if (imagen) last.imagen = [last.imagen, imagen].filter(Boolean).join("\n");
        if (diseno) last.diseno = [last.diseno, diseno].filter(Boolean).join(" · ");
        if (copy) last.copy = [last.copy, copy].filter(Boolean).join("\n\n");
      }

      i++;
    }

    const realDays = days.filter((d) => d.posts.length > 0);
    if (realDays.length > 0) {
      weeks.push({ name: weekName, days: realDays });
    }
  }

  return weeks;
}

export async function fetchWeeks() {
  const res = await fetch(CSV_URL, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`No se pudo leer la planilla (HTTP ${res.status})`);
  }
  const csvText = await res.text();
  const { data } = Papa.parse(csvText, { skipEmptyLines: false });
  return parseWeeksFromRows(data);
}
