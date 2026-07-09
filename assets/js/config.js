/* ============================================================================
   CONFIG — the only file you need to edit before going live.
   ==========================================================================*/

const CONFIG = {

  /* --------------------------------------------------------------------
     1. FORMSPREE ENDPOINT  ← paste yours here
     Create a form at https://formspree.io, copy the endpoint, replace below.
     -------------------------------------------------------------------- */
  formspreeEndpoint: 'https://formspree.io/f/mgojjpon',

  /* --------------------------------------------------------------------
     2. Email subject line. The client's business name is appended, giving
        e.g. "New Client Discovery — Acme Roofing"
     -------------------------------------------------------------------- */
  emailSubject: 'New Client Discovery',

  /* --------------------------------------------------------------------
     3. Where the client can reach you if something goes wrong
     -------------------------------------------------------------------- */
  fallbackEmail: 'hello@sakeenah.co',

  /* --------------------------------------------------------------------
     4. Behaviour
     -------------------------------------------------------------------- */
  storageKey: 'sakeenah.discovery.v1',   // localStorage key for autosave
  autoAdvanceDelay: 420,                 // ms pause after a single-choice pick
  allowUploads: true,                    // file uploads require a paid Formspree plan
  maxUploadMB: 20                        // per-file soft limit
};
