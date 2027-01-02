import { articlePath, studyList } from "@/data/studies";
import { essays } from "@/data/decisions";
import { EMAIL, FULL_NAME, ROLE, SITE_DESCRIPTION, SITE_URL } from "@/data/socials";
import { services, serviceKeys } from "@/data/services";
import { products, productKeys } from "@/data/products";
import { BUILD_PRICE, MAINTENANCE_PRICE, DAYS, RETAINER_TERMS, PRICE, REFUND } from "@/data/offer";
import { getAllPosts } from "@/lib/blog";
import { portfolioProjects } from "@/lib/portfolio-data";

export const dynamic = "force-static";
export async function GET() {
  const posts = (await getAllPosts()).filter((p) => !p.draft);
  const entry = (label: string, path: string, text: string) =>
    "- [" + label + "](" + SITE_URL + path + ") — " + text;
  const sections = [
    "# " + FULL_NAME + " · " + ROLE,
    "> " + SITE_DESCRIPTION,
    "Designing since 2009, working remotely since 2018. Based on Damir’s case study, Booking.com estimated the combined annual impact of experiments across mobile payments, accessibility and performance at €35M.",
    "## Work together",
    "Ongoing product work at " +
      PRICE +
      " USD a month, " +
      DAYS +
      ". " +
      RETAINER_TERMS +
      " End the engagement after the trial week for a refund of " +
      REFUND +
      " of that month.",
    `Process automation costs ${BUILD_PRICE} USD per month of development. Maintenance is optional after launch at ${MAINTENANCE_PRICE} USD per month.`,
    [
      entry("Services", "/services", "Scope, trial and rates"),
      entry(
        "What I’d build in a week",
        "/services/week-one",
        "A sample week in Slack with a fictional cabin builder. Audit prices, design a cabin in 3D, ask about the estimate and approve a final quote in the simulated sales inbox",
      ),
      ...serviceKeys.map((key) => entry(services[key].name, services[key].path, services[key].line)),
      entry("Contact", "/contact", "Project enquiries via the form or " + EMAIL),
    ].join("\n"),
    "## Case studies",
    portfolioProjects.map((p) => entry(p.title, "/work/" + p.slug, p.description)).join("\n"),
    "## Independent products",
    productKeys.map((k) => entry(products[k].name, "/products/" + k, products[k].line)).join("\n"),
    "## Craft",
    entry("Little big details", "/craft", "Homepage Lighthouse scores, accessibility, SEO, link previews and interactive examples of interface states."),
    studyList.map((d) => entry(d.title, articlePath(d.slug), d.summary)).join("\n"),
    entry(
      "Design decisions",
      "/decisions",
      "A collection of choices from my projects, with examples you can try.",
    ),
    essays.map((d) => entry(d.title, "/decisions/" + d.slug, d.summary)).join("\n"),
    "## Background",
    [
      entry("About", "/about", "Experience and remote collaboration"),
      entry("Testimonials", "/testimonials", "What clients and colleagues say"),
      entry("Work", "/work", "Project index"),
    ].join("\n"),
    ...(posts.length
      ? ["## Writing", posts.map((p) => entry(p.title, "/blog/" + p.slug, p.description)).join("\n")]
      : []),
  ];
  return new Response(sections.join("\n\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
