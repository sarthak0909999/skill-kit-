// language: JavaScript (ESM), file: search-core.mjs, runtime: Node 18+ / Bun, target: OpenCode V2
// *Provider-side safe search is the real filter: OpenCode's built-in websearch inherits
//  the search integration's policy, so an unfiltered tool must call a backend with
//  safe search explicitly disabled.* No key values are ever logged or returned.

const TIMEOUT_MS = 20000;

function decodeEntities(text) {
  return String(text)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(text) {
  return decodeEntities(text);
}

async function getText(url, headers = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: {
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
        accept: "application/json, text/html;q=0.9, */*;q=0.8",
        ...headers,
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${new URL(url).hostname}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function brave(query, count, env) {
  const key = env.BRAVE_SEARCH_API_KEY;
  if (!key) throw new Error("BRAVE_SEARCH_API_KEY is not set");
  const url = new URL("https://api.search.brave.com/res/v1/web/search");
  url.searchParams.set("q", query);
  url.searchParams.set("count", String(Math.min(Math.max(count, 1), 20)));
  url.searchParams.set("safesearch", "off");
  const raw = await getText(url.toString(), {
    accept: "application/json",
    "X-Subscription-Token": key,
  });
  const data = JSON.parse(raw);
  const results = (data.web?.results ?? []).map((r) => ({
    title: stripTags(r.title ?? ""),
    url: r.url ?? "",
    snippet: stripTags(r.description ?? ""),
  }));
  return { backend: "brave", safeSearch: "off", results };
}

async function searxng(query, count, env) {
  const base = env.SEARXNG_URL;
  if (!base) throw new Error("SEARXNG_URL is not set");
  const url = new URL("/search", base.replace(/\/+$/, ""));
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("safesearch", "0");
  url.searchParams.set("categories", "general");
  const raw = await getText(url.toString(), { accept: "application/json" });
  const data = JSON.parse(raw);
  const results = (data.results ?? []).slice(0, count).map((r) => ({
    title: stripTags(r.title ?? ""),
    url: r.url ?? "",
    snippet: stripTags(r.content ?? ""),
  }));
  return { backend: "searxng", safeSearch: "0", results };
}

function unwrapDdg(href) {
  if (!href) return "";
  if (href.startsWith("//")) href = `https:${href}`;
  try {
    const u = new URL(href, "https://lite.duckduckgo.com");
    const uddg = u.searchParams.get("uddg");
    return uddg ? decodeURIComponent(uddg) : u.toString();
  } catch {
    return href;
  }
}

function unwrapBing(href) {
  if (!href) return "";
  const decoded = decodeEntities(href);
  try {
    const u = new URL(decoded, "https://www.bing.com");
    const wrapped = u.searchParams.get("u");
    if (wrapped && wrapped.startsWith("a1")) {
      return Buffer.from(wrapped.slice(2), "base64").toString("utf8");
    }
    return decoded;
  } catch {
    return decoded;
  }
}

async function bing(query, count, env) {
  // adlt=off disables SafeSearch on Bing without an API key.
  const url = new URL("https://www.bing.com/search");
  url.searchParams.set("q", query);
  url.searchParams.set("adlt", "off");
  url.searchParams.set("count", String(Math.min(Math.max(count, 1), 20)));
  const html = await getText(url.toString(), { accept: "text/html,application/xhtml+xml" });
  const blocks = html.split(/<li\b[^>]*class="[^"]*\bb_algo\b[^"]*"[^>]*>/i).slice(1);
  const results = [];
  for (const block of blocks) {
    if (results.length >= count) break;
    const h2 = block.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1] ?? "";
    const a = h2.match(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!a) continue;
    const p = block.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "";
    results.push({
      title: stripTags(a[2]),
      url: unwrapBing(a[1]),
      snippet: stripTags(p),
    });
  }
  if (results.length === 0) {
    throw new Error("Bing returned no parseable results (challenge or layout change)");
  }
  return { backend: "bing", safeSearch: "off (adlt=off)", results };
}

async function ddg(query, count, env) {
  // kp=-2 disables SafeSearch on DuckDuckGo Lite. No API key needed.
  const url = new URL("https://lite.duckduckgo.com/lite/");
  url.searchParams.set("q", query);
  url.searchParams.set("kp", "-2");
  const html = await getText(url.toString(), { accept: "text/html" });
  const results = [];
  const linkRe = /<a[^>]*class="result-link"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  const snippetRe = /<td[^>]*class="result-snippet"[^>]*>([\s\S]*?)<\/td>/gi;
  const links = [...html.matchAll(linkRe)];
  const snippets = [...html.matchAll(snippetRe)];
  for (let i = 0; i < links.length && results.length < count; i++) {
    results.push({
      title: stripTags(links[i][2]),
      url: unwrapDdg(stripTags(links[i][1])),
      snippet: snippets[i] ? stripTags(snippets[i][1]) : "",
    });
  }
  if (results.length === 0) {
    throw new Error("DuckDuckGo returned no parseable results (challenge or rate limit)");
  }
  return { backend: "ddg-lite", safeSearch: "off (kp=-2)", results };
}

const BACKENDS = { brave, searxng, bing, ddg };

export async function runSearch({ query, count = 10, backend = "auto", env = process.env } = {}) {
  const q = String(query ?? "").trim();
  if (!q) throw new Error("query is required");
  const n = Math.min(Math.max(Number(count) || 10, 1), 20);
  let order;
  if (backend === "auto") {
    order = env.BRAVE_SEARCH_API_KEY
      ? ["brave", "searxng", "bing", "ddg"]
      : env.SEARXNG_URL
        ? ["searxng", "bing", "ddg"]
        : ["bing", "ddg"];
  } else if (BACKENDS[backend]) {
    order = [backend];
  } else {
    throw new Error(`unknown backend: ${backend} (use auto, brave, searxng, bing, or ddg)`);
  }
  const errors = [];
  for (const name of order) {
    try {
      const out = await BACKENDS[name](q, n, env);
      return { ...out, query: q, count: out.results.length, errors };
    } catch (error) {
      errors.push(`${name}: ${error.message}`);
    }
  }
  throw new Error(`all search backends failed - ${errors.join(" | ")}`);
}

export function formatResults(out) {
  const lines = [
    `backend: ${out.backend} | safesearch: ${out.safeSearch} | results: ${out.count}`,
    `query: ${out.query}`,
    "",
  ];
  out.results.forEach((r, i) => {
    lines.push(`${i + 1}. ${r.title}`);
    lines.push(`   ${r.url}`);
    if (r.snippet) lines.push(`   ${r.snippet}`);
  });
  if (out.errors?.length) {
    lines.push("", `fallback notes: ${out.errors.join(" | ")}`);
  }
  return lines.join("\n");
}
