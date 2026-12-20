export const SITE_URL = "https://damirkotoric.com";

export const NAME = { first: "Damir", last: "Kotorić" } as const;
export const FULL_NAME = `${NAME.first} ${NAME.last}`;
export const ROLE = "Product Designer";
export const SITE_DESCRIPTION =
  "I design and build apps for the web, iOS and Android. I work remotely with funded startups and established teams. Formerly at Booking.com and Envato.";

// Keep live enquiries and outgoing replies on the verified address until the
// new alias has passed a forwarding test and Gmail's "Send mail as" check.
export const EMAIL = process.env.NEXT_PUBLIC_EFFECTIVE_SITE_MODE === "preview"
  ? "hi@damirkotoric.com"
  : "mail@damirkotoric.com";
export const HANDLE = "damirkotoric";

export const socials = {
  email: `mailto:${EMAIL}`,
  linkedIn: `https://www.linkedin.com/in/${HANDLE}/`,
  x: `https://x.com/${HANDLE}`,
  dribbble: `https://dribbble.com/${HANDLE}`,
  productHunt: `https://www.producthunt.com/@${HANDLE}`,
  toptal: "https://www.toptal.com/designers/resume/damir-kotoric",
  gitHub: `https://github.com/${HANDLE}`,
} as const;

/** Public profiles, for schema sameAs, so search and AI tools tie them to this site. */
export const PROFILES = [
  socials.linkedIn,
  socials.x,
  socials.gitHub,
  socials.dribbble,
  socials.productHunt,
  socials.toptal,
];

export const PERSON_ID = `${SITE_URL}/#person`;

export const CONTACT_CARD_PATH = "/links/damir-kotoric.vcf";
