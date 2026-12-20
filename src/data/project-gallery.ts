// The short project story makes the main choice visible. In the optional
// gallery, group every other asset with the context it needs to make sense.
type GalleryIntro = { label: string; notes: Record<string, string> };
export const extras: Record<string, GalleryIntro> = {
  nametag: {
    label: "Product video, onboarding and Figma files",
    notes: {
      "Product Design":
        "The Chrome extension brought people’s collections to Twitter and Discord. Artists and creators had themed spaces of their own. We called the collectibles Nokens and released them in timed drops.",
      "Component Architecture":
        "Each Noken page had to describe a claim in progress, completed or expired. In Figma I put the page mockups beside the component states, so the engineers could follow a change all the way to the screen.",
      "Onboarding & Auth":
        "These are the steps after someone chooses a way in. We supported social accounts, email, wallets such as MetaMask and QR codes. A person could start using Nametag and finish their profile later.",
      "iOS & Android Concepts":
        "The original app concepts adapted navigation, iconography and even the corner radius of a button to the conventions of each platform. We eventually focused on the web.",
      "Design System":
        "I was the only designer. I used a Material foundation for web and Android and a separate iOS layer. The diagram shows which Figma files supplied the custom components and which files used them in finished screens.",
    },
  },
  brokerengine: {
    label: "Original workflow, filters and component library",
    notes: {
      "Design Overhaul":
        "These are the complete boards on either side of the comparison. Follow a single deal down a column, then look for the next thing that needs attention.",
      "Simplifying Complexity":
        "A mortgage passes through fifteen stages. The broker has to manage documents, contacts and compliance at each one. The filter designs show how the same set of choices could work on both the deal board and a task list.",
      "Design System":
        "I extended Ant Design with hundreds of components in nine Figma files. For each I specified the default, hover, active, disabled and error states.",
      "Messaging & Communication":
        "A short note, a client reply and a request for documents all start here. I designed the composer as part of the threaded conversation, with internal comments kept separate.",
    },
  },
  beyondwords: {
    label: "Colour roles, publishing screens and homepage concept",
    notes: {
      "Semantic Colours":
        "The colour system gave names to interactive states, text hierarchy and backgrounds. A team member could look up a role and see which palette value it used.",
      "SaaS Design":
        "I applied the library to the voice editor, article management and publishing. Account setup, password resets and two-factor authentication needed just as much care. They could be the first thing an editor saw.",
      "Homepage Concept":
        "I explored how far the product’s visual language could extend onto a marketing homepage, where the reader has yet to try the editor.",
    },
  },
  "booking-com": {
    label: "Inside a Booking.com design workshop",
    notes: {
      "Conversion Optimisation":
        "The design work crossed mobile payments, accessibility and performance. Workshops gave us a chance to compare ideas with colleagues before committing engineering time to an experiment.",
    },
  },
  "nsw-climate-data-portal": {
    label: "Early analysis, reports and usability tests",
    notes: {
      "The Challenge":
        "A researcher, a resident and an emergency service can all be interested in the same place. They bring very different levels of confidence with climate projections.",
      "Design Direction":
        "I worked with New South Wales’ existing component library and the CKAN data platform. The reports gave people another way to approach the information alongside the datasets.",
      "User Testing":
        "I looked at the words people followed, their first click on the homepage and where they hesitated in moderated sessions. The report brought those observations together for the team.",
    },
  },
  "gsq-open-data-portal": {
    label: "Portal walkthrough and Queensland design framework",
    notes: {
      "The Challenge":
        "A person out in the field might start with a location. Someone in the office might already know the record they need. The portal had to support both routes through the same catalogue.",
      "Design & Delivery":
        "Queensland’s Single Website Experience framework gave me an established palette and interface conventions. I could spend the short prototype window on the map, search and downloads within the constraints of CKAN.",
    },
  },
  harvard: {
    label: "Giza footage and four related cultural projects",
    notes: {
      "Giza AR":
        "The prototype in context, made with Harvard’s Giza Project through Archimedes Digital. The additional concepts below span several institutions and commissions.",
      "Parthenon AR":
        "For IARPS in Greece, I designed a concept for the Acropolis. Visitors could inspect 3D artefacts and see the lost statue of Athena in context. The proposal also used augmented reality to explore the case for returning the Parthenon marbles.",
      "Historic Blenheim AR":
        "Laser scanning revealed inscriptions in this 19th-century Virginia house. I spent about a day exploring whether a phone could help visitors see the hidden marks and learn who made them. We used the mockups to discuss the idea and estimate a build.",
      "Harvard Library AR":
        "A first-time visitor needed directions to the right building. Someone already inside might want to explore its collection. My concept moved from satellite maps and walking directions to the material held at each library.",
      "New Alexandria":
        "With Harvard’s Center for Hellenic Studies, I designed a split view that puts a passage beside a scholar’s commentary. That meant accommodating Greek, Latin and Arabic, with open reading and invitations to publish.",
    },
  },
};
