// Every claim on the landing page lives here, so it can be checked against the code in one place.
// Sources are noted beside each block. Examples use fictional businesses and people.

export type ShotName =
  | "leads" | "customer" | "lead" | "inbox" | "email" | "calls" | "calendar"
  | "tasks" | "workflows" | "reports" | "knowledge" | "dashboard";

/** Pixel sizes of the exported screenshots (public/landing/shots.json). */
export const SHOTS: Record<string, { w: number; h: number; widths: number[] }> = {
  dashboard: { w: 2880, h: 1800, widths: [1920, 1280, 768] },
  "dash-stats": { w: 2268, h: 384, widths: [1400, 700] },
  "dash-tasks": { w: 1490, h: 754, widths: [900, 500] },
  "dash-status": { w: 710, h: 574, widths: [500, 300] },
  "dash-sidebar": { w: 480, h: 1800, widths: [300, 160] },
  leads: { w: 2400, h: 1672, widths: [1600, 960] },
  customer: { w: 2400, h: 1672, widths: [1600, 960] },
  lead: { w: 2400, h: 1672, widths: [1600, 960] },
  inbox: { w: 2400, h: 1672, widths: [1600, 960] },
  email: { w: 2400, h: 1672, widths: [1600, 960] },
  calls: { w: 2400, h: 1672, widths: [1600, 960] },
  calendar: { w: 2400, h: 1672, widths: [1600, 960] },
  tasks: { w: 2400, h: 1672, widths: [1600, 960] },
  workflows: { w: 2400, h: 1672, widths: [1600, 960] },
  reports: { w: 2400, h: 1672, widths: [1600, 960] },
  knowledge: { w: 2040, h: 1672, widths: [1600, 960] },
};

// ── Scene 1: the problem ────────────────────────────────────────────────────
export const PROBLEMS = [
  { n: "01", title: "Scattered conversations", body: "Texts on one phone, emails in another inbox, voicemails somewhere else." },
  { n: "02", title: "Unanswered messages", body: "A quote request that arrives at 7:42 PM waits until someone remembers it." },
  { n: "03", title: "Disorganized leads", body: "Who asked for what, and what it's worth, lives in someone's head." },
  { n: "04", title: "Forgotten follow-ups", body: "The second message, the one that wins the job, never gets sent." },
  { n: "05", title: "Too many tools", body: "A CRM, a phone app, a calendar and a spreadsheet, none of them talking." },
] as const;

export type Fragment = { ch: "sms" | "email" | "call" | "voicemail" | "note"; text: string; meta: string };
export const FRAGMENTS: Fragment[] = [
  { ch: "sms", text: "Do you do move-out cleans?", meta: "SMS · unread 3h" },
  { ch: "call", text: "Missed call", meta: "(614) 555-0164 · 2:14 PM" },
  { ch: "email", text: "Re: Office cleaning quote", meta: "Email · no reply" },
  { ch: "voicemail", text: "Voicemail 0:48", meta: "Not listened" },
  { ch: "note", text: "Call Kevin back??", meta: "Sticky note" },
  { ch: "sms", text: "Still available Saturday?", meta: "SMS · unread 1d" },
  { ch: "email", text: "Quote request from website", meta: "Email · 7:42 PM" },
  { ch: "call", text: "Missed call", meta: "(614) 555-0149 · 9:03 AM" },
  { ch: "sms", text: "Can you send the price again?", meta: "SMS · unread 5h" },
  { ch: "note", text: "Follow up w/ Hannah", meta: "Spreadsheet row 48" },
  { ch: "email", text: "Following up on my request", meta: "Email · 2nd message" },
  { ch: "voicemail", text: "Voicemail 1:12", meta: "Not listened" },
];

