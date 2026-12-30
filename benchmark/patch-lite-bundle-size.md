# Bundle Size Comparison: toml-patch vs patch-lite

## How to generate this report

From the repository root:

1. Build the package (required so `dist/toml-patch.js` and `dist/patch-lite.js` exist):
   `pnpm run build`
2. Run the comparison script:
   `node benchmark/patch-lite-bundle-size.mjs`

The script writes this file (`benchmark/patch-lite-bundle-size.md`) directly.

## Results

| Metric | toml-patch | patch-lite | Difference |
|--------|------------|------------|------------|
| Minified | ~188.6 kB | ~46.4 kB | -142.2 kB |
| Min + Gzipped | ~59.5 kB | ~14.4 kB | -45.1 kB |
| Dependencies | 0 | 0 | - |

patch-lite difference is **-142.2 kB minified** / **-45.1 kB gzipped** versus toml-patch.
