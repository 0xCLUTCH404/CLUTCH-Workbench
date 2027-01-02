<div align="center">
  <img src="icon-192.png" width="104" alt="CLUTCH Workbench logo">
  <h1>CLUTCH Workbench</h1>
  <p><strong>Your data. Your rules.</strong></p>
  <p>A private, local-first workspace for everyday digital tasks. Twenty-one utilities, no API keys, no account, no runtime dependencies.</p>
  <p><strong><a href="https://0xclutch404.github.io/CLUTCH-Workbench/">Launch Workbench ↗</a></strong> · <a href="https://github.com/0xCLUTCH404/CLUTCH-Workbench/releases">Releases</a></p>
  <p><a href="#quick-start">Quick start</a> · <a href="#tools">Explore tools</a> · <a href="https://github.com/0xCLUTCH404/CLUTCH-Workbench/issues/new?template=feature.md">Request a tool</a> · <a href="CONTRIBUTING.md">Contribute</a> · <a href="docs/README.fr.md">Français</a></p>
  <p><a href="https://github.com/0xCLUTCH404/CLUTCH-Workbench/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/0xCLUTCH404/CLUTCH-Workbench/actions/workflows/ci.yml/badge.svg"></a> <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-ff3d4d"></a> <img alt="Local-first" src="https://img.shields.io/badge/privacy-local--first-16161a"></p>
</div>

## Current release — 0.3.1 Studio preview

