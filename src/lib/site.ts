/**
 * Editable content for the home page. Components read from here; change copy in this file only.
 * Anything in [square brackets] is a placeholder the owner still has to confirm.
 */

export const site = {
  name: "Flyndev",
  url: "https://flyndev.com",
  email: "hello.flyndev@gmail.com", // not final, swap for a flyndev.com address when ready
  instagram: "flyndev.hq",
  linkedin: undefined as string | undefined, // [LinkedIn URL]; the footer link stays hidden until set
  hq: "HQ 6.93°N 79.86°E",
};

/* ---------- Where we've been: boarding passes ---------- */

export type MockKey = "hangar" | "site" | "cafe" | "ledger";
export type Project = {
  no: string;
  /** its case study lives at /flights/<slug> */
  slug: string;
  name: string;
  svc: string;
  /** destination airport code and city. DEMO values for now: replace with each client's real city */
  to: string;
  toL: string;
  gate: string;
  st: string;
  cls: "air" | "land" | "pre";
  sample: boolean;
  mock: MockKey;
  route: string;
  brief: string;
  cargo: string[];
  href: string;
};

/** Only finished projects are listed on /flights (owner, 2026-12-05: "only completed ones will be here"). */
export const isLanded = (p: Project) => p.cls === "land";

export const projects: Project[] = [
  {
    no: "FLY-001",
    slug: "hangar",
    name: "HANGAR",
    svc: "CLIENT PORTAL",
    to: "SIN",
    toL: "SINGAPORE",
    gate: "S1",
    st: "AIRBORNE",
    cls: "air",
    sample: false,
    mock: "hangar",
    route: "SCATTERED EMAILS → ONE PORTAL",
    brief:
      "Flyndev's own client portal. Every client sees their project's flight path, approvals, invoices and documents in one place.",
    cargo: ["Live timeline", "One-click approvals", "Invoices & files"],
    href: "/flights/hangar",
  },
  {
    no: "FLY-002",
    slug: "flyndev-com",
    name: "FLYNDEV.COM",
    svc: "WEBSITE",
    to: "LON",
    toL: "LONDON",
    gate: "W1",
    st: "PRE-FLIGHT",
    cls: "pre",
    sample: false,
    mock: "site",
    route: "COMING SOON → FULL SITE",
    brief: "The site you are on, designed and built by Flyndev as a live example of how we work.",
    cargo: ["Aviation-themed design", "Interactive tower scope", "Built to be found"],
    href: "/flights/flyndev-com",
  },
  {
    no: "FLY-003",
    slug: "harbor-coffee",
    name: "HARBOR COFFEE",
    svc: "WEBSITE",
    to: "MEL",
    toL: "MELBOURNE",
    gate: "W2",
    st: "LANDED",
    cls: "land",
    sample: true,
    mock: "cafe",
    route: "WORD OF MOUTH → ORDERS ONLINE",
    brief:
      "A neighbourhood roaster needed a fast, warm site where customers can browse the menu and order ahead.",
    cargo: ["Mobile-first menu", "Order-ahead flow", "Local search setup"],
    href: "/flights/harbor-coffee",
  },
  {
    no: "FLY-004",
    slug: "meridian-logistics",
    name: "MERIDIAN LOGISTICS",
    svc: "AUTOMATION",
    to: "DXB",
    toL: "DUBAI",
    gate: "A1",
    st: "LANDED",
    cls: "land",
    sample: true,
    mock: "ledger",
    route: "MANUAL → AUTOMATIC",
    brief:
      "A small freight team was re-keying shipment data by hand. We connected their tools and automated the reporting.",
    cargo: ["Connected tools", "Automatic daily reports", "Live dashboard"],
    href: "/flights/meridian-logistics",
  },
];

/* ---------- How a project flies: route map ---------- */

export type RouteStep = { code: string; name: string; text: string; youGet: string; inHangar?: string };

