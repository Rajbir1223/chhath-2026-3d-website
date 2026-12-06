# Chhath 2026: The Pop-Up Memoir

Interactive, scroll-driven 3D paper pop-up web memoir built with Three.js and bundled with Vite.

## Run Locally

```bash
npm install
npm run dev
```

Vite opens on `http://localhost:5173` (and exposes your local network IP via `--host` so you can also preview directly on your phone).

## Production Build

```bash
npm run build
npm run preview
```

Outputs a static production bundle to `dist/`.

## Deploy on Vercel

1. Push this folder (`chhath2026-popup-web`) as a repository on GitHub/GitLab/Bitbucket, **or** deploy directly via CLI:
   ```bash
   npx vercel --prod
   ```
2. Vercel detects `vite` automatically via `vercel.json` (`buildCommand: "npm run build"`, `outputDirectory: "dist"`).
3. Static-HTML backup of the pre-Vite version is preserved at `/home/rajbir/chhath2026-popup-web-backup`.