**Windows x64 (desktop and laptop):** [Download CLUTCH-Workbench.exe](https://github.com/0xCLUTCH404/CLUTCH-Workbench/releases/download/desktop-preview-2027-01-01-seclists/CLUTCH-Workbench.exe) · [SHA256SUMS.txt](https://github.com/0xCLUTCH404/CLUTCH-Workbench/releases/download/desktop-preview-2027-01-01-seclists/SHA256SUMS.txt) · [Release details](https://github.com/0xCLUTCH404/CLUTCH-Workbench/releases/tag/desktop-preview-2027-01-01-seclists). Verify the checksum before running. The portable executable is unsigned; source files are for developers. The executable starts a local browser workspace; no separate Python or Node.js runtime installation is needed for the packaged build.

It opens your default browser at `http://127.0.0.1:4173/`. Close the console or press Ctrl+C to stop the local service. If the port is occupied, choose another with `--port 4174`. Browser preferences are scoped to that address. The web/PWA edition remains available.

## Tool catalog

<details>
<summary>Explore all 21 tools and their custom icons</summary>

<p><img src="assets/screenshots/tools-catalog.webp" alt="Workbench tool catalog: data formatting, privacy and security"></p>
<p><img src="assets/screenshots/tools-catalog-more.webp" alt="Workbench tool catalog: text utilities and converters"></p>

The CLUTCH mascot meets a modular workbench: custom red, white and graphite artwork for every tool and category.

<img src="assets/icon-gallery.webp" alt="All 21 Workbench tool illustrations and four category illustrations" width="640">

</details>

## Community-driven toolkit

**Missing a tool you use every day? Tell me what you need.** Workbench grows with community feedback. I review requests and can add new utilities based on demand, feasibility and the local-first privacy goals of the project.

[**Request a new tool →**](https://github.com/0xCLUTCH404/CLUTCH-Workbench/issues/new?template=feature.md)

Describe the task, why it matters and an example of the expected result using synthetic data. You don't need to write code to suggest an improvement.

## Why Workbench?

Formatting JSON, inspecting links, converting text and masking personal data should not require uploading sensitive inputs to a third-party service. Workbench brings these everyday workflows into one fast, approachable interface that runs directly in your browser.

- **21 utilities** in four categories, with copy, download, examples and chained transformations.
- **Studio reports:** inspect, fingerprint and compare two or three security-report snapshots locally by explicit row keys, with expected digest verification, searchable previews and exportable change summaries. Open **View details** on a changed row to inspect prior and current JSON values (missing fields are distinguished from null); long displayed values are explicitly truncated. Values remain local and are not added to comparison exports.
- **Reusable workflows:** chain up to eight text transformations, load three built-in presets, and save five configurations locally.
- **Private by design:** tools calculate locally; input/output contents are never written to local storage.
- **Keyboard-friendly:** press Ctrl/Cmd + K to find a tool. Save favorites and see recently used tool names.
- **Responsive interface:** black, white and crimson, light/dark mode and reduced-motion support.
- **Offline-ready:** the service worker caches the app shell after a successful visit; installability depends on browser support.
- **Simple to host:** plain JavaScript modules; no dependency install, API keys, or build step.

## Quick start

**[Open the hosted demo](https://0xclutch404.github.io/CLUTCH-Workbench/)** — no installation required. For local or self-hosted use, install Node.js 20+ and use a modern browser.

```bash
git clone https://github.com/0xCLUTCH404/CLUTCH-Workbench.git
cd CLUTCH-Workbench
npm start
```

Open [http://localhost:4173](http://localhost:4173). The server binds to loopback only. Alternatively, serve the public application files through an HTTPS static server. Opening index.html directly from the filesystem is not supported because ES modules and Web Crypto need a suitable origin.

To verify the implementation:

```bash
npm run check
npm test
```

## Tools

| Data & formatting | Privacy & security | Text utilities | Converters |
|---|---|---|---|
| JSON formatter/minifier | SHA-256/384/512 text and file hashing | Text statistics | Base64 |
| CSV → JSON | Random password generator | Case converter | URL encoding |
| JSON → CSV | JWT inspector (decode only) | Line comparison | Hex |
| URL inspector | Sensitive data masker (heuristic) | Line organizer | Unix/ISO timestamp |
| Regex tester | UUID v4 generator | | HEX/RGB/HSL |
| | | | HTML entities |
| | | | Unit converter |

### Example workflow

1. Open JSON formatter and paste an example data object.
2. Run the formatter.
3. Choose Base64 converter in **Send result to** and click **Use output**.
4. Copy or save the encoded result. Workbench does not retain the previous input.

### Reusable workflows

Open **Workflows** in the sidebar. Load a preset or assemble up to eight ordered steps from 17 compatible text tools, configure each step, and run the entire sequence. For example, choose **JSON fingerprint** to compact JSON and calculate its SHA-256 digest; or **Clean and sort lines** to remove blanks and duplicates before sorting. Copy or save the final text. Save up to five workflow configurations for later use; only approved tool IDs and predefined options are stored, never input or output. File hashing, generators, regex and two-input comparison remain separate tools. Each workflow input, intermediate and final result is limited to 250,000 characters.

**Share recipes:** export a versioned JSON recipe, then import it on another device. Only tool IDs and predefined settings travel with it; import validates a file of at most 16 KiB, never runs it automatically or saves it without an explicit action. Editing a tool input or option clears obsolete results.

### Important limitations

- JWT decoding does **not** validate signatures, claims, issuers or expiration.
- The sensitive-data masker is heuristic, not a guarantee of anonymization. Always manually review before sharing.
- SHA hashing verifies integrity, not authenticity; use a trusted reference digest.
- CSV export prefixes potentially formula-like text with an apostrophe to reduce spreadsheet formula risks; this changes such cell values deliberately.
- Text inputs are limited to 250,000 characters, CSV conversion output to 1,000,000 characters, file hashes to 50 MiB, and regex evaluation has a worker timeout.
- Browser extensions, the host serving an altered version, clipboard history and downloaded files are outside Workbench's control.
- The first visit requires connectivity. Offline availability depends on the browser retaining the app cache.

## Architecture & quality

See [architecture](docs/ARCHITECTURE.md), [security policy](SECURITY.md), [contributing guide](CONTRIBUTING.md), [changelog](CHANGELOG.md), and [usage guide](docs/USAGE.md). The CI runs the Node.js regression suite, source syntax checks and a Chromium workflow smoke test. No external runtime libraries.

## Roadmap

- [x] Local tool catalog and keyboard search
- [x] Text-based workflows and local file hashing
- [x] PWA manifest and offline shell caching
- [x] Browser integration smoke test in CI
- [ ] Full French localization and community translations
- [x] Reusable, user-defined transformation sequences
- [ ] Local image metadata and resize tools

## Credits

The product concept and utility breadth were inspired by [CyberChef](https://github.com/gchq/CyberChef), [IT-Tools](https://github.com/CorentinTh/it-tools), and [DevToys](https://github.com/DevToys-app/DevToys). This is an independently implemented project with original interface and code; it is not affiliated with those projects. AI assistance was used during development.

MIT © 2026 0xCLUTCH404. If it is useful to you, consider starring the repository or contributing a real improvement.

## Local reference catalog

From the Windows executable, run `.\CLUTCH-Workbench.exe --reference-catalog` in PowerShell to open the offline catalog. The normal launch mode is unchanged.

Inventory a locally installed SecLists-compatible reference library by file metadata and SHA-256, with duplicate detection and JSON comparison. See the [catalog guide](docs/SECLISTS.md). No data is bundled or transmitted.
