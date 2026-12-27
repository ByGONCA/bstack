---
title: Adding Categories and Adapters
type: maintenance
status: active
---

# Adding Categories and Adapters

## Adding a New Category

1. Confirm the capability does not fit any of the 6 existing categories in [[Categories Index]].
2. Create `skills/<new-category>/README.md` defining purpose, scope, and boundaries.
3. Register the category in `config/categories.yml`.
4. Add a matching page in `brain/04 - Categories/<Name>.md` and link it in [[Categories Index]] and [[Home]].
5. Run `node scripts/validate/validate.mjs`.

## Adding a New Platform Adapter

1. Research the platform's **official** documentation for skill paths, frontmatter, and limitations. Do not guess undocumented behavior.
2. Create `adapters/<platform-id>/adapter.json` and `adapters/<platform-id>/README.md`.
3. Register the platform in `config/platforms.yml`.
4. Add a note in `brain/05 - Platforms & Integrations/` and update [[Platforms Overview]] and `docs/COMPATIBILITY.md`.
5. Add or extend tests in `scripts/tests/install.test.mjs` and run `node --test "scripts/tests/*.test.mjs"` and `node scripts/validate/validate.mjs`.

Related: [[Development Workflow]] · [[Platforms Overview]] · [[Categories Index]]
