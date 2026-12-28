import type { ProductKey } from "@/data/products";

export type TourChapter = {
  at: number;
  name: string;
  text: string;
};

type ProductTour = {
  title: string;
  duration: number;
  description: string;
  narration?: { captions: string };
  chapters: TourChapter[];
};

export const tours: Record<ProductKey, ProductTour> = {
  beamy: {
    title: "One chapter, four screens.",
    duration: 21.583,
    description: "Listen to two sentences from The Great Gatsby as the chapter moves from iPhone to Mac, iPad and Apple TV.",
    narration: { captions: "/images/portfolio/beamy/beamy.en.vtt" },
    chapters: [
      { at: 0, name: "iPhone", text: "Start listening to chapter four of The Great Gatsby on your iPhone." },
      { at: 7, name: "Mac", text: "The Mac picks up at 1:53:13, right where the iPhone left off." },
      { at: 11, name: "iPad", text: "A preview of bookmarks beside the player as the chapter continues." },
      { at: 17, name: "Apple TV", text: "The same chapter plays on the living room TV." },
    ],
  },
  donotstay: {
    title: "A room away from the music.",
    duration: 22,
    description: "A silent tour of the DoNotStay browser extension using a fictional hotel and sample reviews.",
    chapters: [
      {at: 0, name: "The listing", text: "A seaside hotel scores 9.2 out of 10. You have an early flight."},
      {at: 4, name: "Check the reviews", text: "DoNotStay finds a detail buried in 126 reviews. Live jazz on the terrace runs until 11 pm."},
      {at: 10, name: "Read the evidence", text: "Twelve reviews mention the music. One guest says their garden room was quiet."},
      {at: 16, name: "Choose a room", text: "You could stay at the same hotel and ask for a room facing the garden."},
    ],
  },
  rankdat: {
    title: "Behind a ranking.",
    duration: 26.867,
    description: "A silent tour of Rankdat, from a list of countries to a map of a single health indicator.",
    chapters: [
      {
        at: 0,
        name: "Browse the rankings",
        text: "Country lists put health and education figures side by side.",
      },
      {
        at: 6,
        name: "Pick a comparison",
        text: "An insight card highlights a gap in rates of high blood pressure.",
      },
      {
        at: 12,
        name: "Check the group",
        text: "The heading makes the age range explicit. This chart covers adults aged 30 to 79.",
      },
      { at: 19, name: "Explore the map", text: "Pointing at a country reveals its value on the same scale." },
    ],
  },
  stylespin: {
    title: "One outfit, many settings.",
    duration: 28.933,
    description:
      "A silent tour of StyleSpin. Three outfit photos sit alongside their AI-generated fashion clips.",
    chapters: [
      {
        at: 0,
        name: "The original outfit",
        text: "A small photo of a jumper and jeans sits beside a model wearing them.",
      },
      {
        at: 4,
        name: "A change of scene",
        text: "The cream jumper appears on a city street and a woodland path.",
      },
      { at: 11, name: "A second look", text: "Selecting the green jumper changes the model and setting." },
      { at: 20, name: "Evening light", text: "A black dress appears against the lights of a city at night." },
    ],
  },
};

export const tourSource = (key: ProductKey) => "/images/portfolio/" + key + "/" + key + ".mp4";
export const tourLink = (key: ProductKey, seconds: number) => "/products/" + key + "?t=" + seconds + "#tour";
