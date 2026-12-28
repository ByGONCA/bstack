# Provider-Agnostic Tier Mapping Guide

Keep Bstack blueprints and briefs neutral using these 4 tiers. Translate them to the active host's available models at dispatch time—never hardcode vendor slugs inside canonical skills.

## Neutral Tiers

| Tier | Role Archetype | Cost / Quota Profile |
|---|---|---|
| `light` | Narrow read-only inventory, drift sweeps, mechanical checks | Lowest |
| `standard` | Balanced workhorse for multi-file research, bounded coding, and test writing | Medium (best default for real worker output) |
| `heavy` | Strongest reasoning for architecture, security, subtle debugging, and final review | Highest |
| `diverse-panel` | 2–3 distinct model families reviewing the same blind brief independently | Targeted high-stakes use |

## Host Translation Rules (Verify Live Enum at Runtime)

- **Balanced-parent + mid-worker pairing** (common daily setup): Keep the strongest available model on the parent thread (`heavy`) for framing, judgment, and final diff review; run research and bounded coding subagents on the host's balanced mid-tier (`standard`), and drop to `light` only for narrow mechanical/inventory sweeps.
- **Host model config**: If the host has a user-configured role-to-model file (for example a local `pstack` model config or host settings), honor those per-role choices first.
- **Fallback on rejected slug**: If a host rejects a model parameter, fall back once to the closest valid tier or inherit the parent model, and note the fallback honestly.

## Rule of Drift
Model names change every few months. Store **neutral capability tiers** in skills and briefs; keep concrete model names strictly in local host configuration.
