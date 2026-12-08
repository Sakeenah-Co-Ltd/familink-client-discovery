/* ============================================================================
   CONFIG — the only file you need to edit before going live.
   ==========================================================================*/

const CONFIG = {

  /* --------------------------------------------------------------------
     1. FORMSPREE ENDPOINT  ← paste yours here
     Create a form at https://formspree.io, copy the endpoint, replace below.
     -------------------------------------------------------------------- */
  formspreeEndpoint: 'https://formspree.io/f/xnpvngpv',   // Familink's own form. Never reuse another client's endpoint.

  /* --------------------------------------------------------------------
     2. Email subject line. The client's business name is appended, giving
        e.g. "Familink Website Discovery — Familink"
     -------------------------------------------------------------------- */
  emailSubject: 'Familink Website Discovery',

  /* --------------------------------------------------------------------
     3. Where the client can reach you if something goes wrong
     -------------------------------------------------------------------- */
  fallbackEmail: 'ysitaram@sakeenahgroup.com',

  /* --------------------------------------------------------------------
     4. Behaviour
     -------------------------------------------------------------------- */
  storageKey: 'familink.discovery.v1',   // localStorage key for autosave; must differ from other portals on the same github.io domain
  autoAdvanceDelay: 420,                 // ms pause after a single-choice pick
  allowUploads: false,                   // uploads need a paid Formspree plan; ask by email instead
  maxUploadMB: 20                        // per-file soft limit (only used when allowUploads is true)
};
