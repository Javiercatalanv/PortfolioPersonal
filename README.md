# Javier Catalán — Portfolio

*Apple-design edition.*

A Next.js 14 portfolio with an in-browser content editor. Every section reads
from one typed content model, and every list on the page can be added to,
edited, reordered, and removed without touching code.

- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Motion, lucide-react
- **Design language:** Apple's approach to fluid interfaces — springs, direct
  manipulation, translucent materials, system typography
- **Webfonts:** none. The platform system font is used deliberately.
- **Hosting:** static-friendly, deploys to Vercel with zero configuration

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm run start        # serve the production build
npm run typecheck    # tsc --noEmit
npm run lint         # next lint
```

Node 20.9 or newer is required.

### Environment variables

Copy `.env.example` to `.env.local`. Both variables are optional.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL used in metadata and Open Graph tags. |
| `NEXT_PUBLIC_STUDIO_KEY` | When set, the Studio toolbar asks for this passphrase before unlocking edit mode. Leave empty in development. |

---

## Deploying to Vercel

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. In Vercel, **Add New → Project**, and import the repository.
3. Leave every build setting at its default — Vercel detects Next.js.
4. Under **Settings → Environment Variables** add `NEXT_PUBLIC_SITE_URL`,
   `STUDIO_PASSWORD`, `SESSION_SECRET`, and — because Vercel cannot write to
   disk — `CONTENT_STORE=github` with `GITHUB_REPO` and `GITHUB_TOKEN`.
   See "Where the data actually lives" below.
5. Deploy.

No webfonts are fetched at build time or at runtime, so the build works offline
and the deployed page makes no third-party font request.

---

## Editing content

### Sign in first

Editing is gated on the server. Set two environment variables in `.env.local`:

```bash
STUDIO_PASSWORD="a-long-password-you-choose"
SESSION_SECRET="$(openssl rand -base64 32)"
```

Without both, the Studio button does not render at all and every write endpoint
returns 401 — the site is strictly read-only for everyone, including you.

With them set, click **Studio → Sign in**. The password is checked on the server
with a timing-safe comparison; on success you get an HMAC-signed, HTTP-only
cookie that lasts a week. The browser never holds the password and cannot forge
the cookie. Every write endpoint verifies the signature independently, so what
the interface shows can never grant access on its own. Failed attempts are rate
limited to 8 per 15 minutes per address, with a fixed delay on each failure.

Sign out from the same tray. That closes edit mode immediately.

### Then edit

Press <kbd>Ctrl/Cmd</kbd> + <kbd>Shift</kbd> + <kbd>E</kbd> or use the tray.

- **Edit mode** puts Edit / Move up / Move down / Remove beside every item on the
  page, including navigation and social links.
- **Manage content** opens a panel listing every section, every item, and the CV
  attachment in one place.
- **Export JSON** downloads a backup. **Import JSON** loads one back.
- **Revert to repository content** replaces the saved content with whatever is in
  `src/content/defaults.ts` and saves that. This is the one irreversible action,
  so it is the one that asks for confirmation.

### How saving works

Changes autosave to the server 700ms after you stop typing. The tray shows
"Saving…" then "Saved", so status is visible rather than assumed. A pending save
is also flushed if you close or hide the tab mid-edit.

If a save fails — the server is down, the token expired, the network dropped —
the pending content is parked in `localStorage` as a recovery slot and the tray
offers **Retry**. Your work is not lost by a failed request.

`localStorage` is *only* that recovery slot now. Content itself lives on the
server, which is what makes edits survive a reload, a restart, a rebuild, a
different browser and a different device.

### Where the data actually lives

Set by `CONTENT_STORE`:

| Driver | Writes to | Persists on |
| --- | --- | --- |
| `fs` (default) | `./.data/` — or `CONTENT_DIR` | Local dev, Docker, a VPS, Render or Railway **with a mounted volume** |
| `github` | `data/content.json` and `public/uploads/` in your repo, via the Contents API | Anywhere, including Vercel |

**Read this part if you deploy to Vercel.** Vercel's filesystem is read-only and
its instances are ephemeral, so the `fs` driver will appear to work and then lose
everything on the next deploy or cold start. On Vercel use the `github` driver:

```bash
CONTENT_STORE="github"
GITHUB_REPO="your-username/your-repo"
GITHUB_TOKEN="github_pat_..."   # fine-grained, Contents: write, this repo only
GITHUB_BRANCH="main"
```

Each save then commits to your repository, which triggers a Vercel redeploy — so
pressing Save publishes. The trade-off is that a save takes a second or two and
the site rebuilds afterwards, instead of updating instantly.

I could not test the `github` driver against a live repository, only its request
shapes. Try one save and confirm the commit appears before you rely on it.

### Attaching your CV

**Studio → Manage content → CV attachment → Choose PDF.**

The file uploads to the server, is validated as a real PDF (content type *and*
`%PDF` magic bytes, 8 MB ceiling), and is served back from a stable URL,
`/api/cv`. Replacing the file does not change the URL, so links never break. The
CV button in the hero and the link in the contact section appear only when a file
is actually stored — no dead links.

If you would rather not upload at all: drop a PDF into `public/`, then set
`identity.resumeUrl` to `/your-file.pdf`. Content pointing at a static path wins
over the upload endpoint.

## Project structure

```
src/
├── app/
│   ├── layout.tsx              Metadata, providers, page chrome
│   ├── page.tsx                Section composition — reorder the site here
│   ├── globals.css             Design tokens and base styles
│   ├── not-found.tsx
│   └── api/
│       ├── auth/login|logout|session   Password check, signed cookie
│       ├── content/route.ts    GET public, PUT authenticated
│       └── cv/route.ts         GET public, POST/DELETE authenticated
│
├── content/                    THE DATA LAYER
│   ├── types.ts                Shape of every piece of content
│   ├── defaults.ts             Your actual content (published)
│   ├── sections.ts             Page order, shared with the nav
│   └── collections.ts          Field registry — drives all editor forms
│
├── state/                      REACT CONTEXT
│   ├── SessionProvider.tsx     Mirrors the server session
│   ├── ContentProvider.tsx     CRUD + debounced autosave to the server
│   ├── EditModeProvider.tsx    Edit mode, passphrase gate, shortcut
│   ├── ThemeProvider.tsx       Light / dark, persisted
│   └── ToastProvider.tsx       Confirmation messages
│
├── lib/
│   ├── auth.ts                 Password check, signed session cookie
│   ├── store/                  Persistence drivers: fs, github
│   ├── content-guard.ts        Server-side payload validation
│   ├── motion.ts               Spring tokens, momentum projection, rubber-band
│   ├── storage.ts              Recovery slot, theme, JSON export
│   ├── validate.ts             Validation derived from field definitions
│   ├── id.ts
│   └── cn.ts
│
├── hooks/
│   ├── useSheetDrag.ts         The gesture: tracking, velocity, projection
│   ├── usePreferences.ts       Reduced motion / transparency / contrast
│   ├── useScrollEdge.ts        Scroll edge effect amount
│   ├── useActiveSection.ts     "Where am I" for the nav
│   └── useDialog.ts            Focus trap, scroll lock, Escape, focus restore
│
└── components/
    ├── ui/                     Sheet, Button, IconButton, Field,
    │                           SegmentedControl, Tag, Reveal, EmptyState
    ├── editor/                 EntityForm, EditableItem, AddItemButton,
    │                           EditSingletonButton, ConfirmDialog, LoginSheet,
    │                           CvManager, SaveStatus, StudioPanel,
    │                           StudioToolbar
    ├── layout/                 SiteHeader, SiteFooter, Section
    ├── sections/               Hero, About, Projects, Experience,
    │                           Education, Skills, Contact
    ├── projects/               ProjectCard
    └── timeline/               TimelineEntry, StatusBadge
