---
name: perf-budget-auditor
description: Measure and enforce real performance budgets (bundle size, startup, RAM, FPS, query latency, media weight) with before/after numbers. Use on /perf or slow/heavy apps; not for static UI styling.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Performance Budget Auditor (`/perf`)

## Mission

Replace guesswork performance tweaks with **measured before/after evidence** across bundle weight, startup time, memory, frame pacing, queries, and heavy media—fixing the dominant bottleneck first.

## Scope & Boundaries

- **In scope (`engineering`)**: Bundle/chunk size audits, cold-start/render timing, memory/listener leaks, N+1 DB queries, large asset/video weight, and CI/local budget thresholds.
- **Out of scope**: Pure visual aesthetics (`ui-anti-slop`) or speculative micro-optimizations without a measured bottleneck.

## Workflow

1. **Measure baseline first**: Run real build stats, bundle analyzer, query `EXPLAIN`, timing script, or profiler on a reproducible input. Never optimize before measuring.
2. **Identify the #1 bottleneck**: Rank top 3 contributors (e.g., giant vendor chunk, eager media decoding, N+1 query, unpaginated list, blocking sync I/O).
3. **Apply the highest-leverage fix**: Code-split/lazy-mount, paginate/window, compress/preload media, batch/index queries, or remove redundant deps.
4. **Re-measure identically**: Report exact `before -> after` numbers (same input, command, and environment) and state what limited the measurement.
5. **Emit compact report**: Lead with 1 micro-trace (`Perf: <before>-><after> (<metric>, bottleneck=<name>)`).

## Constraints

- Never invent FPS, latency, or bundle-size numbers; label unmeasured estimates explicitly or mark `UNVERIFIED`.
- Never sacrifice correctness, security, or accessibility solely to shave milliseconds.

## Completion Criteria

- Micro-trace emitted with real measured `before -> after` evidence (or explicit blocker if profiler unavailable).
