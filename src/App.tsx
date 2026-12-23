import { commentPrefix, readComment } from "./commentAuthor";
import { callPublic, type Snapshot } from "./access";
import { useEffect, useRef, useState } from "react";
import { Bell, Check, Mail, X } from "lucide-react";
import {
  db,
  clean,
  today,
  dateLabel,
  sample,
  type Message,
  type Comment,
} from "./data";
function PixelHeart({ small = false }: { small?: boolean }) {
  return (
    <svg
      className={small ? "pixel-heart small" : "pixel-heart"}
      viewBox="0 0 16 14"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M2 0h4v1h1v1h2V1h1V0h4v1h1v1h1v5h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V8H1V7H0V2h1V1h1z"
      />
      <path fill="#ffe9f0" d="M3 2h3v2H3z" />
    </svg>
  );
}
function PixelSparkle({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`pixel-sparkle ${className}`}
      viewBox="0 0 11 11"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill="currentColor"
        d="M5 0h1v3h1v1h1v1h3v1H8v1H7v1H6v3H5V8H4V7H3V6H0V5h3V4h1V3h1z"
      />
      <path fill="#fffdfd" d="M5 4h1v1h1v1H6v1H5V6H4V5h1z" />
    </svg>
  );
}
function PixelFlower() {
  return (
    <svg
      className="pixel-flower"
      viewBox="0 0 13 17"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill="#b6bd95"
        d="M6 9h1v8H6zM3 11h2v1h1v2H4v-1H3zM8 10h3v2H9v1H7v-2h1z"
      />
      <path
        fill="#eab1c8"
        d="M5 0h3v1h1v3h3v1h1v3h-1v1H9v3H8v1H5v-1H4V9H1V8H0V5h1V4h3V1h1z"
      />
      <path fill="#fff3d4" d="M5 4h3v1h1v3H8v1H5V8H4V5h1z" />
    </svg>
  );
}
function PixelPothos() {
  return (
    <svg className="pixel-pothos" viewBox="0 0 36 102"
      aria-hidden="true" focusable="false" shapeRendering="crispEdges">
      <path fill="none" stroke="#647d52" strokeWidth="2"
        d="M18 29V13h-5V7m5 12h7v-8m-7 12H8v8H5v7" />
      <g className="pothos-leaf">
        <path fill="#526b47" d="M5 4h4v2h2V4h4v2h2v6h-2v3h-2v3h-2v-2H8v-3H6v-3H4V6h1z" />
        <path fill="#a1b67b" d="M6 6h3v2h3V6h2v6h-2v3h-2v-3H8V9H6z" />
        <path fill="#d5d49a" d="M7 6h2v3h2v4H9v-3H7z" />
      </g>
      <g className="pothos-leaf">
        <path fill="#526b47" d="M22 9h3v2h2V9h4v2h2v5h-2v3h-2v3h-2v-2h-3v-3h-2v-3h-1v-3h1z" />
        <path fill="#8fa66b" d="M23 11h2v2h3v-2h2v5h-2v3h-2v-3h-2v-3h-1z" />
        <path fill="#d5d49a" d="M24 11h1v3h2v3h-2v-2h-1z" />
      </g>
      <path fill="none" stroke="#647d52" strokeWidth="2"
        d="M24 25h7v22h-3v16h3v16h-3v16" />
      {[{ x: 20, y: 44 }, { x: 25, y: 61 }, { x: 20, y: 79 }].map(({ x, y }) => (
        <g key={y} transform={`translate(${x} ${y})`}>
          <g className="pothos-leaf pothos-trailing-leaf">
            <path fill="#526b47" d="M1 0h3v1h2V0h3v2h1v5H8v3H6v3H4v-2H2V8H1V5H0V2h1z" />
            <path fill="#a1b67b" d="M2 2h2v2h3V2h1v4H6v4H4V7H3V4H2z" />
            <path fill="#d5d49a" d="M2 2h2v3h1v3H4V6H3V4H2z" />
          </g>
        </g>
      ))}
      <path fill="#644333" d="M10 26h18v5h-2v10H12V31h-2z" />
      <path fill="#a56c48" d="M13 30h12v9H13z" />
      <path fill="#c28b61" d="M11 27h16v3H11zM14 31h3v6h-3z" />
      <path fill="#805036" d="M23 31h2v8h-2z" />
      <g className="pothos-leaf">
        <path fill="#526b47" d="M2 28h3v1h2v-1h3v5H8v3H6v3H4v-2H2v-4H1v-4h1z" />
        <path fill="#a1b67b" d="M3 30h2v2h3v1H6v3H4v-3H3z" />
      </g>
    </svg>
  );
}
function PixelIcon({ kind }: { kind: "menu" | "send" }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 16 16"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill="currentColor"
        d={
          kind === "menu"
            ? "M2 3h12v2H2zM2 7h12v2H2zM2 11h12v2H2z"
            : "M2 7h8V3h2v2h2v2h2v2h-2v2h-2v2h-2V9H2z"
        }
      />
    </svg>
  );
}
function CommentText({ body }: { body: string }) {
  const { author, text } = readComment(body);
  return (
    <>
      <strong>{author ?? "Anonym"}</strong>
      <p>{text}</p>
    </>
  );
}