```

Components under `sections/` own their data access and their editing controls.
Components under `projects/` and `timeline/` are presentational only, so they can
be reused outside the editor.

---

## Adding a new section

Say you want an **Awards** section. It takes two steps.

**1. Declare the data.** In `src/content/types.ts`:

```ts
export type Award = Identifiable & {
  title: string;
  issuer: string;
  year: string;
  detail: string;
};
```

Add `awards: Award[]` to `SiteCollections`, then seed `awards: []` in
`defaults.ts`.

**2. Declare the fields.** In `src/content/collections.ts`:

```ts
awards: {
  key: 'awards',
  label: 'Awards',
  singular: 'Award',
  titleField: 'title',
  fields: [
    { name: 'title',  label: 'Title',  type: 'text', required: true },
    { name: 'issuer', label: 'Issuer', type: 'text', required: true },
    { name: 'year',   label: 'Year',   type: 'text' },
    { name: 'detail', label: 'Detail', type: 'textarea' },
  ],
  blank: () => ({ title: '', issuer: '', year: '', detail: '' }),
},
```

Add `'awards'` to `collectionOrder` and you immediately get, with no further
code: the add form, the edit form, per-field validation with errors rendered
below each field, a delete confirmation naming the item, up/down reordering, and
a tab in the Studio panel.

**3. Render it.** Copy `src/components/sections/Skills.tsx` as a starting point,
wrap each item in `<EditableItem collection="awards" …>`, and add the component
to `src/app/page.tsx` plus an entry to the `sections` array there.

### Available field types

`text`, `textarea`, `url`, `email`, `list` (repeatable strings), `select`
(needs `options`), `switch`.

Each field also accepts `required`, `helper`, `placeholder`, and — for `list`
fields — `itemNoun`.

---

## Design language

Built to Apple's interface principles rather than a generic style guide. The
through-line: motion starts from the value currently on screen, inherits the
user's velocity, projects momentum forward, and can be grabbed and reversed at
any instant.

### Motion

All spring parameters live in `src/lib/motion.ts`, expressed the way Apple frames
them — damping ratio (overshoot) and response (time to target) — mapped onto
Motion's `bounce` and `duration`:

| Use | Damping | Response | Token |
| --- | --- | --- | --- |
| Reposition, layout, selection | 1.0 (no overshoot) | 0.4s | `springUI` |
| Small frequent changes | 1.0 | 0.25s | `springSnappy` |
| Sheets and drawers | 0.8 | 0.3s | `springSheet` |
| Scroll entrances | 1.0 | 0.55s | `springEnter` |

Critically damped by default. Bounce appears **only** where the gesture itself
carried momentum — a flick or a drag release. Overshoot on a menu that merely
faded in is wrong; overshoot on a card you threw is right.

### The sheet gesture

`src/hooks/useSheetDrag.ts` is the centrepiece and the best place to read the
principles in practice. Every modal task on the site — forms, the Studio panel,
the mobile menu — is presented through it. On a touch-sized screen you can drag
and flick it away; it implements, in order:

1. **1:1 tracking** via Pointer Events with `setPointerCapture`, preserving the
   offset from where the sheet was actually grabbed.
2. **Interruptibility** — the drag starts from the live on-screen value, so
   grabbing a sheet mid-flight picks it up where it is instead of jumping.
3. **Real velocity** from a rolling ~90ms sample history, not the delta between
   the last two pointer events.
4. **Momentum projection** using Apple's exponential-decay function
   (`(v/1000)·d/(1−d)`, `d = 0.998`) to decide the target detent from where the
   flick was *going*, not from where the finger stopped.
5. **Velocity handoff** — the release velocity becomes the spring's initial
   velocity, so there is no seam between dragging and animating.
6. **Rubber-banding** past the top boundary: progressive resistance rather than a
   hard stop.
7. **Hysteresis** — 10px of movement before the drag commits, and it can be
   cancelled by dragging back.

Direction of travel decides commit vs. return: velocity sign wins over position,
so a fast flick dismisses even from near the top.

On pointer-sized screens the same component becomes a centred dialog that scales
out of the control that opened it (`transform-origin` set from the trigger's
bounding box) and collapses back into it. Enter and exit share one path — nothing
arrives one way and leaves another. Both forms *materialise*: blur and scale
animate together, so the surface reads as glass arriving rather than opacity
ramping up.

### Materials and depth

Chrome is a translucent floating layer with content scrolling underneath, not an
opaque strip. `.material` and `.material-thick` in `globals.css` pair
`backdrop-filter` with a semi-transparent tint and a bright top edge — light
catching the surface. Bigger surfaces read as thicker: the sheet uses more blur
and a deeper shadow than a toolbar chip. Two translucent surfaces are never
stacked.

There is no permanent 1px divider under the header. A **scroll edge effect**
(`useScrollEdge`) fades a short gradient in only once content is actually behind
the chrome, which is the only moment separation is needed.

Text over a translucent surface uses `.on-material`: slightly heavier weight and
a small tracking bump, because flat grey text loses legibility as the background
behind the blur changes.

### Typography

The system font, on purpose. It already ships optical sizing, per-size tracking
tables and legibility tuning that a downloaded face would throw away, and it
costs nothing to fetch.

Tracking and leading are **size-specific**, never one global value: the display
step sits at `-0.032em` with 1.04 leading, body copy at `0` tracking with 1.55
leading, small caps labels at `+0.08em`. Every step in `tailwind.config.ts` pairs
size, leading and tracking as one decision. Spacing is in `rem`, so the layout
scales with the reader's text-size setting instead of breaking against it.

### Agency and forgiveness

Removing an item does **not** open a confirmation dialog. A local content edit is
completely reversible, so the honest pattern is to act immediately and offer undo
in the toast — a dialog in front of a recoverable action only teaches people to
click through dialogs. Confirmation is reserved for the single irreversible
action in the app: discarding all local changes.

Form validation is inline, running as focus leaves each field, so a mistake is
caught next to what caused it rather than summarised after submit.

### The three accessibility preferences

Treated as independent signals, because they are — someone can want full motion
but no translucency. `usePreferences()` exposes all three and components read
them:

- `prefers-reduced-motion` — springs and travel become short opacity cross-fades;
  overshoot is dropped; the sheet drag is disabled in favour of the close button;
  smooth scrolling is turned off.
- `prefers-reduced-transparency` — materials become solid, blur is removed, the
  modal scrim gets heavier.
- `prefers-contrast: more` — near-solid surfaces with defined borders, and the
  secondary/tertiary label steps move closer to full contrast.

Also held: one `h1` with sequential heading levels, 44px minimum hit areas with
~10px hysteresis beyond the glyph, press feedback on pointer-*down* via CSS
`:active` (zero latency, no waiting for a click event), visible focus rings, a
skip link, focus trap and Escape in every sheet, status carried by icon *and*
word, zoom never disabled, and only `transform`/`opacity` animated.

## Placeholders to replace

Search the codebase for `[` to find them all. The main ones:

- `about.body` — the one paragraph nobody else can write for you
- Education dates and campus in `education[0]`
- All three project entries
- Both experience entries
- `identity.email` and the GitHub / LinkedIn URLs
- `facts` → "Based in" city
- Your CV — upload it in Studio → CV attachment, or clear `identity.resumeUrl`
  to hide the CV links entirely

---

## Known dependency advisories

`npm audit` currently reports three high-severity advisories inside Next.js's own
dependency tree (`next`, and its transitive `postcss` and `sharp`). The published
advisory range covers every stable Next release, with the fix only in a preview
build at the time of writing, so there is nothing to upgrade to yet. None of them
are reachable from this app's own code — they affect the image optimiser and CSS
pipeline. Re-run `npm audit` and bump `next` once a patched stable release ships.
