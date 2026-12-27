---
title: Data and Config Flow
type: architecture
status: active
---

# Data and Config Flow

All tooling reads declarative configuration rather than hardcoding paths or categories.

## Configuration Files

| File | Defines | Consumed By |
|---|---|---|
| `config/bstack.yml` | Project name, version, phase, canonical dirs, default install mode, manifest name | `validate.mjs`, `install.mjs`, `sync.mjs`, `evaluate.mjs` |
| `config/categories.yml` | Official category IDs, paths, priorities, status, descriptions | `validate.mjs`, `install.mjs`, `sync.mjs` |
| `config/platforms.yml` | Supported platform IDs, adapter manifest paths, user/project skill paths | `validate.mjs`, `install.mjs`, `sync.mjs` |
| `adapters/<id>/adapter.json` | Platform capabilities, experimental feature warnings, notes | `validate.mjs`, `install.mjs`, `sync.mjs` |
| `integrations/external-skills.yml` | Read-only inventory of external skills (Poteto/pstack) | `validate.mjs` |

## Runtime State (Destination Only)

When installing in copy mode (or symlink mode when enabled), the installer writes a small manifest file inside the **destination** directory (`.bstack-manifest.json`). The canonical Bstack repository is never modified during installation or synchronization.

```json
{
  "schemaVersion": 1,
  "platform": "cursor",
  "mode": "copy",
  "updatedAt": "2026-12-27T00:00:00.000Z",
  "skills": {
    "example-skill": {
      "category": "engineering",
      "mode": "copy",
      "files": {
        "SKILL.md": "<sha256>"
      }
    }
  }
}
```

Related: [[System Architecture]] · [[Repository Structure]] · [[Validation Tooling]]
