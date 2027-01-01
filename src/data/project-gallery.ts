// Context for the original screens selected by each chapter’s “more” link.
export const extras: Record<string, Record<string, string>> = {
  nametag: {
    "Product Design":
      "The Chrome extension brought people’s collections to Twitter and Discord. Artists and creators had themed spaces of their own. We called the collectibles Nokens and released them in timed drops.",
    "Component Architecture":
      "Each Noken page had to describe a claim in progress, completed or expired. In Figma I put the page mockups beside the component states, so the engineers could follow a change all the way to the screen.",
    "Onboarding & Auth":
      "Collectors could sign in with a social account, email, a wallet such as MetaMask or a QR code. We gave new collectors a temporary username so they could claim a piece before choosing a name for their public profile.",
    "iOS & Android Concepts":
      "The original app concepts adapted navigation, iconography and even the corner radius of a button to the conventions of each platform. We eventually focused on the web.",
    "Design System":
      "I was the only designer. I used a Material foundation for web and Android and a separate iOS layer. The diagram shows which Figma files supplied the custom components and which files used them in finished screens.",
  },
  brokerengine: {
    "Deal pipeline and filters":
      "A mortgage can pass through 15 stages. On the task board, brokers could filter by lender and due date to see what needed attention this week. On the deal board, they could save a search such as “Big loans & urgent” to use again tomorrow.",
    "Design System":
      "I extended Ant Design with hundreds of components in nine Figma files. For each I specified the default, hover, active, disabled and error states.",
    "Messaging & Communication":
      "A broker chasing a payslip might need to contact the client, ask a teammate to check the document and leave a note on the deal. Here’s how I helped brokers keep track of who they were writing to and what they were discussing.",
  },
  beyondwords: {
    "Semantic Colours":
      "The colour system gave names to interactive states, text hierarchy and backgrounds. A team member could look up a role and see which palette value it used.",
    "SaaS Design":
      "Before a new editor could publish, they had to accept an invitation and set up their account. I designed these steps alongside security and plan management.",
    "Homepage Concept":
      "I explored how far the product’s visual language could extend onto a marketing homepage, where the reader has yet to try the editor.",
  },
  "booking-com": {
    "Conversion Optimisation":
      "The design work crossed mobile payments, accessibility and performance. Workshops gave us a chance to compare ideas with colleagues before committing engineering time to an experiment.",
  },
  "nsw-climate-data-portal": {
    "The Challenge":
      "A researcher, a resident and an emergency service can all be interested in the same place. They bring very different levels of confidence with climate projections.",
    "Design Direction":
      "I worked with New South Wales’ existing component library and the CKAN data platform. The report mockup shows where a summary would go. It uses placeholder text.",
    "User Testing":
      "I looked at the words people followed, their first click on the homepage and where they hesitated in moderated sessions. The report brought those observations together for the team.",
  },
  "gsq-open-data-portal": {
    "Inside the Queensland portal":
      "On the homepage, someone with a report number can start typing straight away. A surveyor can start further down, by choosing a region on the map. In this technical session, MiningQld introduces the Geological Survey of Queensland’s data portal.",
    "Design & Delivery":
      "Queensland’s Single Website Experience framework gave me an established palette and interface conventions. I could spend the short prototype window on the map, search and downloads within the constraints of CKAN.",
  },
  harvard: {
    "Giza AR":
      "We tested the prototype inside the tombs with Harvard’s Giza Project and Archimedes Digital.",
    "Parthenon AR":
      "For IARPS in Greece, I designed a concept for the Acropolis. Visitors could inspect 3D artefacts and see the lost statue of Athena in context. The proposal also used augmented reality to explore the case for returning the Parthenon marbles.",
    "Historic Blenheim AR":
      "Laser scanning revealed inscriptions in this 19th-century Virginia house. I spent about a day exploring whether a phone could help visitors see the hidden marks and learn who made them. We used the mockups to discuss the idea and estimate a build.",
    "Harvard Library AR":
      "A first-time visitor needed directions to the right building. Someone already inside might want to explore its collection. My concept moved from satellite maps and walking directions to the material held at each library.",
    "New Alexandria":
      "With Harvard’s Center for Hellenic Studies, I designed a split view that puts a passage beside a scholar’s commentary. That meant accommodating Greek, Latin and Arabic, with open reading and invitations to publish.",
  },
};