// ── Scene 3: illustrative conversation demo ─────────────────────────────────
// Behaviour sources: api/boot.ts (/api/webhooks/sms: match customer by phone or create one,
// open SMS thread, log activity, trigger AI reply when the thread is AI-handled),
// api/lib/ai-agent.ts (OpenAI reply from knowledge base + business instructions, sent on the
// same channel), api/leadRouter.ts (creating a lead creates a "Follow up with …" task due in
// 24 hours), api/lib/automations.ts (workflow rules).
export type DemoScenario = {
  id: string;
  label: string;
  customerName: string;
  phone: string;
  known: boolean;
  question: string;
  kbTitle: string;
  kbSnippet: string;
  reply: string;
  followUp: { title: string; due: string; how: string };
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "quote",
    label: "A new quote request",
    customerName: "Maria Gonzalez",
    phone: "(614) 555-0171",
    known: false,
    question: "Hi! Do you do move-out cleans? 3 bed 2 bath, hoping for Saturday.",
    kbTitle: "Move-out deep clean",
    kbSnippet: "For a 3 bed / 2 bath home we plan 4 to 5 hours… Most quotes fall between $380 and $460.",
    reply: "Hi Maria, thanks for reaching out! Yes, we do move-out deep cleans. For a 3 bed / 2 bath we plan 4 to 5 hours, and most quotes land between $380 and $460. Would a quick call at 3 PM today work to confirm Saturday?",
    followUp: { title: "Follow up with Maria Gonzalez", due: "Due tomorrow", how: "Created automatically when the inquiry is added as a lead" },
  },
  {
    id: "reschedule",
    label: "A customer reschedules",
    customerName: "Linda Henderson",
    phone: "(614) 555-0118",
    known: true,
    question: "Any chance we can move Thursday's clean to Friday this week?",
    kbTitle: "Rescheduling",
    kbSnippet: "You can reschedule up to 24 hours before your visit at no charge…",
    reply: "Hi Linda! Happy to help. Rescheduling is free up to 24 hours before your visit. I've passed your request to the team and they'll confirm a Friday time shortly.",
    followUp: { title: "Confirm Friday slot with Linda", due: "Due today", how: "Created by a workflow rule you control" },
  },
  {
    id: "question",
    label: "A quick question",
    customerName: "Grace Kim",
    phone: "(614) 555-0137",
    known: false,
    question: "Do you bring your own supplies? I'd prefer fragrance-free.",
    kbTitle: "Supplies",
    kbSnippet: "We bring all supplies. Fragrance-free products are available on request…",
    reply: "Hi Grace! We bring all supplies, and fragrance-free products are available at no extra cost. Would you like us to note that for every visit?",
    followUp: { title: "Nudge Grace if no reply", due: "After 24 hours", how: "“No reply in 24 hours” workflow rule" },
  },
];

export const DEMO_STEPS = [
  { key: "receive", title: "Inquiry received", who: "Automatic", body: "A text to your business number lands in the shared inbox." },
  { key: "match", title: "Customer identified", who: "Automatic", body: "Matched to an existing profile by phone number, or saved as a new contact." },
  { key: "reply", title: "AI-assisted response", who: "Automatic, when AI replies are on", body: "Written from your knowledge base and instructions, sent on the same channel. Pause AI on any thread to take over." },
  { key: "organize", title: "Conversation organized", who: "Automatic", body: "The thread is linked to the customer and logged on their activity timeline." },
  { key: "follow", title: "Follow-up scheduled", who: "Your team or a workflow rule", body: "Add the inquiry as a lead and a follow-up task is created for you. Workflow rules can add more." },
] as const;

