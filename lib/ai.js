import Anthropic from "@anthropic-ai/sdk";

/**
 * KI-Anbieter für Assistent, Mailvorschläge, Diktat und Zusammenfassungen.
 *
 * Reihenfolge: zuerst OpenAI (OPENAI_API_KEY). Ist das Guthaben aufgebraucht, der Schlüssel ungültig oder
 * OpenAI nicht erreichbar, übernimmt Claude (ANTHROPIC_API_KEY). Mit AI_PROVIDER=claude wird OpenAI ganz
 * übersprungen. Nach „Guthaben aufgebraucht“ fragt die App OpenAI eine Stunde lang nicht mehr.
 * Modelle: OPENAI_MODEL (Standard gpt-5.4-mini), ANTHROPIC_MODEL (Standard claude-opus-5-5).
 */

export const openaiModel = () => process.env.OPENAI_MODEL || "gpt-5.4-mini";
export const claudeModel = () => process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
export const hasOpenAI = () => !!process.env.OPENAI_API_KEY;
export const hasClaude = () => !!process.env.ANTHROPIC_API_KEY;
export const aiReady = () => hasOpenAI() || hasClaude();

let openaiLeerBis = 0;
/** Soll diese Anfrage zuerst an OpenAI gehen? */
export function preferOpenAI() {
  if ((process.env.AI_PROVIDER || "").toLowerCase() === "claude" && hasClaude()) return false;
  return hasOpenAI() && (Date.now() > openaiLeerBis || !hasClaude());
}

/** Fehler von OpenAI mit Angabe, ob Claude einspringen soll. */
export class OpenAIError extends Error {
  constructor(message, { status = 0, quota = false } = {}) {
    super(message);
    this.status = status;
    this.quota = quota;
  }
  get switchable() { return this.quota || this.status === 401 || this.status === 403 || this.status === 429 || this.status >= 500 || this.status === 0; }
}

/** Wertet eine fehlgeschlagene OpenAI-Antwort aus (wirft immer). */
export function openaiFail(r, j) {
  const code = String(j?.error?.code || j?.error?.type || "");
  const quota = r.status === 429 && /quota|billing/.test(code);
  if (quota) openaiLeerBis = Date.now() + 3600e3;
  const msg = r.status === 401 ? "Der OpenAI-Schlüssel ist ungültig."
    : quota ? "Das OpenAI-Guthaben ist aufgebraucht."
    : r.status === 429 ? "OpenAI ist gerade ausgelastet – bitte gleich nochmal."
    : "OpenAI meldet: " + String(j?.error?.message || r.status).slice(0, 200);
  throw new OpenAIError(msg, { status: r.status, quota });
}

const outputText = (out) => (out || []).filter((o) => o.type === "message").flatMap((o) => o.content || [])
  .filter((c) => c.type === "output_text").map((c) => c.text).join("").trim();

async function openaiCall(body, timeoutMs) {
  let r;
  try {
    r = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ model: openaiModel(), store: false, ...body }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    throw new OpenAIError(e?.name === "TimeoutError" ? "OpenAI hat zu lange gebraucht." : "OpenAI ist nicht erreichbar.");
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) openaiFail(r, j);
  return j;
}

/* ---------------------------------- Claude ---------------------------------- */

let client = null;
const claude = () => (client ||= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 55_000 }));

/** Modelle, die serverseitig auf ein anderes Modell ausweichen, wenn sie eine Anfrage ablehnen. */
const HAS_FALLBACK = /^claude-(opus-5|fable-5|sonnet-5-5)/;

