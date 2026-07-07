import { useCallback, useEffect, useState } from "react";
import { CLIENT_NAME } from "./config";
import { fetchWeeks } from "./parseSheet";

// ── Helpers ───────────────────────────────────────────────────────────────
function driveThumb(url) {
  if (!url) return null;
  const m = url.match(/\/d\/([\w-]{20,})/) || url.match(/[?&]id=([\w-]{20,})/);
  return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w900` : null;
}

const STATUS_STYLES = {
  publicado: { bg: "#EDF2E7", fg: "#4E6B3F", dot: "#6E8B58", label: "Publicado" },
  comenzado: { bg: "#F7EEDD", fg: "#8A6320", dot: "#C08A3E", label: "En proceso" },
  programado: { bg: "#EAE6F0", fg: "#5A4763", dot: "#8B77A0", label: "Programado" },
  default: { bg: "#EFECE6", fg: "#7A756C", dot: "#B0AAA0", label: "Pendiente" },
};

function statusStyle(estado) {
  const k = (estado || "").trim().toLowerCase();
  if (k.startsWith("public")) return STATUS_STYLES.publicado;
  if (k.startsWith("comenz")) return STATUS_STYLES.comenzado;
  if (k.startsWith("program")) return STATUS_STYLES.programado;
  return { ...STATUS_STYLES.default, label: estado?.trim() || "Pendiente" };
}

function formatUpdated(date) {
  return date.toLocaleString("es-AR", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ── Componentes ───────────────────────────────────────────────────────────
function PostImage({ url, alt }) {
  const [failed, setFailed] = useState(false);
  const thumb = driveThumb(url);
  if (!thumb || failed) {
    return (
      <div className="ph">
        <span>{(alt || "L")[0].toUpperCase()}</span>
      </div>
    );
  }
  return <img src={thumb} alt={alt || "Contenido"} loading="lazy" onError={() => setFailed(true)} />;
}

function PostCard({ post }) {
  const [open, setOpen] = useState(false);
  const st = statusStyle(post.estado);
  const copyFull = [post.copy, post.diseno].filter(Boolean).join("\n\n");
  const isLong = copyFull.length > 140;

  return (
    <article className="card">
      <div className="card-img">
        <PostImage url={post.imagen} alt={post.tipo || CLIENT_NAME} />
        <span className="badge" style={{ background: st.bg, color: st.fg }}>
          <i style={{ background: st.dot }} />
          {st.label}
        </span>
      </div>
      <div className="card-body">
        <div className="meta">
          {post.formato && <span className="tag">{post.formato}</span>}
          {post.objetivo && <span className="tag tag-soft">{post.objetivo}</span>}
          {post.tipo && <span className="tag tag-soft">{post.tipo}</span>}
        </div>
        {copyFull ? (
          <>
            <p className={`copy ${open ? "open" : ""}`}>{copyFull}</p>
            {isLong && (
              <button className="more" onClick={() => setOpen(!open)}>
                {open ? "Ver menos" : "Ver texto completo"}
              </button>
            )}
          </>
        ) : (
          <p className="copy muted">Texto en preparación</p>
        )}
      </div>
    </article>
  );
}

function DaySection({ day }) {
  const m = day.name.match(/^([A-Za-zÁÉÍÓÚáéíóúÑñ]+)\s*(\d+)?/);
  const dayName = m ? m[1] : day.name;
  const dayNum = m && m[2] ? m[2] : "";
  return (
    <section className="day">
      <div className="day-head">
        <span className="day-num">{dayNum || "·"}</span>
        <span className="day-name">{dayName}</span>
      </div>
      <div className="day-grid">
        {day.posts.map((p, i) => (
          <PostCard key={i} post={p} />
        ))}
      </div>
    </section>
  );
}

// ── App ───────────────────────────────────────────────────────────────────
export default function App() {
  const [weeks, setWeeks] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [error, setError] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = useCallback(async () => {
    setStatus("loading");
    setError(null);
    try {
      const data = await fetchWeeks();
      setWeeks(data);
      setUpdatedAt(new Date());
      setStatus("ready");
    } catch (err) {
      setError(err.message || "Error desconocido");
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="wrap">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Jost:wght@300;400;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }
        .wrap {
          min-height: 100vh;
          background: #FAF8F4;
          color: #1C1A17;
          font-family: 'Jost', sans-serif;
          font-weight: 300;
          -webkit-font-smoothing: antialiased;
        }
        .inner { max-width: 1080px; margin: 0 auto; padding: 0 24px 96px; }

        header.hero {
          padding: 64px 0 40px;
          border-bottom: 1px solid #E5E0D6;
          display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px;
          justify-content: space-between;
        }
        .brand h1 {
          font-family: 'Cormorant Garamond', serif;
          font-weight: 600;
          font-size: clamp(40px, 7vw, 64px);
          letter-spacing: 0.16em;
          text-transform: uppercase;
          line-height: 1;
        }
        .brand p {
          margin-top: 10px;
          font-size: 13px;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: #8A8378;
        }
        .actions { display: flex; align-items: center; gap: 14px; padding-bottom: 6px; }
        .updated { font-size: 12px; color: #A39C90; letter-spacing: 0.05em; }
        .refresh {
          font-family: 'Jost', sans-serif;
          font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase;
          background: none; border: 1px solid #C9C2B6; color: #4A453D;
          padding: 9px 18px; border-radius: 999px; cursor: pointer;
          transition: border-color .2s, color .2s;
        }
        .refresh:hover { border-color: #6B4E71; color: #6B4E71; }
        .refresh:focus-visible { outline: 2px solid #6B4E71; outline-offset: 2px; }
        .refresh:disabled { opacity: .5; cursor: default; }

        .week { margin-top: 56px; }
        .week-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 26px; font-weight: 500; font-style: italic;
          color: #6B4E71;
          display: flex; align-items: center; gap: 18px;
        }
        .week-title::after { content: ""; flex: 1; height: 1px; background: #E5E0D6; }

        .day { display: flex; gap: 28px; margin-top: 36px; }
        .day-head {
          flex: 0 0 72px; text-align: right;
          display: flex; flex-direction: column; align-items: flex-end;
          position: sticky; top: 16px; align-self: flex-start;
        }
        .day-num {
          font-family: 'Cormorant Garamond', serif;
          font-size: 52px; font-weight: 500; line-height: 1; color: #1C1A17;
        }
        .day-name {
          font-size: 11px; letter-spacing: 0.24em; text-transform: uppercase;
          color: #8A8378; margin-top: 6px;
        }
        .day-grid {
          flex: 1; display: grid; gap: 20px;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        }

        .card {
          background: #FFFFFF;
          border: 1px solid #ECE7DD;
          border-radius: 4px;
          overflow: hidden;
          display: flex; flex-direction: column;
          transition: box-shadow .25s ease, transform .25s ease;
        }
        .card:hover { box-shadow: 0 10px 28px rgba(28,26,23,.08); transform: translateY(-2px); }
        @media (prefers-reduced-motion: reduce) {
          .card, .card:hover { transition: none; transform: none; }
        }

        .card-img { position: relative; aspect-ratio: 4 / 5; background: #F1EDE5; }
        .card-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .ph {
          width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
          font-family: 'Cormorant Garamond', serif;
          font-size: 64px; color: #D8D1C4; font-style: italic;
        }
        .badge {
          position: absolute; top: 10px; left: 10px;
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 11px; font-weight: 500; letter-spacing: 0.08em;
          padding: 5px 11px; border-radius: 999px;
        }
        .badge i { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }

        .card-body { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
        .meta { display: flex; flex-wrap: wrap; gap: 6px; }
        .tag {
          font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase;
          border: 1px solid #6B4E71; color: #6B4E71;
          padding: 3px 9px; border-radius: 999px;
        }
        .tag-soft { border-color: #DED8CC; color: #8A8378; }

        .copy {
          font-size: 14px; line-height: 1.55; color: #3C382F;
          white-space: pre-line;
          display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .copy.open { display: block; -webkit-line-clamp: unset; overflow: visible; }
        .copy.muted { color: #B0AAA0; font-style: italic; }
        .more {
          align-self: flex-start;
          background: none; border: none; cursor: pointer;
          font-family: 'Jost', sans-serif;
          font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase;
          color: #6B4E71; padding: 0; border-bottom: 1px solid #6B4E71;
        }
        .more:focus-visible { outline: 2px solid #6B4E71; outline-offset: 2px; }

        .state {
          margin-top: 96px; text-align: center; color: #8A8378;
          font-size: 15px; line-height: 1.6;
        }
        .state .spin {
          width: 26px; height: 26px; margin: 0 auto 18px;
          border: 2px solid #E5E0D6; border-top-color: #6B4E71;
          border-radius: 50%; animation: sp 0.9s linear infinite;
        }
        @keyframes sp { to { transform: rotate(360deg); } }
        .state button { margin-top: 18px; }

        footer {
          margin-top: 88px; padding-top: 24px;
          border-top: 1px solid #E5E0D6;
          font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase;
          color: #B0AAA0; text-align: center;
        }

        @media (max-width: 640px) {
          .day { flex-direction: column; gap: 12px; }
          .day-head { flex-direction: row; align-items: baseline; gap: 10px; position: static; text-align: left; }
          .day-num { font-size: 36px; }
        }
      `}</style>

      <div className="inner">
        <header className="hero">
          <div className="brand">
            <h1>{CLIENT_NAME}</h1>
            <p>Calendario de contenido · 2026</p>
          </div>
          <div className="actions">
            {updatedAt && <span className="updated">Actualizado {formatUpdated(updatedAt)}</span>}
            <button className="refresh" onClick={load} disabled={status === "loading"}>
              {status === "loading" ? "Actualizando…" : "Actualizar"}
            </button>
          </div>
        </header>

        {status === "loading" && !weeks && (
          <div className="state">
            <div className="spin" />
            Cargando el calendario…
          </div>
        )}

        {status === "error" && (
          <div className="state">
            No se pudo leer la planilla.
            <br />
            {error}
            <br />
            <button className="refresh" onClick={load}>
              Reintentar
            </button>
          </div>
        )}

        {status === "ready" && weeks && weeks.length === 0 && (
          <div className="state">Todavía no hay contenido planificado.</div>
        )}

        {weeks &&
          weeks.map((w, i) => (
            <section className="week" key={i}>
              <h2 className="week-title">{w.name}</h2>
              {w.days.map((d, j) => (
                <DaySection key={j} day={d} />
              ))}
            </section>
          ))}

        <footer>Vista de solo lectura · Se actualiza a pedido</footer>
      </div>
    </div>
  );
}
