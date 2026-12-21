# Stage B4 — Pinoy One performance before and after

## Conditions

| Item | Before (B1) | After (B4) |
| --- | --- | --- |
| Source | Combined package at `c30bbe170` | Pinoy One on `feat/b4-pinoy-one-web` |
| Build | `npm run build` (`tsc -b && vite build`) | Same |
| Host | Windows, loopback | Same |
| Reference | `ExItS-B1-Handoff/consumer-verification/performance-baseline.md` (outside Git) | `npm run build` and `npm run guard:bundle` output |

Units: bytes are exact. Vite `kB` is 1000 bytes. The bundle guard reports KiB (1024 bytes).

## Production build

| Metric | Before | After | Change |
| --- | --- | --- | --- |
| Entry JS | 1,689,725 B | 1,278,820 B | −24% |
| Entry JS gzip (Vite) | 451.10 kB | 344.93 kB | −24% |
| Entry CSS | 1,959,219 B | 932,960 B | −52% |
| Initial HTML assets (entry JS + modulepreload + entry CSS) | 4,084,778 B | 2,623,846 B | −36% |
| Dist total | 12,982,294 B | 8,231,096 B | −37% |
| PWA precache (Workbox) | 533 entries / 12,622.72 KiB | 229 entries / 4,629.29 KiB | −63% |
| POS page chunks in dist | 125 files / 1,917,858 B | 0 | removed |
| Business or DEV-only markers in bundle | present | none (guarded) | removed |

Locale catalogs for the suspended languages and the PDF export libraries are on-demand chunks. They
are no longer precached.

## Budgets

The bundle guard fails the build only on the interim entry budget. The B1 proposed budgets are
measured and reported, not gated.

| Budget | Limit | After | Result |
| --- | --- | --- | --- |
| Entry JS gzip (interim, gate) | 400 kB | 336.84 KiB | within |
| Entry JS gzip (proposed) | 250 kB | 336.84 KiB | over |
| Initial HTML assets (proposed) | 1536 kB | 2562.35 KiB | over |
| Entry CSS (proposed) | 250 kB | 911.09 KiB | over |
| Entry CSS gzip (proposed) | 50 kB | 106.06 KiB | over |
| PWA precache (proposed) | 3072 kB | 4666.34 KiB (guard count) | over |

### B4+B5 integration corrections

Measured again on `fix/b4-consumer-integration` after a clean install. The corrections add the
session-establish restriction, the shared buyer token grant and the clean-list action pair class.

| Metric | B4 | Corrections | Change |
| --- | --- | --- | --- |
| Entry JS gzip | 336.84 KiB | 337.50 KiB | +0.66 KiB |
| Entry JS | 1,278,820 B | 1,281,258 B | +2,438 B |
| Entry CSS | 932,960 B | 933,098 B | +138 B |
| Dist total | 8,231,096 B | 8,234,068 B | +2,972 B |
| Entry CSS gzip | 106.06 KiB | 106.10 KiB | +0.04 KiB |
| Initial HTML assets | 2562.35 KiB | 2564.88 KiB | +2.53 KiB |
| PWA precache (guard count) | 4666.34 KiB | 4669.24 KiB | +2.90 KiB |
| Precache entries | 229 | 229 | none |

The interim gate still passes. The proposed budgets remain over, as in B4.

## Remaining opportunities (backlog, not done in B4)

- The English catalog (`en.ts`, about 560 kB of the entry) still contains Business copy. Splitting it
  per surface or loading it as a chunk is the largest remaining entry saving.
- Entry CSS still carries shared design tokens and primitive styles copied from the combined
  package. Pruning unused selectors needs a visual regression pass.
- These need design or i18n decisions and were out of the B4 "no redesign, no new libraries" scope.

## Navigation timing

B1 recorded mocked navigation timings on its own harness. B4 did not repeat that harness, so no
timing comparison is claimed. The B4 Playwright suites load every Consumer route in the production
preview without page errors.
