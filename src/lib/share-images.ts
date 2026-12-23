import type { PortfolioProject } from "@/lib/portfolio-data";

// The case study still uses the original full-bleed photos and screens.
// The social image and CreativeWork metadata use this separate composition.
const projects = new Map<string, string>([
  ["beyondwords", "BeyondWords. An editor for the spoken word, with a view of the audio editor."],
  ["brokerengine", "BrokerEngine. One mortgage, fifteen stages. A broker’s pipeline of deals."],
  ["nametag", "Nametag. From alpha to 60,000 users. A colourful Cool Cats community page."],
  ["booking-com", "Booking.com. When “Pay” didn’t mean pay. A traveller’s booking on two phone screens."],
  ["gsq-open-data-portal", "Queensland Government. The map is the filter. A selected region narrows a geological data search."],
  ["boston-north-end", "Boston’s North End. A museum without walls. A phone reveals a story in a public square."],
  ["cosmitto", "Cosmitto. Find a course for the team. The corporate training marketplace."],
  ["creative-ai", "creative.ai. Text to design in 2016. A grid of images from the early design tool."],
  ["envato", "Envato. One week, one problem. A wall of wireframes and notes from a design sprint."],
  ["harvard", "Harvard’s Giza Project. A window into ancient Giza. A tablet over the carvings of a tomb."],
  ["nsw-climate-data-portal", "NSW Government. A small part of a very big dataset. The climate portal’s dataset view."],
  ["krakatoa", "Krakatoa. A market for digital goods. The marketplace across screen sizes."],
  ["oracy", "Oracy. Free books, read aloud. The audiobook player in light and dark mode."],
  ["orpheus", "Orpheus. One archive, many languages. A digital collection across devices."],
  ["resell-calendar", "Resell Calendar. 14,000 email signups in one year. A weekly newsletter for resellers."],
  ["storyverse", "Storyverse. You have to be there. Messages pinned to the Brooklyn Bridge."],
  ["teaching-at-general-assembly", "General Assembly. Teaching UX design. A black and white view of the Melbourne classroom."],
  ["zhejiang-museum-ar", "Zhejiang University Museum. A mural comes to life. A phone reveals details in the artwork."],
]);

export function projectShareImage(project: PortfolioProject) {
  const label = projects.get(project.slug);
  return {
    url: label ? "/images/share/" + project.slug + ".jpg" : project.ogImage.src,
    alt: label || project.ogImage.alt,
    width: 1200,
    height: 630,
  };
}

// Match the image file so a new post or a future replacement can supply its own text.
const captions = new Map<string, string>([
  ["home", "Damir Kotorić, product designer who builds. Damir’s portrait against a yellow brushstroke."],
  ["portfolio", "What I’ve designed and built. Beamy, a DoNotStay review and a view inside a Giza tomb."],
  ["about", "Hi, I’m Damir. Damir at a wall of notes during a design sprint."],
  ["contact", "What are you building? Damir Kotorić, with his portrait and a yellow brushstroke."],
  ["blog", "Notes on making software. A wall of sketches and votes on sticky notes."],
  ["testimonials", "In their words. Gold quotation marks introduce feedback about working with Damir Kotorić."],
  ["services", "Work with me. Damir Kotorić’s audiobook player, a hotel review and the Giza Project."],
  ["week-one", "A checkout redesign in Slack. Damir shares a product audit with three annotated screens."],
  ["product-redesign", "Start where people get stuck. A hotel booking on two phone screens at Booking.com."],
  ["mvp-development", "From an idea to the first release. The Beamy player on a phone."],
  ["ai-integration-services", "What if the model gets it wrong? A hotel terrace and a DoNotStay warning about live music."],
  ["data-visualization-services", "What does this chart tell you? A comparison of volunteering in Indonesia and New Zealand."],
  ["business-process-automation-services", "One order. Three systems. In this example a freight order takes 18 minutes by hand and 3 with automation."],
  ["beamy", "Beamy. Your audiobooks, beautifully kept. Alice’s Adventures in Wonderland in the audiobook player."],
  ["donotstay", "DoNotStay. Would you book this room? A hotel terrace and an evening music warning based on 126 reviews."],
  ["rankdat", "Rankdat. Where does your country stand? A chart of volunteering in Indonesia and New Zealand."],
  ["stylespin", "StyleSpin. From a hanger to a shop window. A flat lay beside a generated image of the outfit."],
  ["seo-with-ahrefs-and-claude", "How I do SEO with Ahrefs and Claude. An illustration of a search for MVP development services."],
  ["decisions", "Design decisions. A Gatsby audiobook cover, an Undo button and part of a hotel review."],
  ["decision-undo-audiobook-skips", "Beamy. An undo button for your ears. An Undo control over the cover of The Great Gatsby."],
  ["decision-camera-permission", "Zhejiang University Museum. Show what the camera can do. A visitor holds a phone up to a mural."],
  ["decision-three-platforms-two-variants", "Three platforms, two sets of components. A Figma library with Material, iOS and web controls."],
  ["decision-testing-the-pay-button", "Booking.com. The question behind a tap on Pay. A prototype shows a payment of €225.50."],
  ["decision-evidence-in-ai-reviews", "DoNotStay. How noisy is “noisy”? The hotel review behind a warning about live music."],
  ["decision-filters-in-a-busy-workflow", "BrokerEngine. Where’s the lender filter? The Lender row highlighted in the deal and task filters."],
  ["decision-one-sign-in-flow", "Nametag. Do I already have an account? A single screen offers ways to continue."],
  ["decision-semantic-colours", "BeyondWords. Which purple is this? A named primary action colour in the design system."],
  ["decision-percentage-points", "Rankdat. Twenty points or fifty-four per cent? Indonesia at 57% and New Zealand at 37%."],
  ["decision-after-the-last-entry", "Resell Calendar. The raffle is over. Now what? A ticket and a countdown clock."],
  ["decision-tree-test-or-first-click", "NSW Climate Data Portal. Was it the label or the layout? A view of the test results."],
  ["decision-right-to-left-layouts", "Orpheus. Which side does a collection start on? The same archive in two reading directions."],
  ["decision-ar-inside-a-tomb", "The Giza Project. What colour were the carvings? A tablet against a carved wall."],
]);

export function describeShareImage(url: string, fallback: string) {
  const key = url.match(/^\/images\/share\/([a-z0-9-]+)\.jpg$/)?.[1];
  return (key && captions.get(key)) || fallback;
}
