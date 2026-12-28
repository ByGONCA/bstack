---
name: feedback-to-roadmap
description: Turn raw user feedback, bug logs, and Obsidian Mistakes entries into a prioritized Now/Next/Later roadmap ranked by impact vs effort. Use for triage/prioritization; not for v1 specs (spec-architect).
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Feedback to Roadmap

## Mission

Convert scattered signals—user complaints, bug logs, PR themes, and Obsidian `Mistakes & Anti-Patterns.md` entries—into a **sharp, deduplicated `Now / Next / Later` priority list** ready for `/spec`.

## Scope & Boundaries

- **In scope (`product`)**: Clustering raw feedback into root themes, scoring `Impact × Frequency / Effort`, cutting low-value noise, and producing a concise `Now / Next / Later` roadmap.
- **Out of scope**: Writing full v1 specs (`spec-architect`), divergent brainstorming (`idea-forge`), or editing code directly.

## Workflow

1. **Gather real signals**: Read only the provided feedback, bug/issue notes, or project vault `Mistakes & Anti-Patterns.md`—never invent user quotes or frequencies.
2. **Cluster & deduplicate**: Group symptoms sharing one root cause so fixing 1 item resolves multiple complaints.
3. **Rank ruthlessly**:
   - **Now**: High impact/frequency, low-to-medium effort, or recurring pain/risk.
   - **Next**: High impact, larger effort (worth a `/spec` next).
   - **Later / Won't do**: Low leverage, niche, or premature complexity (state *why* deferred).
4. **Emit compact roadmap**: Lead with 1 micro-trace (`Roadmap: <N> signals → <N> Now, <N> Next, <N> Later`) and link the top `Now` item straight to `/spec`.

## Constraints

- Never fabricate user feedback, metrics, or demand scores.
- Keep `Now` focused (`<=5` items max) so execution stays sharp.

## Completion Criteria

- Micro-trace emitted; clusters traced back to real input signals; `Now` capped at `<=5` items.
