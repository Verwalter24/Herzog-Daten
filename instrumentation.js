/**
 * Läuft einmal beim Serverstart. Ergänzt jede Anfrage an das Sprachmodell um den
 * aktuellen App-Namen (lib/brand.js), damit sich der Chat-Assistent richtig nennt.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || globalThis.__brandFetch) return;
  const { getName, brandPrompt } = await import("./lib/brand.js");
  const orig = globalThis.fetch;
  const LLM = /api\.openai\.com|api\.anthropic\.com|openai\.azure\.com|generativelanguage\.googleapis\.com|api\.mistral\.ai/;

  const patchParts = (c, name) =>
    typeof c === "string" ? brandPrompt(c, name)
      : Array.isArray(c) ? c.map((p, i) => (i === 0 && p && typeof p.text === "string" ? { ...p, text: brandPrompt(p.text, name) } : p))
        : c;

  const rewrite = (body, name) => {
    let done = false;
    if (typeof body.instructions === "string") { body.instructions = brandPrompt(body.instructions, name); done = true; }
    if (body.system !== undefined) { body.system = patchParts(body.system, name); done = true; }
    for (const key of ["messages", "input"]) {
      if (!Array.isArray(body[key])) continue;
      for (const m of body[key]) {
        if (m && (m.role === "system" || m.role === "developer")) { m.content = patchParts(m.content, name); done = true; break; }
      }
    }
    if (!done && Array.isArray(body.messages)) { body.messages.unshift({ role: "system", content: brandPrompt("", name) }); done = true; }
    return done;
  };

  globalThis.fetch = async function brandFetch(input, init) {
    try {
      const url = typeof input === "string" ? input : input?.url || String(input);
      if (LLM.test(url) && init && typeof init.body === "string" && init.body.startsWith("{")) {
        const body = JSON.parse(init.body);
        if (rewrite(body, await getName())) init = { ...init, body: JSON.stringify(body) };
      }
    } catch { /* im Zweifel Anfrage unverändert senden */ }
    return orig(input, init);
  };
  globalThis.__brandFetch = true;
}
