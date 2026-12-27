// language: JavaScript (ESM), file: search.mjs, runtime: Node 18+, target: Windows
// *Standalone CLI: node search.mjs "<query>" [count] [backend]* No key values printed.
import { runSearch, formatResults } from "./search-core.mjs";

const [query, countArg, backendArg] = process.argv.slice(2);

try {
  const out = await runSearch({
    query,
    count: countArg ? Number(countArg) : 10,
    backend: backendArg || "auto",
  });
  console.log(formatResults(out));
} catch (error) {
  console.error(`search failed: ${error.message}`);
  console.error("set BRAVE_SEARCH_API_KEY or SEARXNG_URL for higher reliability; ddg works without a key");
  process.exitCode = 1;
}
