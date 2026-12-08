/* ============================================================================
   QUESTIONS — the entire Familink interview script lives here.

   Every screen is one object. Add, remove or reorder freely: progress,
   numbering and time estimates are all derived at runtime.

   type:      'welcome' | 'statement' | 'text' | 'longtext' | 'choice'
              | 'multi' | 'group' | 'files' | 'submit'
   title:     the conversational question (HTML allowed)
   desc:      the warm explanation underneath
   help:      examples / prompts to unblock the client
   minWords:  triggers the gentle "add a little more" nudge
   showIf:    (answers) => boolean — conditional screens
   weight:    minutes this screen typically takes (drives "time left")
   prefill:   a finding from the discovery meeting. It is filled in for the
              client to confirm or correct. If the client leaves it as it is,
              the submission marks it "[meeting note, not changed by client]".
              For a 'group', give an object keyed by field id.

   Source of every prefill: Familink discovery meeting notes (Sakeenah, 2026).
   Do not add a prefill that did not come from the client.
   ==========================================================================*/

/* Service names exactly as the client gave them. Used by the conditions below. */
const SVC_AIDE  = 'Aide-soignante';
const SVC_REHAB = 'Réhabilitation à domicile';
const SVC_TRAIN = "Formation d'aide-soignante";
const SVC_EVAL  = 'Évaluation à domicile';

const picked = (a, id, value) => Array.isArray(a[id]) && a[id].indexOf(value) !== -1;

