# Architecture

Workbench is a static, local-first browser application. No backend is involved in transformation operations.

```mermaid
flowchart LR
  A[Input editor] --> B[Tool runner]
  B --> C[Pure JavaScript transformations]
  B --> D[Web Crypto API]
  B --> E[Isolated regex worker]
  C --> F[Output editor]
  D --> F
  E --> F
  F --> G[Copy / download / next tool]
  H[Local storage] --> I[Theme, favorites, recent tool IDs, saved workflow configs]
  B --> L[Sequential workflow runner]
  L --> C
  L --> D
  J[Service worker] --> K[Static app shell cache]
```

- `src/tools.js`: pure transformations, cryptographic Web API wrappers, tool descriptors.
- `src/app.js`: DOM construction, navigation, clipboard/export, worker timeout, chained workflow.
- `src/workflows.js`: validated text-only step configurations, versioned recipe import/export, bounded sequential execution, cancellation between steps and metadata-only failures.
- `src/regex-worker.js`: isolated execution with match and input limits; UI terminates it on timeout.
- `sw.js`: network-first static shell with offline fallback, versioned cache.
- `server.mjs`: dependency-free loopback server with explicit static-file allowlist.
- `tests/tools.test.js`: regression tests built with Node's native test runner.

Data is stored temporarily in editor values and local variables. Only preferences, recently used tool identifiers and explicitly saved workflow tool IDs/predefined options are persisted. No telemetry or remote transformation endpoint exists. CSP restricts active content and connections to the serving origin.

To create a tool: implement a function in tools.js, add a descriptor with unique ID, category, label, example, supported options and runner, then add focused tests. UI markup is built with DOM APIs; never insert untrusted text with innerHTML.
