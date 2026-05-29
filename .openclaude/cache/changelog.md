## 0.14.0
- __section__:Features
- diagnostics: show request payload size breakdown
- opengateway: require API key on /v1/* and switch to bearer auth
- xai: add xAI/Grok OAuth provider (browser + device-code)
- __section__:Bug Fixes
- add 5-minute timeout to QueryGuard to prevent infinite spinner
- allow non-OpenAI providers to skip OPENAI_API_KEY check
- bash: preserve captured stdout in error message on non-zero exit
- compact: clear native tool results after time compaction
- grpc: register built-in agents so Agent tool isn't always empty
- harden XAA OAuth callback state handling
- input: preserve split utf8 keypresses
- MiMo remove unsupported body fields and preserve reasoning content
- monitor: close permission dialog after selection
- query: stop repeated tool-failure loops
- recovery: keep thinking blocks on resume for reasoning-echo providers
- retry: adjust max_tokens on OpenRouter 402 credit shortfall (#1263) (892c054)
- stdin,mcp: guard rawModeEnabledCount and defer MCP connections to prevent input freeze
- TaskListV2: revert overflowX hidden that hides task text labels
- treat blank Read.pages as omitted
- xml: guard escapeXml/escapeXmlAttr against null and undefined

## 0.13.0
- __section__:Features
- export: add Markdown and JSON conversation exports
- __section__:Bug Fixes
- bashPermissions: apply MAX_SUBCOMMANDS cap in sandbox auto-allow path
- gemini: parse raw tool call text
- spinner: prevent layout shift during thinking and orphaned task icons
- websearch: surface adapter failure when auto mode falls back to native

## 0.12.1
- __section__:Bug Fixes
- entrypoint: apply --max-old-space-size=8192 universally, not just CCR
- gemini: preserve tool calls through opengateway

## 0.12.0
- __section__:Features
- opengateway: add Gemini 3.1 Flash Lite + GLM 5.1 FP8 to catalog
- __section__:Bug Fixes
- openai-shim: surface in-stream errors and truncation hints
- Reduce stable stringify heap usage

## 0.11.0
- __section__:Features
- add sponsored tips with frequency-gated display
- groq: dynamic model discovery with mapModel filtering and hybrid catalog
- implement high-performance SQLite storage layer with JSON audit log (Phase 2 Masterpiece)
- nvidia-nim: add latest chat models, remove duplicate Mixtral 8x22B entry. Verified against integrate.api.nvidia.com/v1/models on 2026-05-13. Tracks #1099.
- provider: add Gitlawb Opengateway as default provider with MiMo
- provider: add Venice official provider
- provider: add Xiaomi MiMo integration
- __section__:Bug Fixes
- agent: prevent mid-flight peeking and taking over of forks
- bashPermissions: block command substitution in array subscript position
- bashSecurity: tighten fc -e detection to avoid long-flag false positives
- codex: normalize empty MCP object schemas
- errors: surface re-auth hint on OAuth token expiry 401s
- hide missing-module slash command stubs
- integrations: cap gpt-5.5 context window at Codex effective limit
- replace raw abort signal timeouts
- surface actionable error when fetch fails in _doOpenAIRequest
- update vulnerable dependencies

## 0.10.0
- __section__:Features
- Add startup logo palette picker
- cli: honor --model alone without requiring --provider
- incremental and cached token counting
- knowledge: introduce local Orama persistence (feature-flagged)
- make Orama the default search engine with JSON-backed
- websearch: add first-class Brave adapter; fix Google + Brave presets; restore Exa snippets
- __section__:Bug Fixes
- agent: ensure main agent waits for subagent completion
- agents: coerce non-string whenToUse to prevent crash on save
- bashSecurity: reject nested heredoc ranges in stripSafeHeredocSubstitutions
- effort: persist xhigh and send reasoning_effort on chat_completions
- openai-shim: redact ?auth=, ?passwd=, ?pwd= in diagnostic URLs (#1070) (20bc6ae)
- openai-shim: strip store for local providers (vLLM, custom)
- openai-shim: strip store when baseUrl points at Cerebras
- replace unsupported Unicode glyphs with widely available alternatives
- resolve two bugs making interactive mode unusable with plugin ecosystems
- validate plugin component paths
- __section__:Performance Improvements
- local: add OPENCLAUDE_LOCAL_FAST_PATH to skip cloud-only transforms (#1068) (4fad5d2)

## 0.9.2
- __section__:Bug Fixes
- cli: replace createRequire with static import for teammate.js

## 0.9.1
- __section__:Bug Fixes
- theme: remove stale memo wrappers from theme context hooks

## 0.9.0
- __section__:Features
- context partitioning and relevance-based pruning
- rework release notes around GitHub releases
- SDK Runtime — Query Engine, Sessions, and Build Pipeline
- support self-hosted Firecrawl via FIRECRAWL_API_URL
- __section__:Bug Fixes
- groq: strip unsupported store field
- mcp: allow third-party providers to approve project-scope .mcp.json servers
- shims: strip x-anthropic-billing-header block before forwarding system prompt
- startup: make CLAUDE logo D distinct
- tests: resolve flakiness due to module leak and env state leakage
- web-search: surface diagnostic when adapter returns 0 hits and no native fallback

## 0.8.0
- __section__:Features
- add Opus 4.7 as default model and fix alias/thinking bugs
- add streaming token counter
- api: deterministic request-body serialization via stableStringify
- cli: improve SSH interactivity detection via SSH_TTY and SSH_CONNECTION
- context preloading and hybrid context strategy
- lsp: add first-class code intelligence setup
- SDK Core — Permission System, Async Context, and Engine Extensions
- SDK Foundation — Type Declarations, Errors, and Utilities
- __section__:Bug Fixes
- avoid legacy Windows PasswordVault reads by default
- errors: show actual host in 404 message instead of Ollama hint
- input: strip leading ! when entering bash mode (#947) (5943c5c)
- oauth: skip refresh for third-party providers
- openai-shim: don't label transport failures as HTTP 503
- openai-shim: strip store when baseUrl points at Gemini (#959) (0f0fd26)
- plugins: sanitize env before spawning git so /plugin marketplace add works
- provider: apply Codex OAuth session switch correctly
- ripgrep: use @vscode/ripgrep package as the builtin source
- typecheck: make bun run typecheck actionable on main
- worktree: surface git stderr in rev-parse failure message