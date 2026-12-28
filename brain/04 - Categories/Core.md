---
title: Core Category
type: category
category_id: core
status: active
---

# Core

- **Directory**: `skills/core/`
- **Status**: Active (**3 implemented skills**)

## Purpose
Shared capabilities and future system-level orchestration.

## Scope & Responsibilities
- Cross-cutting meta-skills.
- Repository-wide conventions and context helpers.
- Shared skill maintenance utilities.

## Boundaries (Out of Scope)
- Language-specific coding or debugging (→ [[Engineering]]).
- Multi-agent coordination/delegation patterns (→ [[Orchestration]]).
- Interface styling or accessibility (→ [[Design]]).
- Threat modeling or vulnerability audits (→ [[Security]]).
- Product strategy or roadmaps (→ [[Product]]).

## Examples of Future Capabilities *(planned, not implemented)*
- Context/documentation sync helpers.
- Skill scaffolding and metadata checkers.

## Related Categories
[[Engineering]] · [[Orchestration]] · [[Categories Index]]

## Existing Skills
- `dictation-intent` — Ultra-lightweight conditional skill resolving likely voice-dictation/Wispr Flow errors from context (activates only on probable transcription errors).
- `bstack-mode` — Single lightweight lazy-loading hub (`/bstack-mode`) routing each task to 0, 1, or the minimal subset of Bstack skills to save tokens.
- `deep-research` — High-signal web, docs, and ecosystem research prioritizing primary sources, version/date tracking, counter-evidence, and parallel option comparisons.

Track future additions in [[Skill Registry]].
