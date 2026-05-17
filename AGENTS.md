use bun

## Project
Foresty — Tauri v2 + SvelteKit mobile app (SPA). Rust backend at `src-tauri/`, Svelte 5 frontend at `src/`.

## Commands
```
bun install           # install deps
bun run dev           # Vite dev server (port 1420, strict)
bun run build         # static build → build/
bun run preview       # preview built app
bun run check         # typecheck (svelte-check)
bun tauri dev         # desktop dev (starts Vite automatically)
bun tauri build       # desktop build
bun tauri android dev # Android dev (opens Android Studio)
```

## Key Architecture
- **SPA mode**: `ssr = false` in `+layout.js` — Tauri has no Node.js server
- **adapter-static** with `fallback: "index.html"` for SPA routing
- **Fixed port 1420** — Vite `strictPort: true`, required by Tauri
- **Desktop window**: 400×850 (mobile form factor)
- **Bundle targets**: msi, nsis (Windows only)

## Android Wireless Dev
Set `TAURI_DEV_HOST=<your-computer-ip>` before `bun tauri android dev`. HMR uses port 1421 with `ws` protocol. See README for full ADB setup.

## Rust Backend
- Lib crate name: `cliniq_lib` (not `cliniq`) — required on Windows to avoid bin/lib conflict
- Dev profile: `opt-level = 1` for deps to speed up builds
- Entry: `src-tauri/src/lib.rs` with `#[cfg_attr(mobile, tauri::mobile_entry_point)]`
- Capabilities: `src-tauri/capabilities/default.json` (desktop), `mobile.json` (android/iOS)

## Frontend Conventions
- Svelte 5 runes (`$state`) — use `$props()`, `$derived()`, `$effect()`
- `$lib/components/` for shared components
- CSS custom properties for spacing/theme (e.g. `--space-md`, `--radius-sm`)
- Supports dark mode via `prefers-color-scheme`

## No Test/Lint Config
No test runner, linter, or formatter is configured. Add your own if needed.
