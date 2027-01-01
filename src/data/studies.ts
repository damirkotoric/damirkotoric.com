import type { Decision, EssayKey } from "./decisions";

export const studies = {
  "testing-the-pay-button": {
    project: "booking-com",
    title: "Ask when travellers expect to be charged.",
    summary:
      "Some travellers tapped Pay expecting one last review. In the next test I’d pause just before the tap and ask when they think the money will leave their account.",
    highlight: "pause just before the tap",
  },
  "tree-test-or-first-click": {
    project: "nsw-climate-data-portal",
    title: "Test the labels before the layout.",
    summary:
      "I tested the navigation as a list of words first. Then I watched where people clicked on the homepage. That helped me tell which labels to rewrite and which links to make easier to spot.",
    highlight: "a list of words",
  },
} as const;

export type StudyKey = keyof typeof studies;
export type Study = Pick<Decision, "project" | "title" | "summary" | "highlight" | "era"> & { slug: StudyKey };
export const studyList: Study[] = (Object.keys(studies) as StudyKey[]).map((slug) => ({ slug, ...studies[slug] }));

export function studyFor(slug: string) {
  return studyList.find((study) => study.slug === slug);
}

export type ArticleKey = StudyKey | EssayKey;
export function isStudy(slug: string): slug is StudyKey {
  return Object.hasOwn(studies, slug);
}
export function articlePath(slug: ArticleKey) {
  return (isStudy(slug) ? "/craft/" : "/decisions/") + slug;
}
