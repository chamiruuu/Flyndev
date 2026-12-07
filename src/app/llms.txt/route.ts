import { servicePages } from "@/data/servicePages";
import { services } from "@/data/services";
import { footer, projects, site } from "@/lib/site";

/** /llms.txt: a plain summary of the studio for AI tools, built from the same data as the pages. */
export const dynamic = "force-static";

const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function GET() {
  const { days, open, close } = footer.towerHours;
  const title = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();
  const text = `# ${site.name}

> ${site.name} is a software development studio in Colombo, Sri Lanka, building websites, web applications, software, systems, automation and SEO for businesses worldwide.

Contact: ${site.email}
Instagram: https://instagram.com/${site.instagram}
Based in: Colombo, Sri Lanka (works remotely, worldwide)
Hours: ${DAY[days[0]]} to ${DAY[days[days.length - 1]]}, ${open} to ${close} Colombo time (UTC+5:30)

## Services

${services.map((s) => `- [${s.title}](${site.url}/services/${servicePages.find((p) => p.no === s.no)?.slug}): ${s.description}`).join("\n")}

## Pages

- [Home](${site.url}/): what ${site.name} does and how a project runs
- [Flights](${site.url}/flights): finished projects, each with its flight log
${projects.map((p) => `- [${title(p.name)}](${site.url}/flights/${p.slug}): flight log`).join("\n")}
- [Contact](${site.url}/contact): send a project brief
- [Privacy](${site.url}/privacy)
- [Terms](${site.url}/terms)
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
