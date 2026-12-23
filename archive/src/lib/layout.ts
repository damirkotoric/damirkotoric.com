/** Horizontal page padding shared by the service and details pages. */
export const gutter = "px-6 lg:px-16 2xl:px-40 3xl:px-80";

/**
 * The two-column split on the service pages: the left column (copy, a label,
 * a first step) and the right one (a visual, the questions, a second step)
 * keep the same proportions and gap in every section, so the columns line up
 * all the way down the page.
 */
export const split = "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-16 2xl:gap-x-24";

/** Two equal columns with the split's gap, for pairs of equals such as the project steps. */
export const halves = "lg:grid-cols-2 lg:gap-x-16 2xl:gap-x-24";