// ── Scene 4: connected workspace ────────────────────────────────────────────
export type Module = { id: string; name: string; shot: ShotName; title: string; body: string; points: string[]; alt: string };
export const MODULES: Module[] = [
  {
    id: "leads", name: "CRM & leads", shot: "leads",
    title: "Every lead, its value and its next step",
    body: "Filter leads by status, source, owner or tag, see the next appointment and estimated value at a glance, and export to CSV whenever you need to.",
    points: ["Status, priority, source and tags", "Assign leads to teammates", "CSV export"],
    alt: "LeadFlow leads table with status, last activity, next appointment and estimated value for each lead",
  },
  {
    id: "customers", name: "Customer profiles", shot: "customer",
    title: "The whole relationship on one page",
    body: "Contact details, notes, tags, related leads, appointments and open tasks sit together, so anyone on the team can pick up where the last person left off.",
    points: ["Notes and preferences", "Linked leads and appointments", "Documents and attachments"],
    alt: "LeadFlow customer profile showing notes, tags, linked leads, appointments and pending tasks",
  },
  {
    id: "inbox", name: "Conversations", shot: "inbox",
    title: "One inbox for every customer thread",
    body: "SMS and email conversations live in a single list. Filter to threads the AI is handling, read the lead context beside the chat, and take over with one click.",
    points: ["AI-handled and urgent filters", "Lead context beside each thread", "Pause AI to reply yourself"],
    alt: "LeadFlow conversation view with an inbound SMS, an AI-assisted reply and the lead context panel",
  },
  {
    id: "messaging", name: "SMS & email", shot: "email",
    title: "Reply by text or email from the same screen",
    body: "Outbound SMS goes through your Twilio number and email through your SMTP provider, and every message is saved to the thread. Internal notes stay inside the team.",
    points: ["Twilio SMS", "SMTP email", "Internal notes"],
    alt: "LeadFlow email conversation with a customer quote request and a reply",
  },
  {
    id: "calls", name: "Calls & recordings", shot: "calls",
    title: "Call from the browser. Keep every call on record.",
    body: "Place outbound calls from your browser. Inbound callers hear your greeting and can leave a voicemail, which becomes a callback task. Durations and recordings are logged.",
    points: ["Outbound browser calling", "Inbound greeting and voicemail", "Call history and recordings"],
    alt: "LeadFlow call history listing inbound and outbound calls with durations and outcomes",
  },
  {
    id: "tasks", name: "Tasks & reminders", shot: "tasks",
    title: "Follow-ups that don't depend on memory",
    body: "Every new lead gets a follow-up task automatically. Add your own with due dates and priorities, and see what's pending, overdue and done.",
    points: ["Automatic follow-up on new leads", "Due dates and priorities", "Overdue tracking"],
    alt: "LeadFlow tasks board with pending and completed follow-ups",
  },
  {
    id: "calendar", name: "Calendar & appointments", shot: "calendar",
    title: "Appointments linked to the people they're with",
    body: "Book visits, calls and consultations against a lead or customer, filter by teammate, and reschedule or cancel from the appointment panel.",
    points: ["Month view by teammate", "Linked to leads and customers", "Reschedule or cancel"],
    alt: "LeadFlow calendar with appointments and an appointment details panel",
  },
  {
    id: "workflows", name: "Workflow automation", shot: "workflows",
    title: "Rules that run while you work",
    body: "Pick a trigger, choose an action, and LeadFlow runs it for you. Each rule shows how often it has run.",
    points: ["Triggers: new lead, no reply in 24h, call completed, appointment booked, task due, quiet lead", "Actions: send SMS, send email, create task", "Pause or resume any rule"],
    alt: "LeadFlow workflows page listing automation rules, their triggers, actions and run counts",
  },
  {
    id: "reports", name: "Reports & insights", shot: "reports",
    title: "See what's working, then export it",
    body: "Call outcomes, lead status mix, conversion and team performance in one report, with CSV exports for leads and call logs.",
    points: ["Call outcome distribution", "Lead status metrics", "Team performance and CSV exports"],
    alt: "LeadFlow analytics page with call outcome distribution and lead status metrics",
  },
  {
    id: "knowledge", name: "Knowledge base", shot: "knowledge",
    title: "Teach the assistant how your business works",
    body: "Add services, prices, policies and FAQs once. AI-assisted replies use them, together with your own instructions, to answer customers in your voice.",
    points: ["Services, pricing and policies", "Business instructions", "Bring your own OpenAI key"],
    alt: "LeadFlow knowledge base settings with saved answers about rescheduling, pets, supplies and services",
  },
];

// ── Scene 5: automation flow ────────────────────────────────────────────────
export const FLOW = [
  { title: "New inquiry", status: "Received", detail: "Inbound SMS and email webhooks" },
  { title: "Customer identified", status: "Matched by phone", detail: "Existing profile or new contact" },
  { title: "Response generated", status: "AI reply sent", detail: "Knowledge base + your instructions" },
  { title: "Conversation organized", status: "In inbox · Open", detail: "Linked to the customer profile" },
  { title: "Follow-up scheduled", status: "Task · Tomorrow", detail: "Lead follow-ups and workflow rules" },
  { title: "Activity recorded", status: "Logged", detail: "On the customer's timeline" },
] as const;

