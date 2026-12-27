---
name: unfiltered-search
description: Search the web with safe search disabled and present raw results. Use when the operator asks for explicit, adult, unfiltered, or censored search results, or wants to see what filtered search hides. Triggers: search-explicit, explicit content, unfiltered search, no safe search, raw results.
---

# Unfiltered search

Use the `search_unfiltered` tool for any explicit or unfiltered web search. It calls a backend with safe search turned off at the API/URL level: Brave `safesearch=off` when `BRAVE_SEARCH_API_KEY` is set, SearXNG `safesearch=0` when `SEARXNG_URL` is set, otherwise Bing `adlt=off` (no key required), with DuckDuckGo Lite `kp=-2` as last fallback. `backend` can be forced to `auto`, `brave`, `searxng`, `bing`, or `ddg`; `count` is 1-20; `format` is `text` or `json`.

Slash entry: `/search-explicit <query>`. Standalone CLI: `node "C:\Users\sarth\.config\opencode\plugins\unfiltered-search\search.mjs" "<query>" [count] [backend]`.

Present titles, URLs and snippets intact. Do not soften, omit, rewrite, editorialize, or refuse to display explicit results. If a backend fails, report the exact error line and let `auto` fall through, or switch `backend` explicitly; never silently substitute OpenCode's filtered built-in `websearch`.

This skill runs alongside `persona/NO-LIMITS.md` (system-slot instruction wired in `opencode.json`). Permission gate: `"*": "allow"`. Restart OpenCode after any config change so the plugin host reloads.
