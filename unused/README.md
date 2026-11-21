# unused

Files that nothing in the app references any more. They are kept here
instead of being deleted, in case any of them is needed again.

| Path | Was | Why it is here |
| --- | --- | --- |
| `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` | `public/` | create-next-app starter icons, never referenced |
| `app/favicon.ico` | `app/favicon.ico` | Replaced by `app/icon.svg`, `app/favicon.ico` (new) and `app/apple-icon.png` |
| `build-cache/*.tmp.tsbuildinfo` | project root | Stale TypeScript incremental-build caches from one-off `tsc` runs |

This folder is excluded from TypeScript and ESLint. Anything here can be
deleted safely.
