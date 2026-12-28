# Contributing

Thank you for helping improve Workbench. Useful fixes, accessible UI improvements, translations and tested new utilities are welcome.

Have an idea but don't want to write code? [Request a new tool](https://github.com/0xCLUTCH404/CLUTCH-Workbench/issues/new?template=feature.md). Community requests help prioritize future utilities; please include a concrete use case and synthetic examples.

1. Search open issues and PRs before starting; discuss large changes first.
2. Fork and create a topic branch.
3. Keep changes focused. Add tests for changed behavior.
4. Run `npm run check` and `npm test`; manually exercise the UI when relevant.
5. Explain the problem, solution, validation and tradeoffs in your PR.

Please don't add analytics, mandatory accounts, external processing, unnecessary dependencies, fabricated tests or low-value contribution padding. Never share real secrets in fixtures. Disclose significant AI assistance and review generated code yourself. Respect other contributors.

## New tool checklist

- Clear real-world use case, distinct from existing tools
- Local computation and bounded inputs
- Example input and explicit error behavior
- Tests for normal, edge and invalid cases
- Accessible labels and useful documentation
