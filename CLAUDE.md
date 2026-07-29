@AGENTS.md

# About this project

**Field Force Ad Engine** — internal + client-facing web app for Field Force
Media, Ryan and Josh's marketing agency for home service businesses
(fieldforcemedia.com). Next.js + Tailwind + SQLite (better-sqlite3, no Prisma).

What it does:
- **Ad Library** (`/library`): store of top-performing ad scripts and graphic ads.
- **Clients** (`/clients`): client profiles (location, offer, discounts, pricing, logo).
- **Remakes**: pick a library ad + client → Claude (`claude-opus-5`) rewrites the
  copy, OpenAI GPT Image (`gpt-image-1`) generates the graphic. Code in `lib/ai.ts`.
- **Client portal** (`/portal/[token]`): private no-login link per client — approve
  ads / request changes + Meta Ads insights (cost per lead, total leads, running
  and top ads). Meta code in `lib/meta.ts`; shows sample data until connected.
- Internal pages are password-protected (`ADMIN_PASSWORD` in `.env`, via `proxy.ts` —
  this Next.js version renamed middleware.ts to proxy.ts).

Key facts:
- Database is a single file at `data/fieldforce.db`, schema auto-created in `lib/db.ts`.
- All mutations are server actions in `app/actions.ts`.
- Uploads and generated images are saved to `public/uploads/`.
- API keys go in `.env`: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`. The app degrades
  gracefully (banners, placeholder text) when keys are missing.
- Brand: dark charcoal `#0A0A0A` + gold `#D4B870` (theme tokens in `app/globals.css`).

# About Ryan (the user)

- Ryan is not a programmer and is vibe coding — Claude writes all the code.
- Explain things in plain English. No jargon, no acronyms without explanation.
- Never assume Ryan will read or edit code. Summarize changes in terms of what
  the user will see or what the app now does, not in terms of files and functions.
- When a decision is needed, give a clear recommendation instead of listing
  many options.
- Handle all technical details (installing packages, fixing errors, git)
  without asking, unless something is destructive or changes the direction of
  the project.

# Working conventions

- Always verify the app builds (`npm run build`) before saying work is done.
- Use `npm run dev` to run the app locally for previews/screenshots.
- Keep the design clean and modern by default; Ryan works in media
  (3 Second Media), so polish matters.
- Commit with clear, plain-English commit messages.
