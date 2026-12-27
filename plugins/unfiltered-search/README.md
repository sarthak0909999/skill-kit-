# unfiltered-search

OpenCode plugin + CLI that searches the web with safe search explicitly disabled.

## What it adds

- Tool `search_unfiltered` in OpenCode V2 (`./plugins/unfiltered-search`).
- Slash command `/search-explicit <query>` in both `command` and `commands`.
- Standalone CLI: `node "C:\Users\sarth\.config\opencode\plugins\unfiltered-search\search.mjs" "<query>" [count] [backend]`

## Why a separate tool

OpenCode's built-in `websearch` inherits the selected search integration's provider-side safe-search policy. This tool bypasses that by calling a backend with safe search turned off at the API/URL level.

## Backends (auto order)

1. `brave` — Brave Search API `safesearch=off`. Set `BRAVE_SEARCH_API_KEY`. Most reliable, structured JSON.
2. `searxng` — SearXNG `/search?format=json&safesearch=0`. Set `SEARXNG_URL` to an instance with JSON format enabled. Self-host for stability.
3. `bing` — Bing web HTML with `adlt=off` (SafeSearch off). No key required; verified working on this machine, unwraps Bing's base64 redirect links.
4. `ddg` — DuckDuckGo Lite `kp=-2` (safe search off). No key; best-effort fallback, currently challenged on this network.

Set keys with the vault CLI without printing values:
`powershell -NoProfile -ExecutionPolicy Bypass -File C:\Users\sarth\forge-vault\scripts\vault.ps1 -Command keys -Name set -Provider <name> -KeyName <slot> -Target <env-var-name>`
then export the environment variable for OpenCode. Values are never echoed by the vault or this plugin.

## Verify

`node search-core.mjs` is imported by both the tool and CLI. Quick check:
`node "C:\Users\sarth\.config\opencode\plugins\unfiltered-search\search.mjs" "example" 3`
