# Configuration

Machine-readable YAML configuration files used by `scripts/validate/`, `scripts/install/`, and `scripts/sync/`.

- `bstack.yml` — Global repository settings and version metadata.
- `categories.yml` — Official skill categories and directory mappings.
- `platforms.yml` — Supported target platforms, verified paths, and capabilities.

Note: Scripts parse these files with a zero-dependency YAML subset parser (`scripts/lib/yaml-lite.mjs`). Keep formatting clean with 2-space indentation, explicit key-value pairs, and simple lists/maps.