const SCREENS = [

  /* ------------------------------------------------------------------ */
  {
    type: 'welcome',
    eyebrow: 'Familink · Website Discovery',
    title: "Let's build the Familink website<br>the right way.",
    body: [
      "Thank you for meeting with us. We have already written down what you told us, and you will find those notes filled in where they belong.",
      "This questionnaire collects everything else we need to write, design and build the first draft of your website, without another long meeting."
    ],
    influences: ['the pages and their order', 'the words on every page', 'the free assessment request', 'the careers section', 'the images we create', 'how families find you on Google'],
    closing: [
      "Where you see our notes, check them, correct them or add to them. If you are unsure about something, say so, or ask for our recommendation.",
      "Please do not write anything about individual patients or their health. We only need to understand your business."
    ]
  },

  /* ================= SECTION 1 — ABOUT YOU ========================== */
  {
    id: 'name', section: 'About You', type: 'text', required: true, weight: 0.3,
    title: 'Hello 👋<br>What should we call you?',
    desc: "We'd love to know who we're speaking with.",
    placeholder: 'Your name',
    autocomplete: 'name'
  },
  {
    id: 'role', section: 'About You', type: 'text', weight: 0.3,
    title: 'And what is your role at Familink?',
    desc: 'It tells us whose voice the website should carry, and who we should send drafts to.',
    help: 'Founder · Director · Care Manager · Training Manager',
    placeholder: 'Your role',
    autocomplete: 'organization-title'
  },
  {
    id: 'email', section: 'About You', type: 'text', inputType: 'email', required: true, weight: 0.3,
    title: "What's the best email address to reach you on?",
    desc: "Drafts, previews and questions will land here. We'll never share it.",
    placeholder: 'you@company.com',
    autocomplete: 'email'
  },
  {
    id: 'phone', section: 'About You', type: 'text', inputType: 'tel', weight: 0.3,
    title: 'And a phone number, in case something is faster said than typed?',
    desc: 'Entirely optional. We only call when it genuinely saves you time.',
    placeholder: '+230 5XXX XXXX',
    autocomplete: 'tel'
  },
  {
    id: 'comms', section: 'About You', type: 'multi', weight: 0.3,
    title: 'How would you prefer we stay in touch?',
    desc: 'Choose everything that works for you. We will use the first one you pick.',
    options: ['WhatsApp', 'Phone', 'Email', 'Google Meet']
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'About Familink',
    eyebrow: 'Nice to meet you',
    title: 'Now, tell us about Familink.',
    body: 'Families trust a care provider long before they call it. Everything the website says about who you are grows out of this section, so it is worth a few unhurried minutes.'
  },

  /* ================= SECTION 2 — ABOUT FAMILINK ===================== */
  {
    id: 'business_name', section: 'About Familink', type: 'text', required: true, weight: 0.2,
    prefill: 'Familink',
    title: 'How should the name appear on the website?',
    desc: 'We noted <strong>Familink</strong>. Please check the spelling and the capital letters. Your registered company name comes later, in the legal section.',
    placeholder: 'Business name',
    autocomplete: 'organization'
  },
  {
    id: 'what_you_do', section: 'About Familink', type: 'longtext', required: true, minWords: 40, weight: 1.1,
    title: 'In your own words, what does Familink do?',
    desc: 'We noted that Familink specialises in <strong>elderly care</strong>. Explain it as you would to a family who has never heard of you.',
    help: 'Who do you help? With what? Where? What makes a family call you?',
    placeholder: 'Familink helps…',
    recommend: [80, 250]
  },
  {
    id: 'story', section: 'About Familink', type: 'longtext', minWords: 30, weight: 1.0,
    title: 'How and why did Familink start?',
    desc: 'A real origin story builds trust faster than any design. Families want to know who is behind the name.',
    help: 'When did you start? What did you see that made you start? What experience did the founders bring?',
    placeholder: 'Familink started when…',
    recommend: [80, 250]
  },
  {
    id: 'vision', section: 'About Familink', type: 'group', weight: 1.2,
    title: 'Your vision, mission and values.',
    desc: 'Communicating your vision was one of your goals at our meeting, so this deserves care. Rough notes are fine: we will polish the wording and show it to you before anything is published.',
    fields: [
      { id: 'vision', type: 'longtext', label: 'Vision: what future do you want to create for older people and their families?', placeholder: 'We want a future where…' },
      { id: 'mission', type: 'longtext', label: 'Mission: what does Familink do every day to get there?', placeholder: 'Every day, we…' },
      { id: 'values', type: 'text', label: 'Three to five values you live by', placeholder: 'Respect, dignity, patience…' }
    ]
  },
  {
    id: 'why_you', section: 'About Familink', type: 'longtext', minWords: 25, weight: 0.9,
    title: 'Why should a family choose Familink over another care provider?',
    desc: "Be specific. 'Quality care' is what everybody says, so it says nothing. What is true of Familink and not of the others?",
    help: 'How you select and train carers · the same carer each visit · supervision · how fast you start · languages spoken · years of experience',
    placeholder: 'What sets Familink apart is…',
    recommend: [60, 200]
  },
  {
    id: 'one_liner', section: 'About Familink', type: 'text', maxChars: 160, weight: 0.6,
    title: 'Now describe Familink in a single sentence.',
    desc: 'The hardest question of all. It often becomes the first line a visitor reads on your homepage.',
    help: 'Try: "We help [who] to [do what], so that [result]."',
    placeholder: 'We help…'
  },

  /* ================= SECTION 3 — TEAM & CREDENTIALS ================= */
  {
    id: 'team', section: 'Team & Credentials', type: 'group', weight: 1.0,
    title: 'Who is behind the care?',
    desc: 'Families invite your team into their home, so the people matter as much as the service. We will never use AI-generated faces to stand for your real staff.',
    fields: [
      { id: 'leaders', type: 'longtext', label: 'Who leads Familink, and what is their background?', placeholder: 'Name, role, training, years in care…' },
      { id: 'team_size', type: 'text', label: 'Team size and roles', placeholder: '12 aides-soignantes, 1 nurse, 2 trainers…' },
      { id: 'team_quals', type: 'longtext', label: 'Which qualifications does the care team hold?', placeholder: 'Certificates, diplomas, first aid, years of experience…' },
      { id: 'show_team', type: 'choice', label: 'Should the website show the team?', options: ['Yes, names and real photos', 'Management only', 'No names, describe the team in general', 'I need your recommendation'] }
    ]
  },
  {
    id: 'credentials', section: 'Team & Credentials', type: 'longtext', minWords: 10, weight: 0.8,
    title: 'Which registrations, licences, approvals or certifications does Familink hold?',
    desc: 'A healthcare website must only claim what it can prove. List each one with the organisation that issued it. Before launch, we will ask for a copy of each one we mention.',
    help: 'Business registration · a ministry approval or licence · training accreditation · professional memberships · insurance · awards · partnerships',
    placeholder: 'Name of the approval, issued by, year…',
    recommend: [20, 150]
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Services',
    eyebrow: "You're doing great",
    title: 'Next, your services.',
    body: 'We noted four services at our meeting and have filled them in. For each one we keep it short: what it is, who it is for, and how it works. These answers become the Services page almost word for word.'
  },

  /* ================= SECTION 4 — SERVICES =========================== */
  {
    id: 'services', section: 'Services', type: 'multi', required: true, weight: 0.4,
    prefill: [SVC_AIDE, SVC_REHAB, SVC_TRAIN, SVC_EVAL],
    title: 'Which services should the first website present?',
    desc: 'These are the four services from our meeting. Untick any that should not appear yet, and use "Other" to add anything we missed.',
    options: [SVC_AIDE, SVC_REHAB, SVC_TRAIN, SVC_EVAL],
    allowOther: true
  },
  {
    id: 'svc_aide', section: 'Services', type: 'group', weight: 1.2,
    showIf: a => picked(a, 'services', SVC_AIDE),
    title: 'Aide-soignante: care assistance.',
    desc: 'Describe the service as a family would experience it.',
    fields: [
      { id: 'includes', type: 'longtext', label: 'What does the care assistant do? Is there anything they do not do?', placeholder: 'Washing, dressing, meals, moving around safely, company, medication reminders…' },
      { id: 'for_whom', type: 'text', label: 'Who is it for?', placeholder: 'Older people living at home, people back from hospital…' },
      { id: 'arrangement', type: 'longtext', label: 'How is it arranged?', placeholder: 'Hours, day or night, live-in, minimum duration, same carer each time, cover when a carer is absent…' }
    ]
  },
  {
    id: 'svc_rehab', section: 'Services', type: 'group', weight: 1.2,
    showIf: a => picked(a, 'services', SVC_REHAB),
    title: 'Réhabilitation à domicile: rehabilitation at home.',
    desc: 'Rehabilitation is a healthcare service, so we need to know exactly who delivers it before we describe it.',
    fields: [
      { id: 'includes', type: 'longtext', label: 'What does it include?', placeholder: 'Exercises, walking practice, recovery after a fall or an operation…' },
      { id: 'delivered_by', type: 'text', label: 'Delivered by (role, qualification)', placeholder: 'Physiotherapist, occupational therapist…' },
      { id: 'how_it_works', type: 'longtext', label: 'How does it work in practice?', placeholder: 'Is a doctor’s referral needed? How many sessions? How long is each one?' }
    ]
  },
  {
    id: 'svc_training', section: 'Services', type: 'group', weight: 1.2,
    showIf: a => picked(a, 'services', SVC_TRAIN),
    title: "Formation d'aide-soignante: care assistant training.",
    desc: 'People who want to train are a separate audience, with their own questions. These answers tell us how much space the training needs on the website.',
    fields: [
      { id: 'for_whom', type: 'longtext', label: 'Who is the training for?', placeholder: 'People who want to become care assistants, our own recruits, families caring for a relative, companies…' },
      { id: 'format', type: 'longtext', label: 'Length, format, schedule and entry requirements', placeholder: '3 months, evenings, next intake in March, minimum age…' },
      { id: 'certificate', type: 'text', label: 'Certificate, and who issues it', placeholder: 'Certificate name, issued or approved by…' },
      { id: 'jobs_after', type: 'choice', label: 'Can successful trainees then work with Familink?', options: ['Yes, often', 'Sometimes', 'No', 'Not decided'] }
    ]
  },
  {
    id: 'svc_eval', section: 'Services', type: 'group', weight: 0.8,
    showIf: a => picked(a, 'services', SVC_EVAL),
    title: 'Évaluation à domicile: the home assessment.',
    desc: 'Tell us what the assessment covers. How people book it comes a little later.',
    fields: [
      { id: 'covers', type: 'longtext', label: 'What does it look at, and what does the family receive afterwards?', placeholder: 'Safety of the home, daily needs, a care plan, a written report, a quote…' },
      { id: 'done_by', type: 'text', label: 'Who carries it out?', placeholder: 'Role and qualification' }
    ]
  },
  {
    id: 'pricing', section: 'Services', type: 'group', weight: 0.8,
    title: 'Prices and priorities.',
    desc: 'Showing prices filters out the wrong enquiries. Keeping them off invites a conversation. Both are valid choices.',
    fields: [
      { id: 'has_prices', type: 'choice', label: 'Do your services have set prices?', options: ['Yes, fixed', 'Starting prices', 'Quoted after the assessment', 'Not decided'] },
      { id: 'show_prices', type: 'choice', label: 'Should prices appear on the website?', options: ['Yes, show them', 'Show starting prices only', 'No, invite people to ask', 'I need your recommendation'] },
      { id: 'pricing_notes', type: 'longtext', label: 'Anything we should know about pricing or payment?', placeholder: 'Hourly, daily or monthly rates, packages, insurance or employer cover…' },
      { id: 'lead_service', type: 'text', label: 'Service to feature first', placeholder: 'The one you most want to grow' }
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'The People You Serve',
    eyebrow: 'Fantastic',
    title: 'Now, the people you serve.',
    body: 'Elderly care is often chosen by someone other than the person who receives it. The next questions help us write for the right reader, in the right language, in the right place.'
  },

  /* ================= SECTION 5 — THE PEOPLE YOU SERVE =============== */
  {
    id: 'audiences', section: 'The People You Serve', type: 'multi', required: true, weight: 0.5,
    prefill: ['Business owners', 'Potential employees', 'The general public'],
    title: 'Who should the website speak to?',
    desc: 'At our meeting you named business owners, potential employees and the general public, so they are already ticked. We have added groups that care providers often serve. Tick every one that applies to Familink.',
    options: [
      'Older people who want help at home',
      'Families arranging care for a relative',
      'Families living abroad who arrange care for a parent',
      'Doctors, clinics and hospitals who refer patients',
      'Business owners',
      'Companies supporting their employees',
      'Potential employees',
      'People who want to train as care assistants',
      'The general public'
    ],
    allowOther: true
  },
  {
    id: 'business_owners', section: 'The People You Serve', type: 'longtext', minWords: 10, weight: 0.6,
    showIf: a => picked(a, 'audiences', 'Business owners'),
    title: 'When you said “business owners”, who did you mean?',
    desc: 'This changes what we write for them. Is it companies that arrange care for their staff’s parents, care homes or clinics that need your carers, or business owners looking after their own parents? What do you offer them?',
    placeholder: 'By business owners we mean…',
    recommend: [30, 150]
  },
  {
    id: 'decider', section: 'The People You Serve', type: 'choice', weight: 0.3,
    title: 'Who usually makes the first contact with Familink?',
    desc: 'We write the homepage for this person first.',
    options: [
      { value: 'The older person', label: 'The older person themselves' },
      { value: 'Son or daughter', label: 'A son or daughter' },
      { value: 'Other family member', label: 'Another family member' },
      { value: 'Doctor or hospital', label: 'A doctor, clinic or hospital' },
      { value: 'Employer', label: 'An employer' },
      { value: 'Not sure yet', label: 'It varies, or we are not sure yet' }
    ]
  },
  {
    id: 'reach', section: 'The People You Serve', type: 'group', weight: 0.6,
    title: 'Where do you work, and in which languages?',
    desc: 'This decides the language of every page and the places we target on Google.',
    fields: [
      { id: 'areas', type: 'text', label: 'Which areas do you cover?', placeholder: 'Island-wide, or the towns and districts you serve' },
      { id: 'areas_not', type: 'text', label: 'Any areas you do not cover?', placeholder: 'Leave blank if none' },
      { id: 'site_languages', type: 'choice', label: 'Which languages should the website be in?', options: ['English only', 'French only', 'English and French', 'I need your recommendation'] },
      { id: 'team_languages', type: 'text', label: 'Languages your team speaks', placeholder: 'Kreol, French, English…' }
    ]
  },
  {
    id: 'situations', section: 'The People You Serve', type: 'longtext', minWords: 20, weight: 0.8,
    title: 'What situation is a family usually in when they first contact you?',
    desc: 'Describe the typical situation, in their words if you can. No names and no medical details, please.',
    placeholder: 'Usually a parent has started to struggle with…',
    recommend: [50, 200]
  },
  {
    id: 'faq', section: 'The People You Serve', type: 'group', weight: 1.0,
    title: 'What do people ask, and what worries them?',
    desc: 'Every question you answer on the phone twenty times a year is a question the website should answer once. These become your FAQ.',
    fields: [
      { id: 'questions', type: 'longtext', label: 'Questions you hear before people commit', placeholder: 'How much does it cost? How fast can you start? Are the carers trained?…' },
      { id: 'worries', type: 'longtext', label: 'Worries that hold them back', placeholder: 'Letting a stranger into the home, cost, the parent refusing help, what happens if the carer is absent…' }
    ]
  },
  {
    id: 'education', section: 'The People You Serve', type: 'longtext', minWords: 15, weight: 0.8,
    title: 'What would you like to teach the public?',
    desc: 'Public education was one of your goals. Which topics, tips or common mistakes should the website explain? We can turn the best two or three into short advice sections.',
    help: 'Signs that a parent needs help · preventing falls at home · life after a hospital stay · support for family carers · how to choose a care provider',
    placeholder: 'We would like people to understand…',
    recommend: [30, 200]
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Website Goals',
    eyebrow: 'Halfway there',
    title: 'That was the hard part.',
    body: 'From here the questions get shorter. Next: what the website is for, and how a family takes the first step.'
  },

  /* ================= SECTION 6 — WEBSITE GOALS ====================== */
  {
    id: 'goals', section: 'Website Goals', type: 'multi', required: true, weight: 0.4,
    prefill: ['Increase online visibility', 'Recruit staff', 'Educate the public', 'Communicate our vision', 'Generate enquiries', 'Book free assessments'],
    title: 'What should the website achieve?',
    desc: 'These are the goals from our meeting, with online visibility as the main one. Untick anything that is wrong and add anything we missed.',
    options: ['Increase online visibility', 'Generate enquiries', 'Book free assessments', 'Recruit staff', 'Fill training courses', 'Educate the public', 'Communicate our vision', 'Build trust with families'],
    allowOther: true
  },
  {
    id: 'primary_action', section: 'Website Goals', type: 'choice', weight: 0.3,
    title: 'What is the one thing a visitor should do before they leave?',
    desc: 'Just one. The main button on every page will lead there.',
    options: [
      { value: 'Request a free assessment', label: 'Request a free assessment' },
      { value: 'Call or WhatsApp', label: 'Call or send a WhatsApp message' },
      { value: 'Send an enquiry', label: 'Send an enquiry' },
      { value: 'Recommend', label: 'I need your recommendation' }
    ]
  },
  {
    id: 'success', section: 'Website Goals', type: 'longtext', minWords: 15, weight: 0.7,
    title: 'Six months after launch, what would tell you the website worked?',
    desc: "Be concrete. 'More enquiries' is a wish. 'Ten assessment requests a month' is a target we can design for and measure.",
    help: 'Assessment requests per month · job applications · training registrations · appearing on Google for the right searches',
    placeholder: 'Six months after launch…',
    recommend: [30, 150]
  },

  /* ================= SECTION 7 — FREE ASSESSMENT & ENQUIRIES ======== */
  {
    id: 'assessment_type', section: 'Free Assessment', type: 'choice', weight: 0.3,
    title: 'Is the free assessment the same as your “Évaluation à domicile” service?',
    desc: 'Free assessment booking was one of the features from our meeting. We need to know whether these are one offer or two.',
    options: [
      { value: 'Same', label: 'Yes, it is the same thing', hint: 'The home assessment is free' },
      { value: 'Different', label: 'No, the free assessment is a shorter first step', hint: 'For example a first call or visit' },
      { value: 'Not decided', label: 'Not decided yet' }
    ]
  },
  {
    id: 'assessment', section: 'Free Assessment', type: 'group', weight: 1.0,
    title: 'How does the free assessment work?',
    desc: 'The clearer this is, the more families will ask for one.',
    fields: [
      { id: 'where', type: 'choice', label: 'Where does it take place?', options: ['At the client’s home', 'By phone or video', 'At our office', 'Any of these'] },
      { id: 'done_by', type: 'text', label: 'Who does it, and how long it takes', placeholder: 'Our care coordinator, about 45 minutes…' },
      { id: 'outcome', type: 'longtext', label: 'What does the family get from it?', placeholder: 'Advice, a care plan, a quote…' },
      { id: 'conditions', type: 'longtext', label: 'Any conditions or limits?', placeholder: 'Areas covered, no obligation, weekdays only, one per family…' },
      { id: 'reply_time', type: 'choice', label: 'How fast do you reply to a request?', options: ['Within 1 hour', 'The same day', 'Within 24 hours', 'Within 2 working days'] }
    ]
  },
  {
    id: 'booking', section: 'Free Assessment', type: 'multi', weight: 0.4,
    title: 'How should people request an assessment or send an enquiry?',
    desc: 'For a first website we recommend a short request form plus a WhatsApp button: you receive the request, then call back to fix a time. The form will ask for contact details only, never medical information.',
    options: ['Short request form', 'WhatsApp button', 'Phone call', 'Online calendar to choose a time', 'I need your recommendation']
  },

  /* ================= SECTION 8 — RECRUITMENT ======================== */
  {
    id: 'roles', section: 'Recruitment', type: 'multi', weight: 0.4,
    title: 'Which roles do you recruit for?',
    desc: 'Recruitment was one of your goals, so the website will have a clear section for job seekers.',
    options: ['Aides-soignantes / care assistants', 'Nurses', 'Physiotherapists', 'Trainers', 'Office and coordination staff', 'Not recruiting at the moment'],
    allowOther: true
  },
  {
    id: 'hiring', section: 'Recruitment', type: 'group', weight: 1.0,
    showIf: a => !(Array.isArray(a.roles) && a.roles.length === 1 && a.roles[0] === 'Not recruiting at the moment'),
    title: 'How does recruitment work?',
    desc: 'Good applicants decide quickly. Tell us what they need to know.',
    fields: [
      { id: 'requirements', type: 'longtext', label: 'What must applicants have?', placeholder: 'Certificate, experience, certificate of character, driving licence, languages…' },
      { id: 'why_join', type: 'longtext', label: 'Why would someone want to work for Familink?', placeholder: 'Training, flexible hours, work close to home, a career path…' },
      { id: 'apply_how', type: 'choice', label: 'How should people apply?', options: ['Send a CV by email', 'WhatsApp', 'A form on the website', 'I need your recommendation'] },
      { id: 'after_apply', type: 'text', label: 'What happens after they apply?', placeholder: 'Call, interview, checks, trial period…' },
      { id: 'always_open', type: 'choice', label: 'Do you accept applications all year?', options: ['Yes, always', 'Only when we have openings'] }
    ]
  },

  /* ================= SECTION 9 — TESTIMONIALS ======================= */
  {
    id: 'testimonials', section: 'Testimonials', type: 'group', weight: 0.6,
    title: 'Testimonials.',
    desc: 'You asked for testimonials on the website. We will only publish real ones, with the permission of the person who gave them, and we will never pair them with an AI-generated face.',
    fields: [
      { id: 'have', type: 'choice', label: 'Do you have testimonials today?', options: ['Yes, written', 'Yes, Google or Facebook reviews', 'Yes, on video', 'Not yet'] },
      { id: 'from', type: 'text', label: 'From whom?', placeholder: 'Families, trainees, staff, partner doctors…' },
      { id: 'permission', type: 'choice', label: 'Have those people agreed to publication?', options: ['Yes, in writing', 'Yes, verbally', 'Not yet, we will ask', 'Not sure'] },
      { id: 'signature', type: 'choice', label: 'How should they be signed?', options: ['Full name', 'First name and town', 'Initials only', 'I need your recommendation'] }
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Brand',
    eyebrow: 'Beautifully done',
    title: 'Now for the enjoyable part.',
    body: 'The next few questions are about how Familink should look, feel and sound. Trust your first reaction: it is usually the honest one.'
  },

  /* ================= SECTION 10 — BRAND ============================= */
  {
    id: 'logo', section: 'Brand', type: 'group', weight: 0.4,
    title: 'Your logo.',
    desc: 'We noted that Familink creates its own logo. The website colours will follow it, so we need it before the first draft.',
    fields: [
      { id: 'status', type: 'choice', label: 'Where is the logo today?', options: ['Finished, ready to send', 'We are still creating it', 'Not started yet', 'We would like help with it'] },
      { id: 'ready_by', type: 'text', label: 'If not finished: ready by when?', placeholder: 'A date' }
    ]
  },
  {
    id: 'personality', section: 'Brand', type: 'multi', weight: 0.4,
    title: 'If Familink were a person, how would you describe them?',
    desc: 'Pick the three or four that feel most true. This shapes the colours, the images and the tone of every sentence.',
    options: ['Caring', 'Warm', 'Professional', 'Reassuring', 'Respectful', 'Family-like', 'Expert', 'Calm', 'Modern', 'Traditional', 'Dynamic', 'Premium']
  },
  {
    id: 'voice', section: 'Brand', type: 'group', weight: 0.5,
    title: 'Slogan and tone of voice.',
    desc: 'How Familink sounds matters as much as how it looks.',
    fields: [
      { id: 'slogan', type: 'text', label: 'Do you have a slogan or tagline?', placeholder: 'Leave blank if not' },
      { id: 'tone', type: 'choice', label: 'How should the website speak to visitors?', options: ['Warm and personal', 'Professional and reassuring', 'Simple and direct', 'I need your recommendation'] }
    ]
  },
  {
    id: 'brand_colours', section: 'Brand', type: 'group', weight: 0.6,
    title: 'Which colours and fonts represent Familink?',
    desc: 'If you have them, give us the colour codes and font names used in your logo. If not, describe the mood and we will find the palette.',
    fields: [
      { id: 'has_colours', type: 'choice', label: 'Do you already have brand colours?', options: ['Yes, defined', 'Roughly', 'No, help us choose'] },
      { id: 'colours', type: 'text', label: 'Which colours?', placeholder: '#2a7f8f, soft blue, warm white…' },
      { id: 'avoid_colours', type: 'text', label: 'Any colours to avoid?', placeholder: 'Anything that feels wrong for Familink' },
      { id: 'fonts', type: 'text', label: 'Fonts in your logo, if known', placeholder: 'Leave blank if not sure' }
    ]
  },

  /* ================= SECTION 11 — DESIGN ============================ */
  {
    id: 'feeling', section: 'Design', type: 'multi', weight: 0.4,
    prefill: ['Minimal', 'Informative'],
    title: 'What should a visitor feel within three seconds of arriving?',
    desc: 'At our meeting you asked for a minimalist, informative website, so those are ticked. Add the feelings you want that first impression to carry.',
    options: ['Minimal', 'Informative', 'Safe', 'Reassured', 'Cared for', 'Confident', 'Professional', 'Warm', 'Hopeful', 'Modern']
  },
  {
    id: 'references', section: 'Design', type: 'group', weight: 1.0,
    title: 'Websites you like, and websites you do not.',
    desc: "Paste a few links. They do not need to be care websites. Then tell us why: the 'why' is worth more than the link.",
    fields: [
      { id: 'liked', type: 'longtext', label: 'Websites you like, and why', placeholder: 'https://…  I like it because…' },
      { id: 'disliked', type: 'longtext', label: 'Websites or design elements you dislike, and why', placeholder: 'Pop-ups, stock photos, too much text…' }
    ]
  },
  {
    id: 'competitors', section: 'Design', type: 'longtext', minWords: 10, weight: 0.8,
    title: 'Which care providers do families compare you with?',
    desc: 'Names and links if you have them. We will study each one before we start, and make sure your website is clearer than theirs.',
    help: 'For each one: what do they do well, and what do they do badly?',
    placeholder: 'Their names, links, strengths and weaknesses…',
    recommend: [30, 200]
  },

  /* ================= SECTION 12 — IMAGES ============================ */
  {
    id: 'images', section: 'Images', type: 'group', weight: 1.0,
    title: 'The images on your website.',
    desc: 'We noted that the images will be AI-generated. To stay honest with families, we will never present an AI image as a real client, a real carer or a testimonial. Help us make the images feel true to Familink.',
    fields: [
      { id: 'real_photos', type: 'choice', label: 'Do you have real photos we could use as well?', options: ['Yes, of the team and our work', 'A few', 'No, AI images only for now'] },
      { id: 'people', type: 'text', label: 'Who should the images show?', placeholder: 'Older people with their families, carers from the local community…' },
      { id: 'settings', type: 'text', label: 'In which settings?', placeholder: 'Homes, gardens, verandas, a training room…' },
      { id: 'uniform', type: 'text', label: 'Team uniform, if any', placeholder: 'Colour and style, or "no uniform"' },
      { id: 'never_show', type: 'longtext', label: 'Anything the images must never show?', placeholder: 'Hospital scenes, needles, sad or frail images, religious symbols, uniforms that are not yours…' }
    ]
  },

  /* ================= SECTION 13 — WEBSITE STRUCTURE ================= */
  {
    id: 'structure', section: 'Website Structure', type: 'choice', weight: 0.4,
    title: 'We agreed on a small website of two or three pages. Which layout suits you?',
    desc: 'Every layout includes your services, testimonials, the free assessment and contact details. Only the grouping changes.',
    options: [
      { value: 'Home · Services · Join us & Contact', label: 'Home · Services · Join us & Contact', hint: 'Our recommendation: careers and training get their own space' },
      { value: 'Home · Services · Contact', label: 'Home · Services · Contact', hint: 'Careers and training become sections of the Home page' },
      { value: 'Home · Contact', label: 'Home · Contact', hint: 'One long page with everything, plus a contact page' },
      { value: 'Recommend', label: 'I need your recommendation' }
    ]
  },
  {
    id: 'features', section: 'Website Structure', type: 'multi', weight: 0.5,
    prefill: ['Testimonials', 'Free assessment request', 'Enquiry form'],
    title: 'Which features should the website include?',
    desc: 'The first three come from our meeting. Add only what Familink genuinely needs: every extra feature is one more thing to keep up to date.',
    options: ['Testimonials', 'Free assessment request', 'Enquiry form', 'WhatsApp button', 'Click-to-call button', 'Google Map', 'FAQ', 'Advice articles', 'Job applications', 'Training registration', 'English / French switch'],
    allowOther: true
  },

  /* ================= SECTION 14 — CONTACT =========================== */
  {
    id: 'contact', section: 'Contact Details', type: 'group', weight: 1.0,
    title: 'Contact details for the website.',
    desc: 'Exactly as they should be published. Leave out anything that should stay private.',
    fields: [
      { id: 'phone', type: 'text', label: 'Phone number to publish', placeholder: '+230…' },
      { id: 'whatsapp', type: 'text', label: 'WhatsApp number', placeholder: '+230…' },
      { id: 'email', type: 'text', label: 'Email address to publish', placeholder: 'contact@…' },
      { id: 'requests_to', type: 'text', label: 'Email for website requests', placeholder: 'Only if different from the one above' },
      { id: 'address', type: 'text', label: 'Office address', placeholder: 'Street, town' },
      { id: 'show_address', type: 'choice', label: 'Should the address appear on the website?', options: ['Yes, full address', 'Town only', 'No'] },
      { id: 'hours', type: 'text', label: 'Opening hours', placeholder: 'Mon–Fri 8:30–17:00, Sat 9:00–12:00' },
      { id: 'out_of_hours', type: 'choice', label: 'Can families reach you outside these hours?', options: ['Yes, 24/7', 'Evenings and weekends', 'No, office hours only'] }
    ]
  },
  {
    id: 'social', section: 'Contact Details', type: 'group', weight: 0.6,
    title: 'Where else is Familink online?',
    desc: 'Paste what you have and leave the rest blank.',
    fields: [
      { id: 'facebook',  type: 'url', label: 'Facebook' },
      { id: 'instagram', type: 'url', label: 'Instagram' },
      { id: 'linkedin',  type: 'url', label: 'LinkedIn' },
      { id: 'tiktok',    type: 'url', label: 'TikTok' },
      { id: 'youtube',   type: 'url', label: 'YouTube' },
      { id: 'gbp_link',  type: 'url', label: 'Google Business Profile' }
    ]
  },

  /* ================= SECTION 15 — GOOGLE & SEARCH =================== */
  {
    id: 'keywords', section: 'Google & Search', type: 'longtext', minWords: 5, weight: 0.6,
    title: 'What would a family type into Google to find a service like yours?',
    desc: 'Online visibility is your main goal, so this matters. Write the words a worried son or daughter would use, in every language they would use them.',
    help: 'One per line. Five to fifteen is plenty.',
    placeholder: 'aide-soignante à domicile\nhome care for elderly parents\nphysiotherapy at home',
    recommend: [10, 80]
  },
  {
    id: 'gbp', section: 'Google & Search', type: 'choice', weight: 0.2,
    title: 'Does Familink have a Google Business Profile?',
    desc: 'It is the listing that appears on Google Maps. For a local care provider it often brings more calls than the website itself.',
    options: [
      { value: 'Yes, active', label: 'Yes, and we use it' },
      { value: 'Yes, neglected', label: 'It exists, but we do not look after it' },
      { value: 'No', label: 'No' },
      { value: 'Not sure', label: "I'm not sure" }
    ]
  },
  {
    id: 'owns', section: 'Google & Search', type: 'multi', weight: 0.4,
    title: 'Which of these does Familink already have?',
    desc: 'If you are unsure about any of them, leave them unticked and we will check for you.',
    options: ['A website', 'A domain name', 'A business email address', 'Website hosting', 'None of these']
  },
  {
    id: 'domain', section: 'Google & Search', type: 'text', weight: 0.2,
    showIf: a => picked(a, 'owns', 'A website') || picked(a, 'owns', 'A domain name'),
    title: 'What is the address of your website or domain?',
    desc: 'We will check what is there today and who manages it.',
    placeholder: 'www.…'
  },

  /* ================= SECTION 16 — LEGAL & PRIVACY =================== */
  {
    id: 'legal', section: 'Legal & Privacy', type: 'group', weight: 0.8,
    title: 'Legal details and healthcare claims.',
    desc: 'A care website must not promise results or use titles that need a registration it cannot show. We will mark every claim that needs your confirmation before launch.',
    fields: [
      { id: 'registered_name', type: 'text', label: 'Registered company name', placeholder: 'As on your registration certificate' },
      { id: 'brn', type: 'text', label: 'BRN, if it should be shown', placeholder: 'Business Registration Number, or leave blank' },
      { id: 'privacy_policy', type: 'choice', label: 'Do you have a privacy policy?', options: ['Yes', 'No, please prepare a draft for our review', 'Not sure'] },
      { id: 'claims_rules', type: 'longtext', label: 'Rules you must follow, or words you must not use', placeholder: 'Titles such as nurse or physiotherapist, claims about results, rules from a ministry or professional body…' }
    ]
  },

  /* ================= SECTION 17 — FUTURE PLANS ====================== */
  {
    id: 'equipment', section: 'Future Plans', type: 'group', weight: 0.8,
    title: 'Medical equipment: your plans.',
    desc: 'We noted that you plan to sell medical equipment later. We will not build a shop now, but we will plan the website so it can grow into one.',
    fields: [
      { id: 'what', type: 'longtext', label: 'What kind of equipment?', placeholder: 'Wheelchairs, walkers, care beds, bathroom aids…' },
      { id: 'sell_rent', type: 'choice', label: 'Sell, rent or both?', options: ['Sell', 'Rent', 'Both', 'Not decided'] },
      { id: 'when', type: 'choice', label: 'When do you expect to start?', options: ['Within 6 months', 'In 6 to 12 months', 'Later', 'Not decided'] },
      { id: 'ordering', type: 'choice', label: 'How should people order, later on?', options: ['Online shop with payment', 'Catalogue with an enquiry button', 'Not decided', 'I need your recommendation'] },
      { id: 'mention_now', type: 'choice', label: 'Should the first website mention it?', options: ['Yes, as “coming soon”', 'No, not until it is ready', 'I need your recommendation'] }
    ]
  },
  {
    id: 'other_services', section: 'Future Plans', type: 'text', weight: 0.3,
    title: 'Any other services you plan to add in the next year?',
    desc: 'So we leave room for them now.',
    placeholder: 'Leave blank if none',
    optional: true
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Timeline & Approval',
    eyebrow: 'Nearly finished',
    title: 'Just the practical details now.',
    body: 'Dates, who approves the work, and what you can send us. These questions move quickly.'
  },

  /* ================= SECTION 18 — TIMELINE & APPROVAL =============== */
  {
    id: 'timeline', section: 'Timeline & Approval', type: 'group', weight: 0.4,
    prefill: { draft: 'End of December 2026', launch: 'End of January 2027' },
    title: 'Your dates.',
    desc: 'These are the dates from our meeting. Change them if anything has moved.',
    fields: [
      { id: 'draft', type: 'text', label: 'First draft' },
      { id: 'launch', type: 'text', label: 'Launch' },
      { id: 'reason', type: 'text', label: 'Reason or event behind these dates', placeholder: 'Leave blank if not' }
    ]
  },
  {
    id: 'approval', section: 'Timeline & Approval', type: 'group', weight: 0.5,
    title: 'Who approves the website?',
    desc: 'Knowing this now keeps the draft from waiting on the wrong person.',
    fields: [
      { id: 'approver', type: 'text', label: 'Who gives final approval?', placeholder: 'Name and role' },
      { id: 'reviewers', type: 'text', label: 'Who else gives feedback on drafts?', placeholder: 'Names, or "nobody else"' },
      { id: 'feedback_how', type: 'choice', label: 'How do you prefer to give feedback?', options: ['Written comments by email', 'WhatsApp messages or voice notes', 'A short call', 'A meeting'] }
    ]
  },
  {
    id: 'assets_have', section: 'Timeline & Approval', type: 'multi', weight: 0.4,
    title: 'Which of these can you send us?',
    desc: 'Tick everything that exists today, even if it is not perfect.',
    help: 'There is nothing to attach here. When we have read your answers, we will email you to collect the files.',
    options: ['Logo files', 'Brand colours or guidelines', 'Company profile or brochure', 'Real photos of the team or premises', 'Copies of certificates and approvals', 'Testimonials', 'Training course details', 'Price list', 'Flyers or social media posts']
  },
  /* The upload screen is disabled via CONFIG.allowUploads (attachments require a
     paid Formspree plan). Set it back to true to restore this screen. */
  {
    id: 'uploads', section: 'Timeline & Approval', type: 'files', weight: 0.8,
    title: 'Send us whatever you have.',
    desc: 'Drag anything useful into the area below: logo, photos, brochures, certificates. Nothing needs to be tidy or final.',
    help: 'If a file is too large, email it to us afterwards and we will match it to your answers.'
  },

  /* ================= SECTION 19 — FINAL THOUGHTS ==================== */
  {
    id: 'anything_else', section: 'Final Thoughts', type: 'longtext', weight: 0.6,
    title: 'Is there anything else we should know, or avoid?',
    desc: 'Context we could not have thought to ask for, or words, claims and images you would not want published under the Familink name.',
    placeholder: 'One thing worth mentioning…',
    optional: true,
    recommend: [20, 300]
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'submit',
    title: "That's everything.",
    body: "Thank you for the time and care you have put into this. We will read every answer before we start the first draft of the Familink website.",
    note: 'You can still go back and change any answer before you send.'
  }
];
