"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { STRINGS, errorText, pickLang } from "../lib/i18n.js";

const noop = () => () => {};
const subscribeLang = noop;

/** The saved language choice, or the browser language when there is none. */
function readLang() {
  let saved = null;
  try {
    saved = localStorage.getItem("lang");
  } catch {}
  return pickLang(saved, navigator.language);
}

function Verdict({ ok }) {
  return <span className={ok ? "pass" : "fail"}>{ok ? "PASS" : "FAIL"}</span>;
}

function download(bundle) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: bundle.receipt.receipt_id + ".json" });
  a.click();
  URL.revokeObjectURL(url);
}

function Receipt({ reply, s }) {
  const r = reply.receipt;
  return (
    <div className="receipt">
      <dl>
        <dt>{s.receipt}</dt>
        <dd>{reply.receiptId}</dd>
        <dt>{s.model}</dt>
        <dd>{r.model_id}</dd>
        <dt>{s.issued}</dt>
        <dd>{r.issued_at}</dd>
        <dt>{s.logChain}</dt>
        <dd>{r.log_chain}</dd>
        {Object.entries(reply.levels).map(([name, ok]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <Verdict ok={ok} />
            </dd>
          </div>
        ))}
        <dt>{s.receiptCheck}</dt>
        <dd>
          <Verdict ok={reply.verified} />
        </dd>
      </dl>
      {reply.errors.map((e) => (
        <p key={e} className="error">
          {e}
        </p>
      ))}
      <button type="button" onClick={() => download(reply.bundle)}>
        {s.download}
      </button>
    </div>
  );
}

export default function Home() {
  // null until the user picks a language; before that, the saved choice or the browser language.
  const [chosen, setChosen] = useState(null);
  const auto = useSyncExternalStore(subscribeLang, readLang, () => "en");
  const lang = chosen ?? auto;
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const s = STRINGS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = s.title;
  }, [lang, s.title]);

  function chooseLang(next) {
    setChosen(next);
    try {
      localStorage.setItem("lang", next);
    } catch {}
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!question.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.code ? { code: data.code } : { message: data.error || res.statusText });
        return;
      }
      setTurns((t) => [...t, { question, reply: data }]);
      setQuestion("");
    } catch {
      setError({ code: "network" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <div className="lang" role="group" aria-label={s.language}>
        {["en", "vi"].map((l) => (
          <button key={l} type="button" onClick={() => chooseLang(l)} aria-pressed={lang === l}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>
      <h1>{s.heading}</h1>
      <p>{s.intro}</p>
      <form onSubmit={onSubmit}>
        <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={s.placeholder} />
        <button type="submit" disabled={busy}>
          {busy ? s.asking : s.ask}
        </button>
      </form>
      {error && <p className="error">{error.code ? errorText(lang, error.code) : error.message}</p>}
      {turns.map(({ question: q, reply }) => (
        <div className="turn" key={reply.receiptId}>
          <p className="q">{q}</p>
          <p>{reply.answer}</p>
          <Receipt reply={reply} s={s} />
        </div>
      ))}
    </main>
  );
}
