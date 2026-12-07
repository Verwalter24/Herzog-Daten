import { headers } from "next/headers";
import { redirect as go } from "next/navigation";
import { getUser, configStatus } from "@/lib/session";

export const dynamic = "force-dynamic";

function Check({ ok, children }) {
  return (
    <li className={ok ? "ok" : "todo"}>
      <span aria-hidden="true">{ok ? "✓" : "○"}</span>
      <div>{children}</div>
    </li>
  );
}

export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const cfg = configStatus();
  const user = cfg.secret ? await getUser() : null;
  if (user) go("/datenbank");

  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "";
  const proto = h.get("x-forwarded-proto") || "https";
  const redirect = (process.env.APP_URL || `${proto}://${host}`).replace(/\/$/, "") + "/api/auth/callback";
  const fehler = typeof sp?.fehler === "string" ? sp.fehler.slice(0, 300) : "";
  const ready = cfg.ms && cfg.db && cfg.secret && cfg.allowed;

  return (
    <main className="login">
      <div className="logo big"><b>H</b>HERZOG DATEN</div>
      <h1>{ready ? "Willkommen, Ferhat." : "Herzog Daten einrichten."}</h1>
      {fehler && <p className="warn box">{fehler}</p>}
      {ready ? (
        <>
          <p className="sub">Melde dich mit deinem Microsoft-Konto an.</p>
          <a className="btn pri wide" href="/api/auth/login">Mit Microsoft anmelden</a>
        </>
      ) : (
        <>
          <p className="sub">Diese Einstellungen fehlen noch im Vercel-Projekt (Settings → Environment Variables), danach neu bereitstellen.</p>
          <ul className="checks">
            <Check ok={cfg.ms}>Microsoft-App: <code>MS_CLIENT_ID</code> und <code>MS_CLIENT_SECRET</code>. Weiterleitungs-URI für die App-Registrierung: <code className="copy">{redirect}</code></Check>
            <Check ok={cfg.db}>Datenbank: unter Storage eine Neon-Datenbank anlegen und mit dem Projekt verbinden (<code>DATABASE_URL</code>).</Check>
            <Check ok={cfg.secret}>Sitzungsschlüssel: <code>SESSION_SECRET</code></Check>
            <Check ok={cfg.allowed}>Freigegebene Adresse: <code>ALLOWED_EMAILS</code></Check>
            <Check ok={cfg.ai}>Optional, für Zusammenfassungen: <code>OPENAI_API_KEY</code> und/oder <code>ANTHROPIC_API_KEY</code></Check>
          </ul>
        </>
      )}
    </main>
  );
}
