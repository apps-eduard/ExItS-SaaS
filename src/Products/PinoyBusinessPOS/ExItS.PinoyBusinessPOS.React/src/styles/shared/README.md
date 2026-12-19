# Shared visual/technical layer

Owns cross-experience **technical** contracts only:

- Document-level theme / density / motion / primary preference (`:root`, `[data-theme]`, …) live in `globals.css` until further extraction.
- Accessibility, focus rings, reduced-motion helpers, and shared utility classes.
- Semantic `--exits-*` token **names** (values are experience-owned under `[data-exits-experience]`).

Do **not** put Personal or Business presentation recipes here.