export const routeSteps: RouteStep[] = [
  {
    code: "BRF",
    name: "Brief",
    text: "We listen first. You tell us about the business, the goal and the people you serve, and we ask the questions that shape everything after.",
    youGet: "A one-page summary of goals",
  },
  {
    code: "PLN",
    name: "Flight plan",
    text: "Pages, features, timeline and cost, written down in plain words. Nothing starts until the plan makes sense to you.",
    youGet: "The written flight plan: scope, timeline, price",
  },
  {
    code: "DSN",
    name: "Design",
    text: "We design the look and the key screens. You review them in Hangar and approve with one tap, or leave a comment.",
    youGet: "Designs to approve",
    inHangar: "One-tap approvals",
  },
  {
    code: "BLD",
    name: "Build",
    text: "We build it fast, accessible and easy to update. You watch progress live in Hangar and get a short update every week.",
    youGet: "Weekly progress notes",
    inHangar: "Live flight path",
  },
  {
    code: "TST",
    name: "Pre-flight checks",
    text: "Tested on phones, tablets and desktops. Speed, search basics, forms and payments all checked before anyone sees it.",
    youGet: "A pre-flight checklist report",
    inHangar: "Test results",
  },
  {
    code: "LNC",
    name: "Takeoff",
    text: "We launch, connect your domain, analytics and Google listing, and walk you through running it yourself.",
    youGet: "Your site live, plus a handover call",
    inHangar: "Launch checklist",
  },
  {
    code: "CRZ",
    name: "Cruise",
    text: "After launch we stay with you: fixes, updates and new features as the business grows.",
    youGet: "Ongoing updates",
    inHangar: "Requests and invoices",
  },
];

/* ---------- Why Flyndev: pre-flight checklist ---------- */

export type CheckItem = { ch: string; rs: string; dt: string };

export const checklist: CheckItem[] = [
  { ch: "PLAN", rs: "Agreed before we build", dt: "Wireframes and scope are signed off first, so there are no surprises halfway through." },
  { ch: "PROGRESS", rs: "Visible, never guessed", dt: "Follow a live flight path in Hangar, with a weekly update in your Flight Log." },
  {
    ch: "TERMS",
    rs: "In writing, in plain English",
    dt: "One master agreement and a short project sheet. 50% to start, 50% on completion, two revision rounds included.",
  },
  {
    ch: "PILOT",
    rs: "One accountable person",
    dt: "You deal directly with the person building your project. No handoffs, no account managers.",
  },
  { ch: "OWNERSHIP", rs: "Yours once paid", dt: "You own the finished product. Full handover happens after the final payment." },
  { ch: "AFTERCARE", rs: "30 days of free fixes", dt: "Anything that breaks after launch gets fixed free for the first 30 days." },
];

/* ---------- Hangar: client portal ---------- */

export type HangarCard = "progress" | "approval" | "file" | "update" | "invoice";
export type HangarFeature = { title: string; text: string; card: HangarCard };

export const hangar = {
  lead: "Every client gets Hangar, a private portal for their project. No lost emails, no “which version was it?”, just one clear record from first brief to launch.",
  features: [
    { title: "Live flight path", text: "Know exactly where your project is, any day of the week.", card: "progress" },
    { title: "One-tap approvals", text: "Sign off designs in seconds. Every OK is saved with the date and time.", card: "approval" },
    { title: "Files in one place", text: "Send text, photos and logins securely. Nothing lost in email.", card: "file" },
    { title: "Weekly updates", text: "A short note every week: what moved, and what comes next.", card: "update" },
    { title: "Invoices and receipts", text: "View, pay and download every invoice from one record.", card: "invoice" },
  ] as HangarFeature[],
  update: "Week 6: checkout connected to payments.",
  comment: "[“Can the logo be a bit bigger?”]",
};

/* ---------- Footer ---------- */

export const footer = {
  lead: "A digital studio helping growing businesses take off, wherever they fly from.",
  towerHours: { tz: "Asia/Colombo", days: [1, 2, 3, 4, 5], open: "09:00", close: "18:00" },
  replyTime: "[one working day]",
  sections: [
    { label: "About", href: "#about" },
    { label: "Flight path", href: "#route" },
    { label: "Selected flights", href: "#flights" },
    { label: "Hangar", href: "#hangar" },
    { label: "Why Flyndev", href: "#why" },
    { label: "Passenger stories", href: "#stories" },
  ],
  pages: [
    { label: "All flights", href: "/flights" },
    { label: "Radio us", href: "/contact" },
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ],
};
