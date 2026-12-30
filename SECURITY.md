# Security policy

## Supported versions

The latest main branch and current 0.3.x release receive best-effort fixes.

## Reporting vulnerabilities

Use GitHub's private vulnerability reporting if enabled. If it is unavailable, contact the maintainer privately through the contact details on the profile. Do not post passwords, tokens, private data, or exploitable details in public issues. Include a minimal synthetic reproduction, environment, impact, and suggested remediation.

## Threat assumptions

Workbench is not a security boundary against malicious browser extensions, compromised devices or altered hosted source code. For sensitive workflows, audit and serve a trusted local copy. The app does not intentionally transmit tool inputs or outputs; the web host still observes standard requests for static assets. Preferences and tool identifiers are stored locally. Saved workflow configurations contain only allowlisted tool identifiers and predefined options; no input, output or custom expressions are saved. Clipboard and export are explicit user actions.

Imported workflow recipes are limited to 16 KiB and strictly validated against the supported format. They contain only supported tool IDs and predefined options; importing does not execute or persist a recipe. Review imported configurations before running them with sensitive inputs.

The masker is not a data-loss prevention system and JWT inspection is not validation. Regex work is isolated and bounded. File and text input sizes are capped. CSV conversion output and each workflow step output are bounded. Output is displayed as text, not executable markup.

Studio exports are untrusted data: a bounded, duplicate-rejecting JSON parser checks the complete schema, UTF-8 and numeric safety (unsafe integers, silent decimal rounding and underflow are rejected). Reports are inspected in memory and never saved to browser storage. The comparison export contains selected key values and row references, which may be sensitive; exporting requires an explicit action. SHA-256 records byte identity, not author authenticity. Row comparison is not vulnerability validation.

## Secure deployment

Serve over HTTPS or loopback. Keep the content security policy, avoid adding external telemetry/scripts, and review all code changes. Bump the service-worker cache version when app assets change. Use a separate origin from unrelated applications where possible.

A supplied SHA-256 mismatch blocks comparison; identical byte fingerprints are explicitly displayed. Three-report comparisons export all pairwise intervals only on request. Derived CTFLab/DevSecOps views from Suite retain the original digest in metadata but have their own distinct file digest.
