# Changelog

## 0.2.0 — 2026-12-29

- New Workflows workspace: chain 17 text tools into sequences of up to eight steps, reorder steps and run locally in one action.
- Three presets and up to five saved configurations, containing only allowlisted tool IDs and options.
- Bounded CSV conversion output and per-step workflow results; metadata-only workflow errors and cancellation between steps.
- Responsive workflow controls, offline cache integration, unit tests and Chromium smoke coverage.

## 0.1.3 — 2026-12-28

- Import CSV with a leading UTF-8 BOM and reject unsupported delimiters in both directions.
- Accept HSL input in the color converter with hue wrapping and range validation.
- Choose Unix seconds or milliseconds explicitly; correct pre-epoch integer seconds.
- Decode common named and valid numeric HTML entities as plain text in a single pass.
- Refresh the PWA cache and align version checks with package metadata.

## 0.1.2 — 2026-12-28

- Versioned application URLs and refreshed service worker installation to prevent stale scripts or icon files after deployment.
- Regression test for matching versioned asset URLs in the offline cache.

## 0.1.1 — 2026-12-28

- New CLUTCH mascot/workbench emblem, app icons and favicon.
- 21 bespoke tool illustrations and four category illustrations, with larger visual tiles and hover motion.
- Local artwork included in server allowlist and offline app cache.
- Added artwork integrity and route coverage tests.

## 0.1.0 — 2026-12-28

- Initial implementation: 21 tools across four categories.
- Responsive workspace, theme toggle, animated overview, favorites, tool search and recent tools.
- Copy, export and chaining; local file hashes and worker-based regex.
- PWA manifest, offline shell, documentation and automated tests.
