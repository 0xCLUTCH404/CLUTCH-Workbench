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
