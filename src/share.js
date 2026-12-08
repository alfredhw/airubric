// Share links: the whole evaluation lives in the URL fragment (#eval=...).
// Browsers never send the fragment to the server, so nothing is stored anywhere;
// whoever has the link has the data. Notes are compressed (deflate) to keep
// links short; the leading character records the encoding so either decodes.
//   "z" + base64url(deflate-raw(json))   — normal
//   "j" + base64url(json)                — fallback if CompressionStream is missing

import { RUBRIC_VERSION } from "./data/rubric.js";

const KEY = "eval=";

/** Compact payload in the same shape scoring.parseImport() validates. */
function payloadFor({ toolName, answers, notes, scenarioId, multipliers, checklist }) {
  const p = { rubric: "airubric", rubricVersion: RUBRIC_VERSION, answers: { ...answers } };
  if (toolName) p.toolName = toolName;
  if (scenarioId) p.scenarioId = scenarioId;
  if (multipliers) p.multipliers = multipliers;
  const n = Object.fromEntries(Object.entries(notes || {}).filter(([, v]) => v && String(v).trim()));
  if (Object.keys(n).length) p.notes = n;
  const c = Object.fromEntries(Object.entries(checklist || {}).filter(([, v]) => v && (v.status || v.note)));
  if (Object.keys(c).length) p.checklist = c;
  return p;
}

export async function buildShareUrl(state) {
  const bytes = new TextEncoder().encode(JSON.stringify(payloadFor(state)));
  let token;
  if (typeof CompressionStream === "function") {
    token = "z" + toB64url(new Uint8Array(await pipe(bytes, new CompressionStream("deflate-raw"))));
  } else {
    token = "j" + toB64url(bytes);
  }
  return `${location.origin}${location.pathname}#${KEY}${token}`;
}

/** The share token in the current URL, or null. */
export function readShareToken(hash = location.hash) {
  const h = hash.startsWith("#") ? hash.slice(1) : hash;
  return h.startsWith(KEY) ? h.slice(KEY.length) : null;
}

/** Decode a token to the raw payload object. Throws on anything malformed. */
export async function decodeShareToken(token) {
  const kind = token[0];
  const bytes = fromB64url(token.slice(1));
  let json;
  if (kind === "z") json = new TextDecoder().decode(await pipe(bytes, new DecompressionStream("deflate-raw")));
  else if (kind === "j") json = new TextDecoder().decode(bytes);
  else throw new Error("unknown share format");
  return JSON.parse(json);
}

/** Remove #eval=... from the address bar without reloading or adding history. */
export function clearShareHash() {
  if (readShareToken()) history.replaceState(null, "", location.pathname + location.search);
}

async function pipe(bytes, transform) {
  return new Response(new Blob([bytes]).stream().pipeThrough(transform)).arrayBuffer();
}

function toB64url(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
}
