/**
 * The six service pages at /services/<slug>. Copy approved by the owner on 2026-12-07. Each entry adds to a
 * service in services.ts (matched by `no`): the page's search title and description, its heading (the second part
 * is the accent word), lede, who it is for, one line per "includes" card, and one plain question.
 * `flights` names the projects' svc tag whose flight logs belong on the page.
 */
export type ServicePage = {
  slug: string;
  no: string;
  metaTitle: string;
  metaDescription: string;
  heading: [string, string];
  lede: string;
  whoFor: string;
  cards: string[];
  q: string;
  a: string;
  flights?: string;
};

export const servicePages: ServicePage[] = [
  {
    slug: "web-development",
    no: "01",
    metaTitle: "Web development in Colombo, Sri Lanka · Flyndev",
    metaDescription:
      "Fast, accessible websites for growing businesses, designed and built by Flyndev in Colombo, Sri Lanka, for clients worldwide.",
    heading: ["Websites built to ", "take off."],
    lede: "Purposeful, high-performing websites that establish your presence, connect with your audience and support your business goals. Designed and built in Colombo, for businesses anywhere.",
    whoFor:
      "Businesses whose site no longer says what they do today, teams launching something new, and anyone tired of a site they can't update without calling a developer.",
    cards: [
      "The pages that explain what you do, written and laid out so visitors know where to go next.",
      "One page, one goal, for a launch, a campaign or an offer.",
      "Change text, photos and posts without touching code.",
      "Checked on phones, tablets and desktops, with search basics in place before launch.",
    ],
    q: "Can I update the site myself after launch?",
    a: "Yes. Every site comes with an editor for the content you change most, and we walk you through it at takeoff.",
    flights: "WEBSITE",
  },
  {
    slug: "web-applications",
    no: "02",
    metaTitle: "Web application development in Sri Lanka · Flyndev",
    metaDescription:
      "Custom web apps, portals and dashboards that simplify complex work, built by Flyndev in Colombo for businesses worldwide.",
    heading: ["Web apps that make hard work ", "simple."],
    lede: "Interactive, tailored web applications that simplify complex tasks, improve workflows and give your users a better experience.",
    whoFor:
      "Businesses running key work through spreadsheets, email threads or tools that don't fit, and teams that want customers to serve themselves.",
    cards: [
      "One private place for your clients to see what matters to them. Hangar, our own portal, is one.",
      "The numbers and controls your team needs, without digging.",
      "Let customers book, order and pay online.",
      "Everyone sees what they should, and nothing they shouldn't.",
    ],
    q: "Does it work on phones?",
    a: "Yes. Every app is built to work in the browser on phones, tablets and desktops, with nothing to install.",
    flights: "CLIENT PORTAL",
  },
  {
    slug: "software-development",
    no: "03",
    metaTitle: "Custom software development in Sri Lanka · Flyndev",
    metaDescription:
      "Custom software built around how your business works: business tools, APIs, internal apps and legacy rebuilds, by Flyndev in Colombo.",
    heading: ["Software that fits the way you ", "work."],
    lede: "Custom software that addresses specific business challenges, removes limitations and supports the way your business actually operates.",
    whoFor: "Businesses that have outgrown off-the-shelf software, or that depend on old code nobody wants to touch.",
    cards: [
      "Built around your process, not the other way round.",
      "The engine behind your apps, sites and integrations.",
      "Tools for your team, on the screens they already use.",
      "Bring an ageing system up to date without losing what works.",
    ],
    q: "Will I own the code?",
    a: "Yes. You own the finished work once it is paid for, with 30 days of free fixes after launch.",
  },
  {
    slug: "system-development",
    no: "04",
    metaTitle: "Business system development in Sri Lanka · Flyndev",
    metaDescription:
      "Integrated business systems for operations, inventory, CRM and reporting, designed and built by Flyndev in Colombo, Sri Lanka.",
    heading: ["One system for the whole ", "operation."],
    lede: "Integrated systems that bring your operations together, improve coordination between teams and make everyday processes more efficient.",
    whoFor: "Growing teams where information lives in five places and nobody has the full picture.",
    cards: [
      "Know what you have, where it is and what's running low.",
      "Customers, orders and work in one connected place.",
      "Hand-offs that happen on their own, with nothing lost between people.",
      "The numbers you need, without stitching spreadsheets together.",
    ],
    q: "Can it connect to the tools we already use?",
    a: "Usually, yes. We look at what you already run during the brief and plan around it.",
  },
  {
    slug: "automation",
    no: "05",
    metaTitle: "Business automation & integration, Sri Lanka · Flyndev",
    metaDescription:
      "Connect your tools and automate repetitive work: reports, emails, data sync and AI-assisted workflows, built by Flyndev in Colombo.",
    heading: ["Less copying, more ", "flying."],
    lede: "Connect your tools, automate repetitive tasks and streamline workflows, so your team spends less time on manual work.",
    whoFor: "Teams that re-type the same data into several systems, or spend hours each week building the same report.",
    cards: [
      "Your apps share data instead of you doing it by hand.",
      "Sent on time, every time, without anyone pressing a button.",
      "One change, updated everywhere it needs to be.",
      "AI where it actually saves time, with a person in the loop where it matters.",
    ],
    q: "Do we have to replace our current tools?",
    a: "No. Most automation works with the tools you already have.",
    flights: "AUTOMATION",
  },
  {
    slug: "seo",
    no: "06",
    metaTitle: "SEO & website optimisation in Sri Lanka · Flyndev",
    metaDescription:
      "Technical SEO, Core Web Vitals, structured data and AI search visibility, to help the right people find your business. Flyndev, Colombo.",
    heading: ["Be found by the right ", "people."],
    lede: "Better search visibility, faster pages and data-driven improvements that help your business reach and engage the right audience.",
    whoFor: "Businesses with a site that few people find, or a slow site that loses visitors before it loads.",
    cards: [
      "What's stopping search engines from reading your site, and how to fix it.",
      "Faster loading and a steadier page on real phones.",
      "Your facts stated clearly enough for search engines and AI assistants to get them right.",
      "See what's working, set up to respect your visitors' privacy.",
    ],
    q: "Can you guarantee first place on Google?",
    a: "No, and nobody honest can. We fix what's in your control: speed, structure, content and accuracy.",
  },
];
