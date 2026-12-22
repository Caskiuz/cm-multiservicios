<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project notes

This repository is the cinematic site for CM Multiservicios.

- Use `pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm check:assets`,
  `pnpm build` and `pnpm test:e2e`.
- Content lives in `src/content`. Do not hard-code service or contact copy into
  components.
- Public contact channels and Resend credentials are environment variables. Never
  commit `.env.local` or real keys. With no Resend config, `/api/cotizacion`
  deliberately returns 503.
- The public display number is 655 36 01 18 and the service area is Soria.
  WhatsApp is the public direct-contact channel and uses the same number in
  international format (`NEXT_PUBLIC_WHATSAPP=34655360118`). The site
  intentionally has no `tel:` links; `NEXT_PUBLIC_PHONE` remains for the visible
  number and structured data. Both are configured in Vercel for Production,
  Preview and Development, and are the defaults in `.env.example`.
- Scroll sequences are generated assets. Do not hand-edit files under
  `public/sequences`; rebuild them with `scripts/media/build_sequence_frames.py`
  and `scripts/media/optimize_frames.py`, then run `pnpm check:assets`. The home's
  exterior transformation now uses `ObraAct`/`ObraScene`; the archived `seq-a`
  frames are retained but not requested.
- Keep real DOM copy and headings; canvas and WebGL are visual layers only.
- Original brand references, the reference video and generation intermediates
  stay in `assets-src/` and are intentionally ignored by Git.
- Every generated image is a visualization, not a real completed project. Keep
  that distinction in copy and metadata.
- Van livery is generated from the clean emblem and the site fonts:
  `node scripts/media/render_van_livery.mjs` renders the decals,
  `python scripts/media/apply_van_livery.py` composites them. The public files
  must keep the `-livery.webp` suffix so Next Image does not serve the old,
  unbranded cached versions.
- The site is deployed on Vercel. Use the checked-in `vercel` CLI dependency;
  avoid the `npx` wrapper.
- The live 3D acts are procedural Three.js scenes: `HeroScene` (emblem),
  `ObraScene` (crane/construction) and `HookScene` (CTA hook). They must keep
  static fallbacks for reduced motion, missing WebGL and short landscapes.
- Do not call `renderer.forceContextLoss()` in scene cleanup: React Strict Mode
  runs effect setup twice in development, and forcing a lost context makes the
  second setup fail. Dispose resources, stop animation frames and remove listeners.

Useful references: `docs/ASSETS.md` (provenance), `README.md` (workflow and
deployment), and the local `motion-website` DSH skill for frame-scrubbing budgets.