/** Ein Aufruf an Claude über die Messages-API; wirft verständliche deutsche Fehler. */
export async function claudeCall({ system, messages, tools, format, maxTokens = 16000, effort = "low" }) {
  const model = claudeModel();
  const params = {
    model, max_tokens: maxTokens, system, messages,
    output_config: { effort, ...(format ? { format: { type: "json_schema", schema: format } } : {}) },
    ...(tools?.length ? { tools } : {}),
  };
  if (HAS_FALLBACK.test(model)) Object.assign(params, { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" });
  let r;
  try {
    r = await claude().beta.messages.create(params);
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new Error("Der Claude-Schlüssel ist ungültig.");
    if (e instanceof Anthropic.PaymentRequiredError) throw new Error("Das Claude-Guthaben ist aufgebraucht.");
    if (e instanceof Anthropic.RateLimitError) throw new Error("Claude ist gerade ausgelastet – bitte gleich nochmal.");
    if (e instanceof Anthropic.APIConnectionTimeoutError) throw new Error("Claude hat zu lange gebraucht.");
    if (e instanceof Anthropic.APIError) throw new Error("Claude meldet: " + String(e.message || e.status).slice(0, 200));
    throw e;
  }
  if (r.stop_reason === "refusal") throw new Error("Claude hat die Anfrage abgelehnt.");
  return r;
}

const claudeText = (r) => r.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();

/* --------------------------- gemeinsame Einstiege --------------------------- */

/**
 * Freier Text (z. B. Mailentwurf). onUsage(model, usage) protokolliert den Verbrauch.
 * Gibt { text, model } zurück.
 */
export async function aiText({ instructions, input, maxTokens = 1500, timeoutMs = 45000, onUsage }) {
  if (!aiReady()) throw new Error("Keine KI eingerichtet (OPENAI_API_KEY oder ANTHROPIC_API_KEY fehlt).");
  if (preferOpenAI()) {
    try {
      const j = await openaiCall({ input: [{ role: "developer", content: instructions }, { role: "user", content: input }], max_output_tokens: maxTokens, reasoning: { effort: "low" } }, timeoutMs);
      await onUsage?.(openaiModel(), j.usage);
      return { text: outputText(j.output), model: openaiModel() };
    } catch (e) {
      if (!(e instanceof OpenAIError) || !e.switchable || !hasClaude()) throw e;
    }
  }
  const r = await claudeCall({ system: instructions, messages: [{ role: "user", content: input }] });
  await onUsage?.(claudeModel(), r.usage);
  return { text: claudeText(r), model: claudeModel() };
}

/** Antwort als JSON nach Schema (z. B. Entscheidungszusammenfassung). */
export async function aiJson({ instructions, input, schema, name = "antwort", timeoutMs = 90000, onUsage }) {
  if (!aiReady()) throw new Error("Keine KI eingerichtet (OPENAI_API_KEY oder ANTHROPIC_API_KEY fehlt).");
  if (preferOpenAI()) {
    try {
      const model = process.env.OPENAI_JUDIKATUR_MODEL || openaiModel();
      const j = await openaiCall({ model, instructions, input, text: { format: { type: "json_schema", name, schema, strict: true } } }, timeoutMs);
      await onUsage?.(model, j.usage);
      const out = j.output_text || outputText(j.output);
      if (!out) throw new Error("OpenAI: leere Antwort");
      return JSON.parse(out);
    } catch (e) {
      if (!(e instanceof OpenAIError) || !e.switchable || !hasClaude()) throw e;
    }
  }
  const r = await claudeCall({ system: instructions, messages: [{ role: "user", content: input }], format: schema });
  await onUsage?.(claudeModel(), r.usage);
  const out = claudeText(r);
  if (!out) throw new Error("Claude: leere Antwort");
  return JSON.parse(out);
}

/**
 * Werkzeug-Schleife mit Claude (Assistent). tools im OpenAI-Format {name, description, parameters}
 * werden umgewandelt; runTool(name, args) führt ein Werkzeug aus.
 */
export async function claudeTools({ system, messages, tools, runTool, rounds = 6, onUsage }) {
  const ctools = tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters }));
  const msgs = [...messages];
  for (let i = 0; i < rounds; i++) {
    const r = await claudeCall({ system, messages: msgs, tools: ctools, maxTokens: 8000 });
    await onUsage?.(claudeModel(), r.usage);
    const calls = r.content.filter((b) => b.type === "tool_use");
    if (r.stop_reason !== "tool_use" || !calls.length) return claudeText(r) || "(keine Antwort)";
    msgs.push({ role: "assistant", content: r.content });
    const results = [];
    for (const c of calls) {
      let out;
      try { out = await runTool(c.name, c.input || {}); } catch (e) { out = { fehler: String(e?.message || e) }; }
      results.push({ type: "tool_result", tool_use_id: c.id, content: JSON.stringify(out).slice(0, 30000) });
    }
    msgs.push({ role: "user", content: results });
  }
  return "Das war mir zu viel auf einmal – bitte teil den Auftrag auf.";
}
