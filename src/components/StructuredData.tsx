import { services } from "@/data/services";
import { site } from "@/lib/site";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * schema.org facts about the studio, for search engines and AI tools. Invisible. Everything is read from
 * the same data the page shows (site.ts, services.ts, the footer's tower hours), so it cannot drift from
 * what visitors read. Placeholders (reply time, LinkedIn until set) are left out on purpose.
 */
export default function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${site.url}/#studio`,
    name: site.name,
    url: site.url,
    logo: `${site.url}/flyndev-logo.svg`,
    image: `${site.url}/opengraph-image.png`,
    description:
      "Flyndev is a software development studio building websites, web applications, software, systems, automation and SEO for businesses worldwide.",
    email: site.email,
    address: { "@type": "PostalAddress", addressLocality: "Colombo", addressCountry: "LK" },
    geo: { "@type": "GeoCoordinates", latitude: 6.93, longitude: 79.86 },
    areaServed: "Worldwide",
    openingHoursSpecification: [
      // by appointment, any day, around the clock (footer.availability)
      { "@type": "OpeningHoursSpecification", dayOfWeek: DAYS, opens: "00:00", closes: "23:59" },
    ],
    sameAs: [`https://instagram.com/${site.instagram}`, ...(site.linkedin ? [site.linkedin] : [])],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.description },
      })),
    },
  };
  return (
    <script
      type="application/ld+json"
      // escape "<" so no string in the data can ever close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
