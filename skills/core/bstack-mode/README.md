# bstack-mode

Single lightweight lazy-loading hub (`/bstack-mode`) for Bstack's ecosystem—modeled after `/poteto-mode`'s thin-router pattern, but 100% provider-agnostic (open Agent Skills spec). Routes each request to `0`, `1`, or the smallest required subset of skills to minimize token usage and preserve context quality.

- **Category**: `core`
- **Status**: `active` (`1.0.0`)
- **Evaluation Suite**: `evaluations/test-cases/core-bstack-mode-suite.md` (planned)
- **Compatibility**: Open Agent Skills spec (`cursor`, `claude-code`, `codex`, `antigravity`). Pairs cleanly with `/poteto-mode` when `pstack` is installed.
