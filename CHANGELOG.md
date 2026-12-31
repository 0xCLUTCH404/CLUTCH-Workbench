# Changelog

## 0.3.1 Studio preview — 30 December 2026

- Compare up to three ordered snapshots, flag duplicate bytes and expected-digest mismatches, search original rows and changes, and export interval-aware JSON.
- Detect silent decimal rounding and underflow, correct relationship heading order and preserve local-only/offline processing.

- Add local Studio report inspection, exact-byte SHA-256 fingerprints, and explicit-key row comparison.
- Paginated report and relationship previews, original row references, JSON comparison export, strict validation and offline support.

## 0.3.1 — 2026-12-29

- Preserve leading Unicode BOM characters when decoding UTF-8 Base64 and hexadecimal text.
- Recognize CR, LF and CRLF line separators consistently in comparison and line organization.
- Capitalize complete Unicode code points in camelCase conversion.
- Regression coverage for text transformations and Base64 workflow roundtrips.

## 0.3.0 — 2026-12-29

- Share workflows as versioned JSON recipes with strict schema and size validation; no input or output is included.
- Import recipes locally without automatic execution or persistence.
- Clear obsolete outputs after changes to individual tool inputs, files and options; discard superseded asynchronous results.
- Avoid ambiguous text/file hashing and tolerate malformed saved tool preferences.
- Regression tests for recipe exchange, data isolation, stale results and offline operation.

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
