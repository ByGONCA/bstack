---
name: dictation-intent
description: Resolve likely voice-dictation/Wispr Flow errors (mixed PT/EN swaps, garbled tech terms) from repo context. Activate only on probable transcription errors; skip clean prompts.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Dictation Intent

## Trigger Rule
Run **only** when the prompt shows probable dictation/speech-to-text errors (out-of-place words, phonetic substitutions, split/merged terms, or mixed-language garbles). Ignore on clean prompts.

## Procedure
1. **Infer from context first**: Map suspicious words to real terms in the active repo, recent conversation, or domain (e.g., `"actrizes"` → `worktrees`, `"Potato Mode"` → `poteto-mode`, `"skill país"` → `skill pai`, `"shares"` → `áreas`).
2. **Proceed without stalling**: When intent is clear from context, execute the task directly. Do not lecture or rewrite the entire message back.
3. **Confirm only on real risk**: If an ambiguous misheard term could change a **destructive, irreversible, or materially different** action (e.g., delete vs. create, target branch/file/env), ask **one** short clarification line stating your best guess.
4. **Stay invisible (1-line micro-trace only when decoded)**: Mention a decoded term briefly only when it prevents confusion (e.g., `Dictation: "actrizes" → worktrees`). On clean prompts, stay completely silent.

## Constraints
- Never fabricate requirements absent from the prompt.
- Never silently execute irreversible operations based on a guessed transcription.
- Never activate on normal typo-free prompts or waste tokens repeating the rule.
