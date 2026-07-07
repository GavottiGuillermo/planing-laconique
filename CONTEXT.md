# CONTEXT.md — Calendario de contenido Laconique

## Qué es esto
Sitio web para que los clientes de la Community Manager (dueños de cuenta,
ej. Laconique) vean su calendario de contenido de forma linda, sin tener
que entrar a la planilla de Google Sheets original (que es fea y expone
info interna: dropdowns, responsables, columnas de trabajo).

La CM sigue trabajando 100% en su Google Sheet de siempre. El sitio solo
**lee** esos datos y los muestra como una galería de tarjetas por día
(imagen, copy, estado, formato, objetivo). Nunca escribe en la planilla.

## Estado actual
Existe un prototipo funcional como React Artifact de Claude
(`laconique-calendario.jsx`), pero con los datos **hardcodeados a mano**
(snapshot manual leído el 6 de julio de 2026), porque el sandbox donde
corren los Artifacts de Claude no permite hacer llamadas HTTP a internet
(ni `fetch` directo a Google, ni JSONP, ni pasando por un proxy CORS —
los tres intentos fallaron por eso, no por permisos de la planilla).

**Objetivo de esta sesión con Claude Code:** sacar el proyecto del
sandbox de Artifacts y llevarlo a un sitio real (GitHub Pages, gratis),
donde SÍ se pueda leer la planilla en vivo sin intervención manual.

## Fuente de datos
- Google Sheet: `Plani Laconique 2026`
- ID: `1-gnRM1PcolscA8SCZRqoazq-VwUYeNcxm5Wij-M5Rks`
- Pestaña relevante: gid=0
- Permisos: "Cualquiera con el enlace puede ver" (ya configurado)
- Estructura de la planilla (columnas A→I aprox.):
  - A: agrupador de semana ("Semana 1", "Semana 2"…) y día ("Lunes 6",
    "Martes 7"…), con celdas combinadas verticalmente
  - B: Tipo de contenido (ej. "Fotos")
  - C: Responsable
  - D: Estado ("Publicado", "Comenzado", etc.)
  - E: Objetivo ("Ventas", "Engagement")
  - F: Formato ("Feed", "Historia")
  - G: Imágenes (link de Google Drive, a veces varias por celda)
  - H: Texto de Diseño (usado sobre todo en historias/encuestas)
  - I: Copy + Hashtags
- Puede haber más de un post por día (varias filas bajo el mismo día).
- Hay días/semanas totalmente vacíos (todavía no planificados) — no
  deben mostrarse como tarjetas vacías.

## Cómo leer la planilla en vivo desde un sitio real (fuera del sandbox)
A diferencia del Artifact, un sitio en GitHub Pages corre en el navegador
del cliente sin restricciones de red del lado de Anthropic, así que
alguna de estas opciones debería funcionar directo:

1. **CSV export + fetch directo** (probar primero, es lo más simple):
   `https://docs.google.com/spreadsheets/d/{ID}/export?format=csv&gid=0`
2. Si Google bloquea CORS igual desde un dominio externo, usar
   `opensheet.elk.sh`: `https://opensheet.elk.sh/{ID}/{nombre_o_indice_hoja}`
   (pensado justo para esto, devuelve JSON con headers de la primera fila
   como claves — ojo que la planilla tiene headers "en el medio", no en
   fila 1, así que puede requerir ajustar el parseo o pedir a la CM que
   agregue una fila 1 de headers técnica oculta).
3. Alternativa: Google Sheets API v4 con API key restringida por dominio
   (más prolijo pero requiere crear un proyecto en Google Cloud Console).

## Imágenes
Los links son de Google Drive (`/file/d/{ID}/view` o carpetas
`/drive/folders/{ID}`). Para mostrarlas como miniatura sin descargar nada:
`https://drive.google.com/thumbnail?id={ID}&sz=w900`
Requiere que cada archivo esté compartido públicamente (no solo la
planilla). Los links de carpeta no sirven para thumbnail directo — hay
que resolver el archivo puntual dentro, o pedirle a la CM que enlace el
archivo específico en vez de la carpeta.

## Diseño / estilo ya definido
- Fuentes: Cormorant Garamond (títulos, editorial) + Jost (cuerpo, fina)
- Paleta: fondo crema `#FAF8F4`, texto `#1C1A17`, acento uva `#6B4E71`
- Layout: agrupado por semana → día → grid de tarjetas de post
- Estado con badge de color: Publicado (verde suave), Comenzado (mostaza
  suave), Programado (lila), Pendiente (gris)
- Todo el CSS está inline en el componente (no hay archivo .css aparte)

## Archivo de referencia
El prototipo completo (con datos de ejemplo reales de Semana 1 y 2) está
en este proyecto como `laconique-calendario.jsx`. Sirve como base de
diseño y estructura de componentes (`PostCard`, `DaySection`, etc.) para
portar a un proyecto Vite/React real.

## Tareas pendientes para esta sesión
1. Armar proyecto Vite + React nuevo, portando el diseño del .jsx.
2. Implementar la lectura en vivo de la planilla (opción 1 o 2 de arriba).
3. Parsear correctamente la estructura semana→día→posts (celdas
   combinadas, múltiples posts por día, días vacíos).
4. Deploy a GitHub Pages.
5. (Opcional) Dar de alta un dominio propio o subdominio si la CM
   termina usando esto con varios clientes, no solo Laconique.

## Restricciones importantes
- **Nunca** debe haber escritura hacia el Google Sheet, solo lectura.
- El sitio es para el cliente final (dueño de la cuenta), tiene que verse
  profesional y simple — nada de dropdowns ni columnas técnicas visibles.
- Si en el futuro hay más de una cuenta/cliente, pensar en que cada uno
  tenga su propio Sheet ID configurable (variable de entorno o config
  por cliente), no hardcodear un solo ID para siempre.
