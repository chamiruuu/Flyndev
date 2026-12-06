/**
 * Privacy and Terms copy, shown at /privacy and /terms. Plain English on purpose.
 * DRAFT (2026-12-06): written from what the site actually does, not legal advice. Anything in [square brackets]
 * is a fact the owner must confirm, and the whole text should be read by someone with legal knowledge before
 * the site goes live.
 */

export type LegalBlock = string | { list: string[] } | { contact: true };
export type LegalSection = { id: string; title: string; body: LegalBlock[] };
export type LegalDoc = { updated: string; summary: string[]; sections: LegalSection[] };

export const privacy: LegalDoc = {
  updated: "6 December 2026",
  summary: [
    "No cookies, no analytics, no ad trackers.",
    "Your rough city is used once to draw the hero route, then forgotten.",
    "If you write to us, we use what you send only to reply and run your project.",
    "We never sell your details. Ask and we will show, fix or delete them.",
  ],
  sections: [
    {
      id: "who",
      title: "Who we are",
      body: [
        "Flyndev is a digital studio based in Colombo, Sri Lanka, run by [legal name of the business or owner]. We design and build websites, client portals and automations. In this policy, “we” means Flyndev and “you” means anyone visiting flyndev.com or writing to us.",
      ],
    },
    {
      id: "browsing",
      title: "When you browse the site",
      body: [
        "We do not use cookies, analytics tools, advertising trackers or social media pixels. Our fonts are served from this site, so no font service sees your visit.",
        "To draw the flight from Colombo to you in the hero, the site asks our host, Vercel, for the city it estimates from your connection. It is rounded to about 10 km, used in your browser for that drawing, and not stored or logged by us. If it is unavailable, the site guesses from your device’s time zone instead, which never leaves your browser.",
        "The site keeps three small notes in your browser tab so animations you have already seen do not replay: one for the opening map, one for the route intro and one for the footer. They are cleared when you close the tab and are never sent to us.",
      ],
    },
    {
      id: "contact",
      title: "When you contact us",
      body: [
        "The flight plan form does not send anything to a server. It opens your own email app with your answers written out, and you choose whether to send it. If you do, or if you email or message us directly, we receive what you include, usually:",
        { list: ["your name and email address", "your business and what you want to build", "anything else you choose to share, such as files or links"] },
      ],
    },
    {
      id: "use",
      title: "How we use it",
      body: [
        "Only to reply to you, prepare a quote, deliver and support your project, and keep the business records the law asks for. We do not sell or rent your details, and we will not add you to a mailing list unless you ask to be on one.",
      ],
    },
    {
      id: "others",
      title: "Who else handles it",
      body: [
        "A few services we rely on handle data for us under their own privacy policies:",
        {
          list: [
            "Vercel hosts the site. Like any host, it keeps short-lived server logs, such as IP addresses and request times, to run and protect the service.",
            "[Google (Gmail)] carries our email.",
            "Instagram, if you message us there.",
            "[Any tool used to run client projects, such as Hangar’s hosting or a payment provider.]",
          ],
        },
      ],
    },
    {
      id: "keep",
      title: "How long we keep it",
      body: [
        "Enquiries that do not turn into a project are deleted after [12 months]. Emails and files from client projects are kept for as long as the project and its aftercare need them, and invoices for as long as tax law requires [up to 7 years].",
      ],
    },
    {
      id: "clients",
      title: "Clients and Hangar",
      body: [
        "If you become a client, the files, approvals and messages you share in Hangar, our client portal, are used only for your project and are covered by your project agreement as well as this policy.",
      ],
    },
    {
      id: "rights",
      title: "Your choices",
      body: [
        "You can ask us at any time to show you what we hold about you, correct it, or delete it. We will reply within [30 days]. These rights come from Sri Lanka’s Personal Data Protection Act, No. 9 of 2022, and, if you live in the EU or UK, the GDPR. You can also complain to your local data protection authority.",
        { contact: true },
      ],
    },
    {
      id: "children",
      title: "Children",
      body: ["The site is meant for businesses and is not aimed at anyone under 16. We do not knowingly collect children’s details."],
    },
    {
      id: "changes",
      title: "Changes to this policy",
      body: ["If what we do changes, we will update this page and the date at the top. Anything that affects data you already gave us, we will tell you about directly."],
    },
  ],
};

export const terms: LegalDoc = {
  updated: "6 December 2026",
  summary: [
    "Browse freely; please don’t misuse the site or copy its design.",
    "Every project starts with a written agreement, and that agreement wins over this page.",
    "50% to start, 50% on completion, two revision rounds included.",
    "You own the finished work once it is paid for, with 30 days of free fixes after launch.",
  ],
  sections: [
    {
      id: "about",
      title: "About these terms",
      body: [
        "These terms cover your use of flyndev.com. Flyndev is run by [legal name of the business or owner] in Colombo, Sri Lanka. By using the site you agree to them.",
        "Client projects are covered by a separate master agreement and a short project sheet, signed before any work starts. If those documents and this page ever disagree, the signed documents apply.",
      ],
    },
    {
      id: "site",
      title: "Using the site",
      body: [
        "You are welcome to browse, share links and get in touch. Please don’t try to break, overload or gain unauthorised access to the site, scrape it in bulk, or copy its design, code or content to pass off as your own.",
      ],
    },
    {
      id: "content",
      title: "Our content",
      body: [
        "The site’s design, code, text, illustrations and the Flyndev name and logo belong to Flyndev. Client work is shown with the client’s permission. Projects marked SAMPLE are demonstrations, not real clients.",
      ],
    },
    {
      id: "projects",
      title: "How projects work",
      body: [
        "A short summary of what every project agreement includes:",
        {
          list: [
            "The plan comes first. Scope, wireframes, timeline and price are agreed in writing before we build.",
            "Payment is 50% to start and 50% on completion. Invoices are due within [14 days].",
            "Two rounds of revisions are included. More rounds or new features are quoted before we do them.",
            "You own the finished work once the final payment is made. Until then we hold the files, and you have a licence to review them.",
            "Anything that breaks within 30 days of launch is fixed free. New features and changes in direction are quoted separately.",
            "Timelines depend on content and approvals arriving on time. If they are delayed, the launch date moves with them.",
          ],
        },
      ],
    },
    {
      id: "quotes",
      title: "Quotes and prices",
      body: ["Quotes are valid for [30 days] and are given in [currency]. Prices on a signed project sheet do not change unless the scope does."],
    },
    {
      id: "third-party",
      title: "Other providers",
      body: [
        "Domains, hosting, paid plugins and similar services are provided and billed by their own companies, and their terms apply. We set them up in your name wherever we can, so you keep control of them.",
      ],
    },
    {
      id: "liability",
      title: "Liability",
      body: [
        "We work hard to keep this site accurate and online, but it is provided as it is, without guarantees. We are not responsible for indirect losses, such as lost profit, from using it. For client projects, our total liability is limited to the fees paid for that project [confirm].",
      ],
    },
    {
      id: "law",
      title: "Governing law",
      body: ["These terms are governed by the laws of [Sri Lanka], and any dispute goes to the courts of [Colombo]. We would always rather sort things out with a conversation first."],
    },
    {
      id: "contact",
      title: "Questions",
      body: [{ contact: true }],
    },
  ],
};
