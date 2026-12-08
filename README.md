# Familink — Website Discovery Questionnaire

A full-screen, conversational discovery questionnaire for **Familink** (elderly care). One question per screen, 57 questions in 19 sections (58 to 60 when follow-up questions apply), autosave and a Formspree submission. It collects what Sakeenah Co Ltd needs to build the first draft of the Familink website without another discovery meeting.

Built on [`sakeenah-client-discovery`](https://github.com/Sakeenah-Co-Ltd/sakeenah-client-discovery). Same engine, design system and Formspree integration; only the questions, the client wording and the configuration changed. The original repository was not modified.

Plain HTML, CSS and vanilla JavaScript. No frameworks, no build step, no external requests.

**Live:** https://sakeenah-co-ltd.github.io/familink-client-discovery/

---

## Configuration

Everything adjustable lives in `assets/js/config.js`.

| Key | Value | What it does |
| --- | --- | --- |
| `formspreeEndpoint` | `https://formspree.io/f/xnpvngpv` | Familink's own Formspree form. Never point it at another client's form. |
| `emailSubject` | `Familink Website Discovery` | The business name is appended |
| `fallbackEmail` | `ysitaram@sakeenahgroup.com` | Shown to the client if a submission fails |
| `storageKey` | `familink.discovery.v2` | localStorage key for autosave. It must differ from every other portal on `sakeenah-co-ltd.github.io`, because they share one browser storage. |
| `allowUploads` | `false` | File uploads need a paid Formspree plan. The upload screen is skipped; the client ticks what they can send and Sakeenah emails them to collect the files. |

If the endpoint is reset to the `YOUR_FORM_ID` placeholder, the form still runs end to end but sends nothing: the payload is logged to the console and the success screen shows a developer note.

**Formspree plan:** the free plan accepts 50 submissions a month and no file attachments. One Familink submission is one request, so the plan is sufficient.

---

## Meeting notes are pre-filled

A screen with a `prefill` value starts with the finding from the discovery meeting already filled in. The client confirms, corrects or adds to it instead of typing it again.

```js
{
  id: 'services', type: 'multi',
  prefill: ['Care assistant services', 'Home rehabilitation', 'Care assistant training', 'Home assessment'],
  ...
}
```

Pre-filled answers the client leaves untouched arrive marked `[meeting note, not changed by client]`, so a confirmed note is never mistaken for a new answer. For a `group`, give an object keyed by field id (see `timeline`).

The form is in English only. The client's French service names are translated: Aide-soignante = Care assistant services, Réhabilitation à domicile = Home rehabilitation, Formation d'aide-soignante = Care assistant training, Évaluation à domicile = Home assessment.

Pre-filled from the meeting: business name, services, audiences, website goals, the minimalist and informative direction, the requested features (testimonials, free assessment request, enquiry form) and the two deadlines. Do not add a prefill that did not come from the client.

---

## What the questionnaire covers

| Section | Purpose |
| --- | --- |
| About You | Contact person and preferred channel |
| About Familink | Name, what it does, story, vision, mission, values, differentiators, one-line summary |
| Team & Credentials | Leaders, team, qualifications, registrations and approvals that can be proven |
| Services | The four services, one detail screen each (shown only if the service is ticked), pricing |
| The People You Serve | Audiences, meaning of "business owners", decision-maker, coverage, languages, typical situations, FAQ, public education topics |
| Website Goals | Goals, main call to action, measurable success |
| Free Assessment | Whether it equals the "Home assessment" service, how it works, how people request it |
| Recruitment | Roles, requirements, application process |
| Testimonials | Availability, source, publication permission, attribution |
| Brand / Design / Images | Logo status, personality, voice, colours, references, competitors, AI image rules |
| Website Structure | 2 to 3 page layout, features |
| Contact Details | Published phone, WhatsApp, email, address, hours, social media |
| Google & Search | Keywords, Google Business Profile, domain and email |
| Legal & Privacy | Registered name, BRN, privacy policy, healthcare claims |
| Future Plans | Medical equipment sales, other services |
| Timeline & Approval | Dates, approvers, feedback channel, files to collect |

Privacy: the questionnaire asks for business information only. It tells the client not to write about individual patients, and the request form it plans asks for contact details only.

---

## Deploying to GitHub Pages

GitHub Pages serves the `main` branch root (Settings → Pages → Deploy from a branch → `main` / root). Every push to `main` redeploys automatically. No build, no Jekyll; `.nojekyll` makes Pages serve `assets/` as is. All paths are relative, so the `/familink-client-discovery/` base path needs no configuration.

---

## Reading the responses

Each submission arrives by email from Formspree and in the Formspree dashboard (form `xnpvngpv`), where all submissions can be exported as CSV or JSON. Answers arrive as ordered, readable fields:

```
06. [About Familink] How should the name appear on the website?  → Familink  [meeting note, not changed by client]
14. [Services] Which services should the first website present?    → Care assistant services, Home assessment
17. [Services] Care assistant training.                             → Who is the training for?  → …
31. [Free Assessment] How does the free assessment work?            → — not answered —
```

- `NN. [Section] Question` is the field name; `→ Field` follows for a grouped field.
- `— not answered —` means the client skipped it.
- Questions hidden by a condition are not sent.
- A honeypot field discards bot submissions.

No response is stored in this repository.

---

## Editing the questionnaire

Every screen is one object in `assets/js/questions.js`. Numbering, the progress bar, the total and the time estimate are derived at runtime. Screen types: `welcome`, `statement`, `text`, `longtext`, `choice`, `multi`, `group`, `files`, `submit`. Options: `required`, `optional`, `showIf`, `allowOther`, `maxChars`, `minWords`, `recommend`, `weight`, `prefill`. Keep single-line group labels under about 35 characters, or they wrap on a phone.

---

## Local preview

```bash
python -m http.server 8000
# → http://localhost:8000
```
