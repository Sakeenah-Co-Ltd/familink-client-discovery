/* ============================================================================
   QUESTIONS — the entire interview script lives here.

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
   ==========================================================================*/

const SCREENS = [

  /* ------------------------------------------------------------------ */
  {
    type: 'welcome',
    title: "Let's build your website<br>the right way.",
    body: [
      "We don't believe great websites start with colours or layouts. They start with understanding your business.",
      "This interview helps us understand your company, your customers, your goals, your services, your personality and your competitive advantage."
    ],
    influences: ['the design', 'the structure', 'the content', 'the user experience', 'the calls-to-action', 'the SEO strategy'],
    closing: [
      "Take your time. There are no right or wrong answers.",
      "Imagine you're explaining your business to someone who knows absolutely nothing about it. The more context you give us, the more accurately we can represent your business online."
    ]
  },

  /* ================= SECTION 1 — ABOUT YOU ========================== */
  {
    id: 'name', section: 'About You', type: 'text', required: true, weight: 0.3,
    title: 'Hi 👋<br>What should we call you?',
    desc: "We'd love to know who we're speaking with.",
    placeholder: 'Your name',
    autocomplete: 'name'
  },
  {
    id: 'role', section: 'About You', type: 'text', weight: 0.3,
    title: 'And what do you do at the business?',
    desc: 'It helps us pitch the conversation at the right level — and know whose voice the website should carry.',
    help: 'Founder · Managing Director · Marketing Lead · Operations',
    placeholder: 'Your role',
    autocomplete: 'organization-title'
  },
  {
    id: 'email', section: 'About You', type: 'text', inputType: 'email', required: true, weight: 0.3,
    title: "What's the best email address to reach you on?",
    desc: "Everything we send — drafts, previews, questions — will land here. We'll never share it.",
    placeholder: 'you@company.com',
    autocomplete: 'email'
  },
  {
    id: 'phone', section: 'About You', type: 'text', inputType: 'tel', weight: 0.3,
    title: 'And a phone number, in case something is faster said than typed?',
    desc: 'Entirely optional. We only ever call when it genuinely saves you time.',
    placeholder: '+44 7700 900000',
    autocomplete: 'tel'
  },
  {
    id: 'comms', section: 'About You', type: 'multi', weight: 0.3,
    title: 'How would you prefer we stay in touch?',
    desc: 'Choose everything that works for you. We will default to the first one you pick.',
    options: ['WhatsApp', 'Phone', 'Email', 'Microsoft Teams', 'Google Meet']
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'About Your Business',
    eyebrow: 'Nice to meet you',
    title: 'Now, tell us about the business.',
    body: 'This next section is the heart of the whole interview. Everything we design — every page, every headline, every button — grows out of what you write here. Take your time with it.'
  },

  /* ================= SECTION 2 — ABOUT YOUR BUSINESS =============== */
  {
    id: 'business_name', section: 'About Your Business', type: 'text', required: true, weight: 0.3,
    title: 'What is the name of your business?',
    desc: 'Exactly as you would like it to appear on the website — including any Ltd, Co or &amp; that matters to you.',
    placeholder: 'Business name',
    autocomplete: 'organization'
  },
  {
    id: 'has_website', section: 'About Your Business', type: 'choice', weight: 0.2,
    title: 'Do you already have a website?',
    desc: "There's no wrong answer here. An honest starting point is worth more than a flattering one.",
    options: [
      { value: 'Yes', label: 'Yes, we have one', hint: 'Live and online today' },
      { value: 'In progress', label: "It's in progress", hint: 'Half-built, paused, or unfinished' },
      { value: 'No', label: 'No, this is our first', hint: 'Starting with a blank page' }
    ]
  },
  {
    id: 'website_url', section: 'About Your Business', type: 'text', inputType: 'url', weight: 0.2,
    showIf: a => a.has_website === 'Yes' || a.has_website === 'In progress',
    title: 'Perfect — where can we find it?',
    desc: "We'll study it closely before we design anything. What works, what doesn't, and what's worth keeping.",
    placeholder: 'https://'
  },
  {
    id: 'what_you_do', section: 'About Your Business', type: 'longtext', required: true, minWords: 40, weight: 1.2,
    title: 'What does your business actually do?',
    desc: "Imagine you're explaining it to someone you've just met, who has never heard of your industry.",
    help: 'What do you do? Who do you help? Why does your business exist?',
    placeholder: 'We help…',
    recommend: [100, 300]
  },
  {
    id: 'story', section: 'About Your Business', type: 'longtext', minWords: 30, weight: 1.0,
    title: 'Tell us your story.',
    desc: 'How did the business start? What inspired it? Origin stories are the single most under-used asset on the internet — and they build trust faster than any design ever will.',
    help: 'Where were you before this? What made you take the leap? What were the early days like?',
    placeholder: 'It started when…',
    recommend: [100, 250]
  },
  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'About Your Business',
    eyebrow: 'Thank you',
    title: 'That is genuinely useful.',
    body: 'Most briefs never get this far. The next four questions are the ones that shape your homepage more than any design decision we will make — so they are worth slowing down for.'
  },

  {
    id: 'problem', section: 'About Your Business', type: 'longtext', minWords: 25, weight: 0.8,
    title: 'What problem do you solve?',
    desc: "Describe the situation your customer is in the moment before they find you. What is frustrating, expensive, confusing or broken for them?",
    placeholder: 'Before working with us, our customers usually…',
    recommend: [80, 200]
  },
  {
    id: 'why_you', section: 'About Your Business', type: 'longtext', minWords: 25, weight: 0.9,
    title: 'Why should customers choose you over anyone else?',
    desc: "Be specific and be bold. 'Quality service' and 'great customer care' are what everybody says — so they say nothing at all. What is genuinely true of you and not of your competitors?",
    help: 'Years of experience · a certification others lack · a guarantee · speed · a method you invented · people you employ',
    placeholder: 'What genuinely sets us apart is…',
    recommend: [80, 250]
  },
  {
    id: 'one_liner', section: 'About Your Business', type: 'text', maxChars: 160, weight: 0.6,
    title: 'Now describe your business in a single sentence.',
    desc: 'The hardest question in the whole interview. This often becomes the first line a visitor reads on your homepage.',
    help: 'Try: "We help [who] to [do what] without [the usual pain]."',
    placeholder: 'We help…'
  },
  {
    id: 'personality', section: 'About Your Business', type: 'multi', weight: 0.4,
    title: 'If your business were a person, how would you describe them?',
    desc: 'Pick the three or four that feel most true. This shapes typography, colour, imagery and the tone of every word we write.',
    options: ['Professional', 'Luxury', 'Friendly', 'Innovative', 'Traditional', 'Modern', 'Reliable', 'Premium', 'Bold', 'Understated', 'Warm', 'Technical']
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Services',
    eyebrow: 'Amazing',
    title: "You're doing great.",
    body: 'Your answers are already giving us a much clearer understanding of your business. Next, we want to know exactly what you sell — and, just as importantly, what you would rather sell more of.'
  },

  /* ================= SECTION 3 — SERVICES ========================== */
  {
    id: 'services', section: 'Services', type: 'longtext', required: true, minWords: 40, weight: 1.4,
    title: 'What products or services do you offer?',
    desc: 'List each one and describe it in a sentence or two. This list usually becomes the structure of your Services section, so completeness pays you back.',
    help: 'One per line works nicely. Include anything you offer even occasionally.',
    placeholder: '1. …\n2. …\n3. …',
    recommend: [150, 400]
  },
  {
    id: 'revenue_services', section: 'Services', type: 'longtext', minWords: 10, weight: 0.6,
    title: 'Which of those actually generate the most revenue?',
    desc: 'Money tells the truth about a business. We want the design to give your most valuable work the most prominent position.',
    placeholder: 'The bulk of our revenue comes from…',
    recommend: [40, 120]
  },
  {
    id: 'promote_services', section: 'Services', type: 'longtext', minWords: 10, weight: 0.6,
    title: 'And which would you most like to grow?',
    desc: "These are not always the same thing. If there's work you want more of — higher margin, more enjoyable, more scalable — the website can actively steer people towards it.",
    placeholder: "We'd love more…",
    recommend: [40, 120]
  },
  {
    id: 'deprioritise', section: 'Services', type: 'longtext', weight: 0.4,
    title: 'Is there anything you no longer want to highlight?',
    desc: 'Services you have outgrown, discontinued, or simply do not enjoy. Leaving them off the website is one of the quietest ways to change the kind of enquiries you receive.',
    placeholder: "We'd rather not lead with…",
    optional: true
  },
  {
    id: 'pricing', section: 'Services', type: 'group', weight: 0.8,
    title: 'How should we handle pricing?',
    desc: 'Showing prices filters out the wrong enquiries. Hiding them invites conversation. Both are valid strategies — it depends entirely on what you sell.',
    fields: [
      { id: 'has_prices', type: 'choice', label: 'Do your services have set prices?', options: ['Yes, fixed', 'From / starting at', 'Quoted per project', 'No fixed pricing'] },
      { id: 'show_prices', type: 'choice', label: 'Should prices appear on the website?', options: ['Yes, show them', 'Show starting prices only', 'No, keep them off'] },
      { id: 'pricing_notes', type: 'longtext', label: 'Anything we should know about your pricing?', placeholder: 'Ranges, packages, minimums, how you quote…' }
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Your Customers',
    eyebrow: 'Fantastic',
    title: 'The next section focuses on your customers.',
    body: 'Understanding them is what allows us to design a website that actually converts, rather than one that simply looks good. The more precisely you can picture them, the more precisely we can write for them.'
  },

  /* ================= SECTION 4 — YOUR CUSTOMERS ==================== */
  {
    id: 'ideal_customer', section: 'Your Customers', type: 'longtext', required: true, minWords: 35, weight: 1.1,
    title: 'Who are your ideal customers?',
    desc: 'Not everyone who could buy from you — the ones you wish you had ten more of. Describe them as though you were describing a real person you have worked with.',
    help: 'What do they do? What do they care about? What does a good one look like?',
    placeholder: 'Our best customers tend to be…',
    recommend: [100, 250]
  },
  {
    id: 'customer_location', section: 'Your Customers', type: 'text', weight: 0.3,
    title: 'And where are they, geographically?',
    desc: 'This shapes both your SEO strategy and how local — or how global — the website should feel.',
    placeholder: 'e.g. London and the South East, or worldwide',
    help: 'Cities, regions, countries — or "anywhere with an internet connection".'
  },
  {
    id: 'customer_profile', section: 'Your Customers', type: 'group', weight: 0.8,
    title: 'Help us picture them a little more precisely.',
    desc: 'A few short answers here save us a great deal of guessing later.',
    fields: [
      { id: 'b2b_b2c', type: 'choice', label: 'Are you selling to individuals or businesses?', options: ['Individuals (B2C)', 'Businesses (B2B)', 'Both'] },
      { id: 'industries', type: 'text', label: 'Which industries do they work in?', placeholder: 'Construction, healthcare, hospitality…' },
      { id: 'age_groups', type: 'text', label: 'Roughly what age groups?', placeholder: '30–55, or "all ages"' }
    ]
  },
  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Your Customers',
    eyebrow: 'Good',
    title: 'Now the part most businesses skip.',
    body: 'The next four questions are about what your customers think and worry about before they ever contact you. Answer them well and your website will do a great deal of selling before you speak to anybody.'
  },

  {
    id: 'customer_problems', section: 'Your Customers', type: 'longtext', minWords: 25, weight: 0.8,
    title: 'What problems do they usually arrive with?',
    desc: "In their words, not yours. The closer the website's language is to the sentence already running through their head, the more it will feel like it was written for them.",
    placeholder: 'They usually come to us because…',
    recommend: [80, 200]
  },
  {
    id: 'customer_questions', section: 'Your Customers', type: 'longtext', minWords: 20, weight: 0.7,
    title: 'What do they ask you before they commit?',
    desc: 'Every question you answer on the phone twenty times a year is a question your website should answer once, permanently. These often become your FAQ section — and quietly do a great deal of selling.',
    placeholder: 'How much does it cost? How long does it take? Do you…',
    recommend: [60, 200]
  },
  {
    id: 'customer_objections', section: 'Your Customers', type: 'longtext', minWords: 20, weight: 0.8,
    title: 'And what stops them from buying?',
    desc: 'Hesitations, worries, past bad experiences, price anxiety. A website that names a fear out loud disarms it. A website that ignores it lets it win.',
    placeholder: 'They worry that…',
    recommend: [60, 200]
  },
  {
    id: 'trust_builders', section: 'Your Customers', type: 'longtext', minWords: 20, weight: 0.7,
    title: 'What would make them trust you completely?',
    desc: 'Proof beats persuasion, every single time. Tell us what proof exists — we will design the website around it.',
    help: 'Reviews · accreditations · named clients · guarantees · photographs of real work · years in business · insurance',
    placeholder: 'They trust us once they see…',
    recommend: [60, 200]
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Website Goals',
    eyebrow: 'Halfway there',
    title: 'That was the hard part.',
    body: "You've now told us more about your business than most briefs contain in total. From here the questions get shorter and quicker. Next: what this website is actually for."
  },

  /* ================= SECTION 5 — WEBSITE GOALS ===================== */
  {
    id: 'goals', section: 'Website Goals', type: 'multi', required: true, weight: 0.5,
    title: 'Why are you building this website?',
    desc: 'Select everything that applies — but be honest about which matter most. A website that tries to do nine things does none of them well.',
    options: ['Generate leads', 'Receive quote requests', 'Showcase portfolio', 'Build trust', 'Increase sales', 'Book appointments', 'Sell products', 'Recruit employees', 'Provide information'],
    allowOther: true
  },
  {
    id: 'primary_action', section: 'Website Goals', type: 'longtext', minWords: 10, weight: 0.6,
    title: 'What is the one thing a visitor should do before they leave?',
    desc: 'Just one. Everything else on the page exists to make that single action feel like the obvious next step.',
    placeholder: 'Ideally they would…',
    recommend: [30, 120]
  },
  {
    id: 'success_vision', section: 'Website Goals', type: 'longtext', minWords: 25, weight: 0.9,
    title: 'It is six months from now and the website has worked. What happened?',
    desc: "Be concrete. 'More enquiries' is a wish. 'Ten qualified quote requests a month from commercial clients' is a target we can design towards, and measure against.",
    placeholder: 'Six months from now…',
    recommend: [60, 200]
  },

  /* ================= SECTION 6 — CONTENT =========================== */
  {
    id: 'assets_have', section: 'Content', type: 'multi', weight: 0.5,
    title: 'What do you already have?',
    desc: "Tick everything that exists today, even if it's imperfect or out of date. Knowing what we're starting with tells us what we need to create.",
    help: 'Once we have read your answers we will email you to collect the files themselves — there is nothing to attach here.',
    options: ['Logo', 'Brand guidelines', 'Company profile', 'Brochure', 'Photos', 'Videos', 'Testimonials', 'Case studies', 'Certificates', 'Awards', 'FAQs', 'Policies', 'Other documents']
  },
  /* The upload screen is disabled via CONFIG.allowUploads (attachments require a
     paid Formspree plan). Set it back to true to restore this screen. */
  {
    id: 'uploads', section: 'Content', type: 'files', weight: 0.8,
    title: 'Send us whatever you have.',
    desc: 'Drag anything useful into the area below — logos, photographs, brochures, documents. Nothing needs to be tidy or final.',
    help: 'If a file is too large, email it to us afterwards and we will match it to your submission.'
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Branding',
    eyebrow: 'Beautifully done',
    title: 'Now for the enjoyable part.',
    body: 'The next few sections are about how your business should look, feel and sound. Trust your instincts here — first reactions are usually more honest than considered ones.'
  },

  /* ================= SECTION 7 — BRANDING ========================== */
  {
    id: 'brand_description', section: 'Branding', type: 'longtext', minWords: 20, weight: 0.8,
    title: 'Describe your brand.',
    desc: 'Not the logo — the impression. If someone walked away from your website and had to describe you in three words to a friend, which three words would you want them to use?',
    placeholder: 'We want to come across as…',
    recommend: [50, 180]
  },
  {
    id: 'brand_colours', section: 'Branding', type: 'group', weight: 0.6,
    title: 'Which colours represent your business?',
    desc: 'If you already have brand colours, give us the hex codes if you can. If not, describe the mood — we will find the palette.',
    fields: [
      { id: 'has_brand_colours', type: 'choice', label: 'Do you already have brand colours?', options: ['Yes, defined', 'Roughly', 'No, help us choose'] },
      { id: 'colours', type: 'text', label: 'Which colours?', placeholder: '#387b5b, deep green, warm off-white…' },
      { id: 'avoid_colours', type: 'text', label: 'Any colours to avoid?', placeholder: 'Anything that feels wrong for you' }
    ]
  },
  {
    id: 'fonts', section: 'Branding', type: 'text', weight: 0.3,
    title: 'Any thoughts on typography?',
    desc: "Leave this blank without a moment's guilt — choosing type is our job. But if you already have a typeface, or love one, tell us.",
    placeholder: 'Inter, Söhne, a classic serif…',
    optional: true
  },
  {
    id: 'feeling', section: 'Branding', type: 'multi', weight: 0.4,
    title: 'What should a visitor feel within three seconds of arriving?',
    desc: 'People judge a website before they read a word of it. Choose the feelings you want that instant judgement to land on.',
    options: ['Professional', 'Inspired', 'Excited', 'Confident', 'Safe', 'Luxury', 'Modern', 'Friendly', 'Minimal', 'Corporate']
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Design Preferences',
    eyebrow: 'Lovely',
    title: 'Let us borrow your taste for a moment.',
    body: 'Designers learn more from three websites you love than from three pages of adjectives. The next few questions are about what you admire, what you cannot stand, and who you are up against.'
  },

  /* ================= SECTION 8 — DESIGN PREFERENCES ================ */
  {
    id: 'sites_loved', section: 'Design Preferences', type: 'longtext', minWords: 20, weight: 1.0,
    title: 'Show us websites you love.',
    desc: "Paste two or three links — they don't need to be in your industry. Then tell us why. The 'why' is worth ten times the link itself.",
    help: 'stripe.com — because it explains something complicated without ever feeling heavy.',
    placeholder: 'https://… — I love it because…',
    recommend: [60, 250]
  },
  {
    id: 'sites_disliked', section: 'Design Preferences', type: 'longtext', minWords: 15, weight: 0.7,
    title: 'And websites you dislike.',
    desc: 'Just as useful. Knowing what makes you wince keeps us from wasting a round of design discovering it.',
    placeholder: 'https://… — it feels…',
    recommend: [40, 200]
  },
  {
    id: 'competitors', section: 'Design Preferences', type: 'longtext', minWords: 15, weight: 0.8,
    title: 'Who are your competitors?',
    desc: 'Names and links, if you have them. We will look at all of them properly before we begin.',
    help: 'Also tell us: what do they do well?',
    placeholder: 'Their names, links, and what they get right…',
    recommend: [50, 200]
  },
  {
    id: 'do_better', section: 'Design Preferences', type: 'longtext', minWords: 15, weight: 0.7,
    title: 'What should your website do better than theirs?',
    desc: 'This is where the strategy sharpens. Be specific and be competitive — this is not the moment for modesty.',
    placeholder: 'Ours should…',
    recommend: [40, 200]
  },

  /* ================= SECTION 9 — STRUCTURE ========================= */
  {
    id: 'pages', section: 'Website Structure', type: 'multi', weight: 0.5,
    title: 'Which pages do you think you will need?',
    desc: "A first instinct is all we're after. We will propose a final structure, and we may well recommend fewer pages than you expect — clarity nearly always beats volume.",
    options: ['Home', 'About', 'Services', 'Portfolio', 'Projects', 'Gallery', 'Blog', 'Careers', 'Contact', 'FAQ', 'Testimonials', 'Team', 'Downloads'],
    allowOther: true
  },

  /* ================= SECTION 10 — FEATURES ========================= */
  {
    id: 'features', section: 'Features', type: 'multi', weight: 0.5,
    title: 'And which features do you need?',
    desc: 'Choose what your business genuinely needs, not everything that sounds appealing. Every feature you add is one more thing to maintain.',
    options: ['Contact form', 'WhatsApp button', 'Maps', 'Booking system', 'Payments', 'Customer portal', 'Downloads', 'Newsletter', 'Blog', 'Live chat', 'Search', 'Multiple languages', 'Events', 'Careers board'],
    allowOther: true
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'SEO',
    eyebrow: 'Almost there',
    title: 'Three short sections to go.',
    body: 'The remaining questions are practical rather than strategic — how people find you, where you already exist online, and what you already own. They move quickly.'
  },

  /* ================= SECTION 11 — SEO ============================== */
  {
    id: 'seo_locations', section: 'SEO', type: 'text', weight: 0.3,
    title: 'Which cities or countries do you serve?',
    desc: 'Search engines reward specificity. Every place you name is a place we can help you rank.',
    placeholder: 'London, Manchester, or "nationwide"'
  },
  {
    id: 'keywords', section: 'SEO', type: 'longtext', minWords: 10, weight: 0.7,
    title: 'What would someone type into Google to find a business like yours?',
    desc: "Write the words your customer would use, not the words your industry uses. They are almost never the same.",
    help: 'One per line. Aim for five to fifteen.',
    placeholder: 'commercial roofing london\nflat roof repair near me',
    recommend: [20, 100]
  },
  {
    id: 'seo_competitors', section: 'SEO', type: 'text', weight: 0.3,
    title: 'Who currently appears above you on Google?',
    desc: 'If you have ever searched for yourself and felt a little annoyed — tell us who annoyed you.',
    placeholder: 'Names or links',
    optional: true
  },
  {
    id: 'seo_history', section: 'SEO', type: 'choice', weight: 0.2,
    title: 'Have you done any SEO before?',
    desc: 'Past work, good or bad, changes where we begin.',
    options: [
      { value: 'Yes, ongoing', label: 'Yes, and it is ongoing' },
      { value: 'Yes, previously', label: 'We did, but it stopped' },
      { value: 'No', label: 'Never' },
      { value: 'Not sure', label: "I'm honestly not sure" }
    ]
  },
  {
    id: 'gbp', section: 'SEO', type: 'choice', weight: 0.2,
    title: 'Do you have a Google Business Profile?',
    desc: 'For local businesses this quietly drives more enquiries than the website itself. If you do not have one, we will set it up.',
    options: [
      { value: 'Yes, active', label: 'Yes, and we use it' },
      { value: 'Yes, neglected', label: 'It exists, but we ignore it' },
      { value: 'No', label: 'No' },
      { value: 'Not sure', label: "I'm not sure" }
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Social Presence',
    eyebrow: 'Nearly finished',
    title: 'Just the housekeeping now.',
    body: 'What follows is a short inventory: where you already exist online, and what you already own. Skip anything you are unsure about — we will check on your behalf.'
  },

  /* ================= SECTION 12 — SOCIAL =========================== */
  {
    id: 'social', section: 'Social Presence', type: 'group', weight: 1.0,
    title: 'Where else do you exist online?',
    desc: 'Paste in whatever you have and leave the rest blank. We will connect the ones worth connecting — and gently suggest closing anything abandoned.',
    fields: [
      { id: 'facebook',  type: 'url', label: 'Facebook' },
      { id: 'instagram', type: 'url', label: 'Instagram' },
      { id: 'linkedin',  type: 'url', label: 'LinkedIn' },
      { id: 'tiktok',    type: 'url', label: 'TikTok' },
      { id: 'youtube',   type: 'url', label: 'YouTube' },
      { id: 'x',         type: 'url', label: 'X' },
      { id: 'pinterest', type: 'url', label: 'Pinterest' },
      { id: 'gbp_link',  type: 'url', label: 'Google Business' }
    ]
  },

  /* ================= SECTION 13 — TECHNICAL ======================== */
  {
    id: 'owns', section: 'Technical', type: 'multi', weight: 0.5,
    title: 'Which of these do you already own?',
    desc: 'If you are unsure about any of them, leave them unticked — we will check on your behalf. It is a very common answer.',
    options: ['Domain name', 'Hosting', 'Business email', 'Google Analytics', 'Search Console', 'Cloudflare', 'A CMS']
  },
  {
    id: 'who_manages', section: 'Technical', type: 'text', weight: 0.3,
    title: 'Who looks after your website today?',
    desc: 'A previous agency, a friend, a family member, or nobody at all. Knowing this tells us who we may need to collect access from.',
    placeholder: 'A name, an agency, or "nobody"',
    optional: true
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'statement', section: 'Final Thoughts',
    eyebrow: 'Last section',
    title: 'One final set of questions.',
    body: 'This is your space. Anything that has been sitting at the back of your mind while you answered everything else — a worry, a constraint, a hope — belongs here.'
  },

  /* ================= SECTION 14 — FINAL THOUGHTS =================== */
  {
    id: 'anything_else', section: 'Final Thoughts', type: 'longtext', weight: 0.8,
    title: 'Is there anything else you would like us to know?',
    desc: 'Context we could not have thought to ask for. This box has produced some of the most useful sentences we have ever been given.',
    placeholder: 'One thing worth mentioning…',
    optional: true,
    recommend: [40, 300]
  },
  {
    id: 'avoid', section: 'Final Thoughts', type: 'longtext', weight: 0.5,
    title: 'Anything you would like us to avoid?',
    desc: 'Words, colours, imagery, claims, comparisons. Anything that would make you uncomfortable to see published under your name.',
    placeholder: 'Please avoid…',
    optional: true
  },
  {
    id: 'compliance', section: 'Final Thoughts', type: 'longtext', weight: 0.5,
    title: 'Any legal or compliance requirements?',
    desc: 'Regulated industries, required disclaimers, data handling obligations, professional body rules. It is far cheaper to design around these than to retrofit them.',
    placeholder: 'We are regulated by…',
    optional: true
  },
  {
    id: 'accessibility', section: 'Final Thoughts', type: 'longtext', weight: 0.4,
    title: 'Any accessibility requirements?',
    desc: 'We build to WCAG 2.2 AA as standard. If you have a specific obligation — a public-sector contract, a formal audit, a particular assistive technology — tell us now.',
    placeholder: 'We need to meet…',
    optional: true
  },
  {
    id: 'deadline', section: 'Final Thoughts', type: 'text', weight: 0.3,
    title: 'Is there a date this needs to be live by?',
    desc: 'A launch, an exhibition, a season, a funding round. A real deadline changes how we sequence the work.',
    placeholder: 'A date, or "no fixed deadline"',
    optional: true
  },
  {
    id: 'complete_success', section: 'Final Thoughts', type: 'longtext', minWords: 20, weight: 0.8,
    title: 'Finally — what would make this project a complete success for you?',
    desc: 'Not for the website. For you. The answer to this is what we will hold ourselves to.',
    placeholder: 'This project succeeds if…',
    recommend: [50, 200]
  },

  /* ------------------------------------------------------------------ */
  {
    type: 'submit',
    title: "That's everything.",
    body: "Thank you for the time and thought you've put into this. Before we begin designing, we will read every word of it carefully — twice.",
    note: 'You can still go back and change any answer before you send.'
  }
];
