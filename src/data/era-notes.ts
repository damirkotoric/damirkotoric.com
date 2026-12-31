// Reuse the same historical detail wherever someone can open the story.
export const eraNotes = {
  booking: {
    when: "At Booking.com, 2017–2018",
    text: "A change to the payment step had to work across four platforms, more than 50 currencies and over a dozen ways to pay. Each experiment ran for about a month before we decided whether to roll it out.",
  },
  harvard: {
    when: "Back in 2018",
    text: "Apple had just added image recognition to ARKit. In Giza, the test for our prototype was whether a visitor could hold up a phone in a tomb and see colour line up with the carving on the wall.",
  },
  boston: {
    when: "Back in 2019",
    text: "For our walking tour of Boston’s North End, a visitor had to trust a new app with both their location and their camera. We had to explain why while they were still standing in the square.",
  },
  nsw: {
    when: "Back in 2020",
    text: "We had to work within both the NSW Government design system and CKAN, the software behind the catalogue. Testing the words with users gave us a way to improve the search before changing any code.",
  },
  orpheus: {
    when: "In 2019–2020",
    text: "Our archive had to work in English, Greek and Arabic. I worked with developers in Storybook to check how the same components read when the whole page changed direction.",
  },
  orpheusTranslation: {
    when: "Back in 2019–2020",
    text: "It was hard to translate the collection reliably from English into Arabic. One early layout also reversed the Arabic lettering. We fixed the text direction in our content management system (CMS).",
  },
  storyverse: {
    when: "Back in 2016",
    text: "That was the year Pokémon GO brought location-based games to the streets. I was exploring what a walk could unlock for a reader, with stories you could only open where they happened.",
  },
  krakatoa: {
    when: "Back in 2022",
    text: "Midjourney had just opened its public beta. For the first time I handed over a prompt as part of a design so the team could make new backgrounds as the catalogue grew.",
  },
  resell: {
    when: "Back in 2023",
    text: "Resell Calendar was taking shape as a community. Working with the founder and engineers, I had to design for the person who arrived after a raffle closed as well as the person watching the countdown.",
  },
  brokerengine: {
    when: "Back in 2021",
    text: "I started the redesign before Figma had AI tools. I managed all nine Figma files and the entire component library, designing hundreds of custom components by hand, down to their hover, disabled and error states.",
  },
  nametag: {
    when: "Back in 2022",
    text: "Figma didn’t have variable modes yet. For a button with five states, sharing across two platforms cut my workload from 15 variants to 10.",
  },
  envato: {
    when: "At Envato, 2013–2016",
    text: "Today I can prototype an idea in a day with AI. Back then, getting everyone in one room let us sketch, critique and revise the design together. By Friday we had a working prototype.",
  },
  research: {
    when: "At Envato, 2013–2016",
    text: "We used Google Hangouts as an observation room and Slack as the back channel. A colleague could flag a confusing moment while I still had time to ask about it.",
  },
  creative: {
    when: "Back in 2016",
    text: "DALL·E was still five years away. The images our models produced were unpredictable, so we gave designers a way to hold on to a good result as they experimented.",
  },
  oracy: {
    when: "Back in 2017",
    text: "We built automatic night mode into Oracy two years before Apple introduced system-wide Dark Mode on iPhone.",
  },
  queensland: {
    when: "Back in 2020",
    text: "Before AI prototyping tools, Queensland’s component library gave me a head start. I could focus on how surveyors would find and download data for a patch of land.",
  },
  cosmitto: {
    when: "Back in 2020",
    text: "The pandemic was pushing corporate training online. My 180 hours of design work covered both sides of the marketplace, from a provider listing a course to a company booking it.",
  },
  teaching: {
    when: "Back in 2016",
    text: "That was the year Jake Knapp and his co-authors published Sprint. Our students in Melbourne were already running their own design sprints by the end of the course.",
  },
  museum: {
    when: "Back in 2019",
    text: "Opening day was a month away. We settled the design direction in the first week to leave time for the developers to get the animations working on visitors’ phones.",
  },
};

export type EraKey = keyof typeof eraNotes;
