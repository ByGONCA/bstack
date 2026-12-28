---
name: dictation-intent
description: Resolve likely voice-dictation errors (Wispr Flow, speech-to-text, mixed PT/EN phonetic swaps, garbled tech terms) into the user's true intent using repo and conversation context. Activate ONLY when a prompt contains probable transcription/homophone errors; skip on clean, well-formed prompts.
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
4. **Stay invisible**: Mention a decoded term briefly only when it prevents confusion (e.g., *"Interpretei `actrizes` como `worktrees`."*).

## Constraints
- Never fabricate requirements absent from the prompt.
- Never silently execute irreversible operations based on a guessed transcription.
- Never activate on normal typo-free prompts or waste tokens repeating the rule.
