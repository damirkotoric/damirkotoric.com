import { filmSchema } from "@/lib/film-schema";
import { EMAIL, FULL_NAME, PERSON_ID, PROFILES, ROLE, SITE_DESCRIPTION, SITE_URL } from "@/data/socials";

export const author = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: FULL_NAME,
  alternateName: "Damir Kotoric",
  jobTitle: ROLE,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  image: SITE_URL + "/images/damir-contact.jpg",
  sameAs: PROFILES,
};

export const homepageSchema = {
  "@context": "https://schema.org",
  "@graph": [
    author,
    filmSchema("reel"),
    {
      "@type": "WebSite",
      "@id": SITE_URL + "/#website",
      url: SITE_URL,
      name: FULL_NAME,
      author: { "@id": PERSON_ID },
    },
    {
      "@type": "Service",
      "@id": SITE_URL + "/#practice",
      name: "Remote product design and app development",
      url: SITE_URL + "/services",
      provider: { "@id": PERSON_ID },
      areaServed: "Worldwide",
      serviceType: [
        "Product design",
        "AI-assisted app development",
        "MVP development",
        "AI integration",
        "Data visualization",
        "Business process automation",
      ],
      description: SITE_DESCRIPTION,
    },
    {
      "@type": "ContactPoint",
      "@id": SITE_URL + "/#contact",
      email: EMAIL,
      contactType: "Project enquiries",
      url: SITE_URL + "/contact",
    },
  ],
};

export function StructuredData({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
