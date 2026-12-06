/**
 * Case study ("flight log") content, one per project slug. Pages: /flights/<slug>.
 * Anything in [square brackets] is a placeholder the owner still has to fill in (owner, 2026-12-06: "for now use smtg").
 * Never put a number here the client has not confirmed.
 */

export type FlightLog = {
  /** hero headline: the plain part, then the accent part */
  title: [string, string];
  lede: string;
  facts: { k: string; v: string; sub: string }[];
  before: { title: string; tag: string; text: string }[];
  steps: { title: string; text: string }[];
  screens: { label: string; title: string; text: string }[];
  bumps: { week: string; title: string; text: string; cleared: string }[];
  landing: { what: string; before: string; after: string; proof: string }[];
  landedNote: string;
  quote: { text: string; name: string; role: string };
};

const placeholderSteps = [
  { title: "Map the journey", text: "[What we learned in the first workshop with the client.]" },
  { title: "Design the key screens", text: "[The look and the screens that mattered most.]" },
  { title: "Build the core", text: "[What was built first, and what it connects to.]" },
  { title: "Test with real people", text: "[Who tried it first and what changed after.]" },
  { title: "Launch and hand over", text: "[Launch day, training and the first week.]" },
];

const placeholderBumps = [
  { week: "Week 2", title: "[Challenge one]", text: "[What we did about it.]", cleared: "[3] days" },
  { week: "Week 4", title: "[Challenge two]", text: "[What we did about it.]", cleared: "[5] days" },
  { week: "Week 6", title: "[Challenge three]", text: "[What we did about it.]", cleared: "[2] days" },
];

const placeholderQuote = {
  text: "Their voice note plays here. Each word lights up as it is spoken, so visitors can read along in the client's own words.",
  name: "[Client name]",
  role: "[Role · Company]",
};

export const flightLogs: Record<string, FlightLog> = {
  hangar: {
    title: ["Scattered emails, ", "one portal."],
    lede: "Hangar gives every client one place for their project: the timeline, approvals, invoices and files. This is the log of how it was flown, from the first brief to landing.",
    facts: [
      { k: "CLIENT", v: "Flyndev", sub: "Our own product" },
      { k: "WHAT WE BUILT", v: "Client portal", sub: "Design, build, launch" },
      { k: "FLIGHT TIME", v: "[8 weeks]", sub: "Brief to launch" },
      { k: "STACK", v: "[Next.js · Postgres]", sub: "Hosted on [Vercel]" },
    ],
    before: [
      { title: "UPDATES LIVED IN EMAIL", tag: "HIGH", text: "Clients chased status over long threads, so nobody had one picture of the project." },
      { title: "APPROVALS STALLED", tag: "MEDIUM", text: "Sign-offs waited days because the right file was buried somewhere." },
      { title: "INVOICES SENT BY HAND", tag: "MEDIUM", text: "Every invoice was built and chased manually." },
    ],
    steps: placeholderSteps,
    screens: [
      { label: "SCREEN 02 · PROJECT TIMELINE", title: "Every stage on one line", text: "Clients see where their project is today, what is next and when it lands." },
      { label: "SCREEN 03 · APPROVALS", title: "One-click approvals", text: "Sign off a design or a change without digging through email." },
      { label: "SCREEN 04 · INVOICES", title: "Invoices and files", text: "Every invoice and file for the project, in one place to pay or download." },
    ],
    bumps: placeholderBumps,
    landing: [
      { what: "PROJECT UPDATES", before: "Long email threads", after: "One live timeline per client", proof: "[number, if the client shares it]" },
      { what: "APPROVALS", before: "Days of back-and-forth", after: "One click in the portal", proof: "[e.g. 3 days → same day]" },
      { what: "INVOICES & FILES", before: "Built and chased by hand", after: "Sent and stored in one place", proof: "[e.g. paid 9 days sooner]" },
    ],
    landedNote: "[Landed on schedule, week 8 of 8]",
    quote: placeholderQuote,
  },
};

/** A project without its own log yet still gets a page, built from its boarding pass and placeholders. */
export function logFor(slug: string, p: { name: string; svc: string; brief: string; cargo: string[] }): FlightLog {
  if (flightLogs[slug]) return flightLogs[slug];
  const name = p.name.charAt(0) + p.name.slice(1).toLowerCase();
  return {
    title: [`${name}, `, "landed."],
    lede: p.brief,
    facts: [
      { k: "CLIENT", v: name, sub: "[Industry · City]" },
      { k: "WHAT WE BUILT", v: p.svc.charAt(0) + p.svc.slice(1).toLowerCase(), sub: p.cargo.join(", ") },
      { k: "FLIGHT TIME", v: "[weeks]", sub: "Brief to launch" },
      { k: "STACK", v: "[stack]", sub: "[hosting]" },
    ],
    before: [
      { title: "[PROBLEM ONE]", tag: "HIGH", text: "[What was slowing them down.]" },
      { title: "[PROBLEM TWO]", tag: "MEDIUM", text: "[What it cost them.]" },
      { title: "[PROBLEM THREE]", tag: "MEDIUM", text: "[Why it mattered.]" },
    ],
    steps: placeholderSteps,
    screens: p.cargo.map((c, i) => ({ label: `SCREEN 0${i + 2}`, title: c, text: "[One line on what this screen does.]" })),
    bumps: placeholderBumps,
    landing: p.cargo.map((c) => ({ what: c.toUpperCase(), before: "[The old way]", after: "[The new way]", proof: "[proof, if shared]" })),
    landedNote: "[Landed on schedule]",
    quote: placeholderQuote,
  };
}