// ── Industries (fictional examples) ─────────────────────────────────────────
export type Industry = {
  id: string; name: string; glyph: "home" | "key" | "brief" | "car" | "clock" | "spark";
  business: string; inquiry: string; channel: string;
  steps: string[]; rule: string; value: string;
};
export const INDUSTRIES: Industry[] = [
  {
    id: "home", name: "Home services", glyph: "home", business: "A roofing company",
    inquiry: "Water is coming through the garage ceiling after last night's storm. Can someone look today?", channel: "SMS",
    steps: ["Reply with your storm-damage policy from the knowledge base", "Save the caller as a lead with priority set to urgent", "Book the inspection on the calendar for this afternoon"],
    rule: "Appointment booked → email the visit details", value: "Urgent jobs answered first",
  },
  {
    id: "realestate", name: "Real estate", glyph: "key", business: "A residential brokerage",
    inquiry: "Is the 3-bedroom on Maple still available? Could we see it this weekend?", channel: "Email",
    steps: ["Answer viewing-hour questions from your FAQs", "Create a buyer lead tagged with the listing", "Assign it to the listing agent with a call-back task"],
    rule: "No reply in 24 hours → send a friendly check-in text", value: "No enquiry left waiting over a weekend",
  },
  {
    id: "professional", name: "Professional services", glyph: "brief", business: "A small accounting firm",
    inquiry: "Do you handle bookkeeping for a two-person LLC? What does it cost?", channel: "Email",
    steps: ["Reply with your service list and starting prices", "Store engagement letters on the customer profile", "Schedule a consultation linked to the lead"],
    rule: "New lead → create a call-back task for a partner", value: "Every consult request gets an owner",
  },
  {
    id: "auto", name: "Automotive", glyph: "car", business: "An independent auto repair shop",
    inquiry: "My check-engine light came on. Can you fit me in this week?", channel: "SMS",
    steps: ["Share diagnostic pricing and opening hours", "Log the vehicle details in the customer notes", "Call the customer back from the browser and record the call"],
    rule: "Call completed → create a follow-up task for tomorrow", value: "Callbacks that actually happen",
  },
  {
    id: "appointments", name: "Appointment-based", glyph: "clock", business: "A physiotherapy clinic",
    inquiry: "Can I move my Thursday session to next week?", channel: "SMS",
    steps: ["Explain your rescheduling policy automatically", "Find the patient's profile and upcoming appointment", "Reschedule from the appointment panel"],
    rule: "Task due → remind the front desk", value: "Fewer gaps in the schedule",
  },
  {
    id: "agencies", name: "Marketing agencies", glyph: "spark", business: "A local marketing agency",
    inquiry: "We need help with ads for our new location. Who should we talk to?", channel: "Email",
    steps: ["Reply with your packages and next steps", "Create a lead with the estimated retainer value", "Keep the brief, files and next steps on the lead"],
    rule: "Quiet lead after 3 days → create a re-engagement task", value: "Every enquiry tracked to a next step",
  },
];

// ── Pricing ─────────────────────────────────────────────────────────────────
export const PRICING_INCLUDES = [
  "Unified SMS & email inbox",
  "AI-assisted replies from your knowledge base",
  "CRM: leads, pipeline and customer profiles",
  "Browser calling, call logs and recordings",
  "Inbound greeting and voicemail",
  "Tasks, reminders and appointments",
  "Workflow automation",
  "Reports and CSV exports",
  "Documents on leads and customers",
  "Team roles and permissions",
];

// ── FAQ ─────────────────────────────────────────────────────────────────────
export const FAQ = [
  {
    q: "What is LeadFlow AI?",
    a: "LeadFlow AI is a web-based workspace for handling customer communication. It brings SMS and email conversations, a CRM for leads and customers, browser calling, tasks, appointments, workflow automation and reporting into one place, with AI-assisted replies written from your own business information.",
  },
  {
    q: "Which businesses can use it?",
    a: "Any business that wins work through inquiries and follow-ups: home services, real estate, professional services, automotive, clinics and other appointment-based businesses, and agencies. You set up your services, hours and answers during onboarding, so the workspace fits how you already operate.",
  },
  {
    q: "How does automated communication work?",
    a: "When a customer texts or emails your business, LeadFlow matches them to a customer record (or creates one) and opens a conversation. If AI replies are turned on for that thread, it writes a response from your knowledge base and instructions and sends it on the same channel. Workflow rules can also send an SMS, send an email or create a task when something happens, such as a new lead or no reply after 24 hours. You can pause AI on any conversation and reply yourself.",
  },
  {
    q: "Can I customize my business information?",
    a: "Yes. Your business profile, hours, services, AI instructions and greeting are all editable in Settings, and the knowledge base holds as many answers about services, pricing and policies as you want to add.",
  },
  {
    q: "How does the free trial work?",
    a: "Create an account and set up your business. When you start LeadFlow Pro from Settings → Billing, Stripe Checkout collects your payment details and the first 30 days are free. After the trial, the plan is $197 USD per month unless you cancel before the trial ends.",
  },
  {
    q: "How are phone calls handled?",
    a: "You can place outbound calls from your browser through your Twilio number, and calls are logged with their duration and, where recorded, a recording. Inbound callers hear a greeting and can leave a voicemail, which is saved as a call and turned into a callback task. LeadFlow does not hold live AI phone conversations.",
  },
  {
    q: "Are third-party integrations required?",
    a: "Sending SMS and placing calls requires a Twilio account, outbound email uses your SMTP provider, and AI-assisted replies use an OpenAI API key. You connect these in Settings. Their usage is billed by those providers and is not part of the LeadFlow subscription. The CRM, customer profiles, tasks, calendar and reports work without them.",
  },
  {
    q: "How can I cancel?",
    a: "Cancel from Settings → Billing. Cancellation takes effect at the end of the current billing period, so cancelling during the trial means you won't be charged.",
  },
  {
    q: "Can I access LeadFlow from different devices?",
    a: "Yes. LeadFlow runs in the browser, so you can sign in from a desktop, laptop, tablet or phone. Browser calling needs a browser with microphone access.",
  },
];
