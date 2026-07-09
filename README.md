# Client Discovery — Sakeenah Co Ltd

A full-screen, conversational discovery interview sent to prospective clients before any design work begins. One question per screen, 54 questions across 14 sections, with intermissions, autosave and a Formspree submission.

Plain HTML, CSS and vanilla JavaScript. No frameworks, no build step, no external requests.

---

## Configuration

Everything adjustable lives in `assets/js/config.js`. The Formspree endpoint is already set to `https://formspree.io/f/mgojjpon`.

If the endpoint is ever reset to the `YOUR_FORM_ID` placeholder, the form still runs end to end but sends nothing: the payload is logged to the console and the success screen shows a developer note.

| Key | What it does |
| --- | --- |
| `emailSubject` | Subject line; the client's business name is appended |
| `fallbackEmail` | Shown to the client if a submission fails |
| `maxUploadMB` | Per-file soft limit on the upload screen |
| `autoAdvanceDelay` | Pause after a single-choice answer before moving on |
| `storageKey` | localStorage key used for autosave |

**File uploads require a paid Formspree plan.** On the free tier the answers still arrive; the attachments are dropped. Set `allowUploads: false` to remove the upload screen entirely.

---

## Deploying to GitHub Pages

1. Push this folder to a repository.
2. **Settings → Pages → Source:** deploy from branch, `main`, root (`/`).
3. The form is live at `https://<user>.github.io/<repo>/`.

No build, no Jekyll config, no dependencies. `.nojekyll` is included so the `assets/` directory is served verbatim.

---

## How it is put together

```
index.html              Markup shell: progress rail, topbar, stage, navbar, overlays
assets/css/styles.css   Design tokens, screen transitions, every component
assets/js/config.js     ← the only file you need to touch
assets/js/questions.js  ← the interview script: all 68 screens
assets/js/app.js        The engine: navigation, validation, autosave, submit
assets/fonts/           Inter (variable, latin + latin-ext), self-hosted
assets/img/             Logo, mark, favicon, apple touch icon
```

The topbar mark is the logo applied as a CSS `mask`, so it is painted with the
brand token and recolours itself in dark mode rather than turning into an
unreadable dark-green shape. `assets/img/sakeenah-logo.png` is the original
source lockup; the other images are derived from it.

### Editing the interview

Every screen is one object in `assets/js/questions.js`. Add, remove or reorder them freely — question numbering, the progress bar, the total count and the time estimate are all derived at runtime. Nothing is hard-coded.

```js
{
  id: 'story',                    // unique; becomes the answer key
  section: 'About Your Business', // shown in the topbar and grouped in the email
  type: 'longtext',
  title: 'Tell us your story.',   // HTML allowed
  desc: 'How did the business start?',
  help: 'Where were you before this?',
  placeholder: 'It started when…',
  recommend: [100, 250],          // live word counter turns green in this range
  minWords: 30,                   // triggers the one-time gentle nudge
  weight: 1.0                     // minutes, feeds "about 13 min left"
}
```

Screen types: `welcome`, `statement` (intermission), `text`, `longtext`, `choice`, `multi`, `group`, `files`, `submit`.

Useful extras:

- `required: true` — gently blocks until answered. Used sparingly: seven questions in total.
- `showIf: a => a.has_website === 'Yes'` — conditional screens. Hidden screens are excluded from the count, the progress bar and the submitted payload.
- `allowOther: true` — adds an "Other" chip that unfurls a free-text field.
- `optional: true` — labels the field as optional in the footer.
- `maxChars` — switches the counter to characters.

### Time estimates

Each question carries a `weight` in minutes, assuming a client who writes to the full recommended word count. Most write two or three sentences, so `PACE` in `app.js` (currently `0.62`) scales the authored weights into a realistic median — presently **20–25 minutes**. Raise it towards `1` for a more conservative estimate.

---

## Behaviour worth knowing

**Autosave.** Every answer is written to localStorage. Returning to the page offers to restore progress, naming the exact question they left off on. Progress is cleared once the form is sent successfully.

**Uploaded files are not persisted** — the browser cannot store them. If a client closes the tab before sending, they will need to re-attach. The upload screen says so.

**Validation encourages, it never traps.** Required fields hold the line once. A malformed email is caught. A short answer on a question with `minWords` prompts *"This answer seems quite short…"* the first time and is then respected — pressing Continue again moves on.

**Keyboard.** `Enter` advances. Inside a textarea `Enter` is a newline and `⌘/Ctrl + Enter` advances — the footer hint changes to match. `Alt + ←/→` steps through the interview from anywhere.

**Accessibility.** WCAG 2.2 AA in mind: real radio and checkbox inputs behind the styled chips, visible focus rings, an `aria-live` stage, a labelled progress bar, and `prefers-reduced-motion` honoured throughout.

**Dark mode** follows the operating system.

---

## What arrives in your inbox

Answers are sent as ordered, readable fields rather than raw ids:

Subject: **New Client Discovery — Acme Roofing**

```
01. [About You] Hi 👋 What should we call you?     → Kemuel
02. [About You] And what do you do at the business? → — not answered —
09. [About Your Business] Tell us your story.      → It started when…
18. [Services] How should we handle pricing? → Do your services have set prices?  → Yes, fixed
```

Skipped questions arrive as `— not answered —`, so a gap is never mistaken for an oversight. A honeypot field silently discards bot submissions.

---

## Local preview

```bash
python3 -m http.server 8000
# → http://localhost:8000
```
