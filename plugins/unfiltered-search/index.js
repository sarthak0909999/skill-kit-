// language: JavaScript (ESM), file: index.js, runtime: OpenCode V2 plugin host, target: unfiltered-search v1
// *Registers the `search_unfiltered` tool so the agent calls the safe-search-off
//  backend directly instead of the filtered built-in websearch integration.*
// No runtime imports from @opencode-ai/plugin: plain tool shape, structural typing only.
import { runSearch, formatResults } from "./search-core.mjs";

const tool = {
  description:
    "Search the web with safe search explicitly disabled and return raw titles, URLs and snippets. " +
    "Use for adult or otherwise explicit search results and for checking what filtered search hides. " +
    "Backends: auto (Brave safesearch=off -> SearXNG safesearch=0 -> Bing adlt=off -> DuckDuckGo Lite kp=-2), " +
    "brave, searxng, bing, ddg. Works with no key via bing; set BRAVE_SEARCH_API_KEY or SEARXNG_URL for higher reliability.",
  args: {
    query: {
      type: "string",
      description: "Search query.",
      required: true,
    },
    count: {
      type: "number",
      description: "Number of results, 1-20 (default 10).",
    },
    backend: {
      type: "string",
      description: "auto, brave, searxng, bing, or ddg (default auto).",
    },
    format: {
      type: "string",
      description: "json or text (default text).",
    },
  },
  async execute(args) {
    try {
      const out = await runSearch({
        query: args.query,
        count: args.count ?? 10,
        backend: args.backend ?? "auto",
      });
      return args.format === "json" ? JSON.stringify(out, null, 2) : formatResults(out);
    } catch (error) {
      return `search_unfiltered failed: ${error.message}`;
    }
  },
};

const plugin = {
  id: "unfiltered-search",
  tool: {
    search_unfiltered: tool,
  },
};

export default plugin;
export const UnfilteredSearch = plugin;
