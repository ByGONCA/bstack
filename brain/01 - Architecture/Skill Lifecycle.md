---
title: Skill Lifecycle
type: architecture
status: active
---

# Skill Lifecycle

A native Bstack skill moves through defined stages from idea to maintained artifact. Currently, stages 1–5 are supported by templates and scripts; automated evaluation (stage 6) is planned.

```mermaid
flowchart LR
    A["1. Idea & Category"] --> B["2. Author from Template"]
    B --> C["3. Validate (validate.mjs)"]
    C -->|"Errors"| B
    C -->|"Pass"| D["4. Dry-Run Install"]
    D --> E["5. Install / Sync (Copy or Symlink)"]
    E --> F["6. Behavioral Eval (Planned)"]
    F --> G["7. Register in Skill Registry"]
    G --> H["8. Maintain / Version"]
    H --> C
```

## Installation and Synchronization Flow

```mermaid
sequenceDiagram
    participant U as Owner / CLI
    participant I as install.mjs / sync.mjs
    participant C as Canonical skills/
    participant M as .bstack-manifest.json
    participant D as Platform Destination

    U->>I: Run with --platform (and optional --dry-run)
    I->>C: Discover matching skills & check adapter manifest
    I->>M: Read previously recorded SHA-256 hashes
    I->>D: Compare current destination file hashes
    alt File not yet installed
        I->>D: Copy file (or create symlink if --mode symlink)
        I->>M: Record source & installed SHA-256
    else Unchanged at destination, changed in source
        I->>D: Update file safely
        I->>M: Update recorded SHA-256
    else Modified locally at destination
        I-->>U: Report skipped_conflict (do NOT overwrite)
    end
    I-->>U: Print summary report
```

Related: [[System Architecture]] · [[Skill Authoring Guide]] · [[Validation Tooling]] · [[Evaluation Architecture]]
