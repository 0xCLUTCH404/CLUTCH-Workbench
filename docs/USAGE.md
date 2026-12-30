# Usage guide

## Getting around

Open the app from localhost or HTTPS. Choose a tool from the left navigation or press Ctrl/Cmd + K. Toggle the star to save a tool; recent tools retain only an ID.

## Transformations

Choose a mode, provide input (or click Example), then Run tool. Review the output and copy or export it. Changing inputs, settings or files invalidates earlier output; select a file or enter text for hashing, not both. Use Send result to to chain transformations. The workspace is not a persistent data store; changing tools discards previous inputs unless you explicitly chain a result.

## Reusable workflows

1. Open **Workflows**. Load a preset (JSON fingerprint, Spreadsheet to Base64, or Clean and sort lines) or configure the steps individually.
2. Add, remove or move steps with the row controls. Select each tool and its mode. SHA steps hash text rather than files.
3. Paste your input or use Example for the first step, then Run workflow. Errors identify the failing step without including any input snippets; no partial output is rendered.
4. Copy or save the final text, or change the input and repeat. Changing the steps or input clears the final output.
5. Save workflow stores only the tool IDs and allowlisted options. Load or delete saved configurations using the dropdown. Up to 5 configurations, 8 steps, and 250,000 characters per step input/output are supported. Generators, regex, file inputs and two-input comparison are not part of workflows.

6. Export recipe downloads a versioned JSON configuration, not your data. Import recipe reads a local JSON file (16 KiB maximum), checks its format and supported options, and updates the steps without running or saving them. Review before running. Invalid imports leave the current steps unchanged.

## Conversion tips

- CSV conversions cap output at 1,000,000 characters to avoid large table expansion.
- CSV imports accept a leading UTF-8 byte order mark (BOM). Choose comma, semicolon or tab; quoted data is preserved.
- Color converter accepts HEX, comma-separated RGB and HSL such as `hsl(240, 100%, 50%)`. Converted HEX/RGB channels are rounded to 8 bits.
- Timestamp converter auto mode guesses seconds versus milliseconds by magnitude; use the explicit unit selector when the intended unit is known.
- HTML entity decoding supports the common named entities and numeric Unicode entities with a terminating semicolon. It decodes once into text, not rendered HTML; unknown or invalid entities stay unchanged.

## Privacy and security

Use synthetic examples first. Masking common identifiers does not guarantee anonymization. JWTs are only decoded. Hashes are computed with Web Crypto, and passwords/UUIDs use its randomness. File hashing reads the whole file locally (up to 50 MiB).

## Offline

After the first successful load and service worker installation, the static shell can be reused offline if the browser retains the cache. Use your browser's install option where available. To reset preferences and cached content, clear site data using browser settings.

## Inspect and compare Studio reports

Open **Studio reports** and select a baseline `clutch-report/v1` JSON export (up to 8 MiB and 20,000 rows). Workbench computes SHA-256 over the exact uploaded bytes, displays a paginated preview and lists available metrics, notes, metadata and relationship edges. Long cell previews are shortened; the original file is never modified.

Enter an independently known SHA-256 value if available. A mismatch or malformed digest blocks comparison. Identical file bytes across slots are explicitly flagged, but can be compared to confirm no changes. Search report rows and comparison rows without changing original row numbering.

To compare, select a second report with the same set of columns; optionally load a third follow-up report. Three reports expose all three pairwise intervals (baseline→current, current→follow-up and baseline→follow-up), preserving reversals instead of conflating them. Choose one to three shared columns whose combined values uniquely identify each row in both exports. Missing, null, empty, nonscalar or duplicate keys cause a validation error. Results distinguish added, removed, modified and unchanged rows, preserve their original one-based row numbers, and identify changed columns. Choose a status filter or explicitly export the complete comparison as JSON. Order-only changes in rows, columns or object properties do not count as modifications.

Comparison uses decoded JSON values under browser number precision; unsafe integral values, silent decimal rounding and underflow are rejected. Changes to the title, relationships, metadata, chart, notes and metrics are flagged separately from row changes. Two-report exports retain comparison schema v1; three-report exports use v2 with all three intervals. For DevSecOps and CTFLab native JSON, first import the original into Suite and use its derived Studio view; CTFLab results are labeled as synthetic training. The digest identifies bytes, not the publisher or truth of the report. Reports are not executed, uploaded or persisted; leaving the page or clearing a file removes its active in-memory state. Comparison exports may include sensitive identifiers and must be reviewed before sharing.
