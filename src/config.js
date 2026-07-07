// Config por cliente. Para reutilizar este sitio con otra cuenta, alcanza con
// definir VITE_SHEET_ID (y opcionalmente VITE_SHEET_GID) en un archivo .env
// o como variable de entorno en el paso de build — ver .env.example.
export const SHEET_ID =
  import.meta.env.VITE_SHEET_ID || "1-gnRM1PcolscA8SCZRqoazq-VwUYeNcxm5Wij-M5Rks";

export const SHEET_GID = import.meta.env.VITE_SHEET_GID || "0";

export const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${SHEET_GID}`;

export const CLIENT_NAME = import.meta.env.VITE_CLIENT_NAME || "Laconique";
