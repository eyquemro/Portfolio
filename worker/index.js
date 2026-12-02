// Worker Cloudflare : sert le site (dossier dist) et relaie l'API Root-Me.
// La clé Root-Me n'est jamais dans le code : elle est stockée dans le secret ROOTME_API_KEY
// (wrangler secret put ROOTME_API_KEY, ou tableau de bord Cloudflare > Worker > Paramètres > Variables).
const ROOTME_ID = "886940";
const CACHE_SECONDS = 3600;

async function rootme(request, env, ctx) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors() });
  if (request.method !== "GET") return new Response("Méthode non autorisée", { status: 405 });
  const cache = caches.default;
  const key = new Request(new URL("/api/rootme", request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;

  const headers = { Accept: "application/json" };
  if (env.ROOTME_API_KEY) headers.Cookie = `api_key=${env.ROOTME_API_KEY}`;
  let res;
  try {
    res = await fetch(`https://api.www.root-me.org/auteurs/${ROOTME_ID}`, { headers });
  } catch {
    return json({ error: "Root-Me injoignable" }, 502);
  }
  if (!res.ok) return json({ error: `Root-Me a répondu ${res.status}` }, 502);
  const d = await res.json();
  // On ne renvoie que ce que le site affiche.
  const out = json({
    nom: d.nom,
    score: d.score,
    position: d.position,
    validations_count: Array.isArray(d.validations) ? d.validations.length : undefined,
  }, 200, { "Cache-Control": `public, max-age=${CACHE_SECONDS}` });
  ctx.waitUntil(cache.put(key, out.clone()));
  return out;
}

function cors() {
  return { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Accept, Content-Type" };
}
function json(obj, status = 200, extra = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...cors(), ...extra } });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/rootme" || url.pathname === "/api/rootme/") return rootme(request, env, ctx);
    return env.ASSETS.fetch(request);
  },
};
