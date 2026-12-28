# Usage guide

## Getting around

Open the app from localhost or HTTPS. Choose a tool from the left navigation or press Ctrl/Cmd + K. Toggle the star to save a tool; recent tools retain only an ID.

## Transformations

Choose a mode, provide input (or click Example), then Run tool. Review the output and copy or export it. Use Send result to to chain transformations. The workspace is not a persistent data store; changing tools discards previous inputs unless you explicitly chain a result.

## Privacy and security

Use synthetic examples first. Masking common identifiers does not guarantee anonymization. JWTs are only decoded. Hashes are computed with Web Crypto, and passwords/UUIDs use its randomness. File hashing reads the whole file locally (up to 50 MiB).

## Offline

After the first successful load and service worker installation, the static shell can be reused offline if the browser retains the cache. Use your browser's install option where available. To reset preferences and cached content, clear site data using browser settings.