export default function App() {
  const dialogRef = useRef<HTMLElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [modal, setModal] = useState<"settings" | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(db));
  const [comment, setComment] = useState("");
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem("love-comment-name") ?? "";
    } catch {
      return "";
    }
  });
  const [draftName, setDraftName] = useState(name);
  const [nameStatus, setNameStatus] = useState("");
  function saveName(event: React.FormEvent) {
    event.preventDefault();
    const value = clean(draftName);
    try {
      if (value) localStorage.setItem("love-comment-name", value);
      else localStorage.removeItem("love-comment-name");
      setName(value);
      setDraftName(value);
      setNameStatus(value ? "Jméno uloženo." : "Jméno odstraněno.");
    } catch {
      setNameStatus("Jméno se nepodařilo uložit do prohlížeče.");
    }
  }
  function openSettings() {
    setDraftName(name);
    setNameStatus("");
    setModal("settings");
  }
  const prefix = commentPrefix(name);
  const commentLimit = 280 - prefix.length;
  const demo = !db;
  useEffect(() => {
    localStorage.removeItem("love-private-key");
    if (new URLSearchParams(location.hash.slice(1)).has("key"))
      history.replaceState(null, "", location.pathname + location.search);
  }, []);
  async function refresh() {
    if (!db) return;
    const snapshot = await callPublic<Snapshot>("read_public_letter");
    setMessages(snapshot.messages);
    setComments(snapshot.comments);
    setLoadError(false);
  }
  useEffect(() => {
    if (!db) {
      try {
        const saved = localStorage.getItem("love-demo");
        if (saved) {
          const data = JSON.parse(saved);
          setMessages(data.messages);
          setComments(data.comments);
        } else setMessages(sample);
      } catch {
        setMessages(sample);
      }
      return;
    }
  }, []);
  useEffect(() => {
    if (demo && messages.length)
      localStorage.setItem("love-demo", JSON.stringify({ messages, comments }));
  }, [messages, comments, demo]);
  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }
    const load = () =>
      refresh()
        .catch(() => {
          setLoadError(true);
          setMessages([]);
          setComments([]);
          setNotice(
            "Vzkaz se nepodařilo načíst. Zkus to prosím za chvíli.",
          );
        })
        .finally(() => {
          setLoading(false);
        });
    void load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!db) return;
    let cancelled = false;
    let stop = () => {};
    void import("./notifications")
      .then((n) => n.startNotifications())
      .then((cleanup) => {
        if (cancelled) cleanup();
        else stop = cleanup;
      })
      .catch(() =>
        setNotice("Upozornění se nepodařilo obnovit. Zkus je zapnout v menu."),
      );
    return () => {
      cancelled = true;
      stop();
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 6500);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const focusable = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input, textarea, select, [tabindex="0"]',
        ) ?? [],
      );
    const firstInput = dialog?.querySelector<HTMLElement>("input, textarea");
    (firstInput ?? focusable()[0])?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", trap);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [modal]);
  const delivered = messages
    .filter(
      (m): m is Message & { delivery_date: string } =>
        m.delivery_date !== null && m.delivery_date <= today(),
    )
    .sort((a, b) => b.delivery_date.localeCompare(a.delivery_date));
  const current = delivered[0];
  const currentComments = comments.filter((c) => c.message_id === current?.id);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      console.error("Požadavek se nezdařil.");
      setNotice("To se nepovedlo. Zkontroluj připojení a zkus to znovu.");
    } finally {
      setBusy(false);
    }
  }
  async function addComment(e: React.FormEvent) {
    e.preventDefault();
    const body = clean(comment);
    const text = prefix + body;
    if (!body || !current || text.length > 280) return;
    await run(async () => {
      const payload = {
        message_id: current.id,
        user_id: null,
        body: text,
      };
      if (db) {
        await callPublic("add_public_comment", {
          p_message_id: current.id,
          p_body: text,
        });
        await refresh();
      } else
        setComments([
          ...comments,
          {
            ...payload,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
          },
        ]);
      setComment("");
    });
  }
  async function enablePush() {
    if (demo) {
      setNotice("Upozornění budou dostupná po připojení společné schránky.");
      return;
    }
    if (!db) return;
    await run(async () => {
      const { enableNotifications } = await import("./notifications");
      await enableNotifications();
      setNotice("ok, můžeme začít regulovat ceny nájmů a možný počet vlastněných nemovitostí");
    });
  }
  return (
    <div className="app">
      <header className="header">
        <a
          className="brand"
          href={import.meta.env.BASE_URL}
          aria-label="Dnešní vzkaz"
        >
          <PixelHeart small />
        </a>
        <button
          className="icon-button"
          aria-label="Menu"
          onClick={openSettings}
        >
          <PixelIcon kind="menu" />
        </button>
      </header>
      <main>
        {loading ? (
          <div className="empty">Otevírám schránku…</div>
        ) : !demo && loadError ? (
          <section className="login panel">
            <PixelHeart />
            <p>
              Vzkaz se nepodařilo načíst. Zkontroluj připojení.
            </p>
          </section>
        ) : (
          <>
            <div className="layout">
              <section className="main-column">
                {current ? (
                  <>
                    <div className="section-label">
                      <time dateTime={current.delivery_date}>
                        {dateLabel(current.delivery_date)}
                      </time>
                    </div>
                    <article className="letter" aria-labelledby="letter-title">
                      <PixelPothos />
                      <span
                        className="pixel-corner top-left"
                        aria-hidden="true"
                      />
                      <span
                        className="pixel-corner top-right"
                        aria-hidden="true"
                      />
                      <span
                        className="pixel-corner bottom-left"
                        aria-hidden="true"
                      />
                      <span
                        className="pixel-corner bottom-right"
                        aria-hidden="true"
                      />
                      <div className="letter-content">
                        <div className="heart-scene" aria-hidden="true">
                          <PixelSparkle className="sparkle-left" />
                          <PixelHeart />
                          <PixelSparkle className="sparkle-right" />
                          <span className="pixel-mote mote-left" />
                          <span className="pixel-mote mote-right" />
                        </div>
                        <h1 id="letter-title" className="sr-only">
                          {current.title}
                        </h1>
                        <p>{current.body}</p>
                        <div className="pixel-garden" aria-hidden="true">
                          <PixelFlower />
                          <span className="pixel-trail" />
                          <PixelHeart small />
                          <PixelHeart small />
                          <PixelHeart small />
                          <span className="pixel-trail" />
                          <PixelFlower />
                        </div>
                      </div>
                    </article>
                    <section className="comments" aria-label="Komentáře">
                      {currentComments.length > 0 &&
                        currentComments.map((c) => (
                          <div className="comment" key={c.id}>
                            <span className="avatar">
                              <PixelHeart small />
                            </span>
                            <div>
                              <CommentText body={c.body} />
                            </div>
                          </div>
                        ))}
                      <button className="comment-author" type="button" onClick={openSettings}>
                        {name ? `Píšeš jako ${name}` : "Píšeš anonymně · Nastavit jméno"}
                      </button>
                      <form className="comment-form" onSubmit={addComment}>
                        <input
                          aria-label="Komentář"
                          placeholder="napiš mi taky něco :)"
                          value={comment}
                          maxLength={commentLimit}
                          onChange={(e) => setComment(e.target.value)}
                          required
                        />
                        <button
                          aria-label="Odeslat komentář"
                          disabled={busy || !comment.trim() || comment.length > commentLimit}
                        >
                          <PixelIcon kind="send" />
                        </button>
                      </form>
                      {comment.length > commentLimit - 40 && (
                        <span className="private-note">
                          {comment.length} / {commentLimit}
                        </span>
                      )}
                    </section>
                  </>
                ) : (
                  <div className="empty panel waiting-letter">
                    <PixelPothos />
                    <Mail />
                    <h2>{"{letter.text}"}</h2>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>
      {notice && (
        <div role="status" className="toast">
          <Check size={18} />
          {notice}
          <button
            className="icon-button"
            onClick={() => setNotice("")}
            aria-label="Zavřít zprávu"
          >
            <X size={16} />
          </button>
        </div>
      )}
      {modal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="modal panel"
          >
            <button
              className="modal-close icon-button"
              aria-label="Zavřít"
              onClick={() => setModal(null)}
            >
              <X />
            </button>
            <PixelHeart small />
            <form className="comment-name" onSubmit={saveName}>
              <label htmlFor="comment-name">Jméno u komentářů</label>
              <div className="name-field">
                <input
                  id="comment-name"
                  placeholder="Bez jména"
                  maxLength={32}
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    setNameStatus("");
                  }}
                />
                <button className="primary" type="submit">
                  <Check size={16} aria-hidden="true" /> Uložit
                </button>
              </div>
              <p className="setting-note" role="status">
                {nameStatus || "abysme věděli kdo píše komentáře ;)"}
              </p>
            </form>
            <h3>můžeš si mě přidat na plochu ;)</h3>
            <p>
              v prohlížeči vyber - „Přidat na plochu“ nebo „Nainstalovat aplikaci“.
            </p>
            {(
              <button
                className="primary"
                disabled={busy}
                onClick={() => void enablePush()}
              >
                <Bell size={17} /> chci se stát straníkem komunistické strany
              </button>
            )}
            {demo && (
              <p className="setting-note">
                Ukázkový režim: pro sdílení a oznámení připoj Supabase podle
                README projektu.
              </p>
            )}

          </section>
        </div>
      )}
    </div>
  );
}
