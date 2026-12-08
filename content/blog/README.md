# Writing posts

## The rule

A post is mostly things to look at. Screenshots, illustrations, recordings,
with text between them. If a post can be read without scrolling past a
single image, it is not finished.

Aim for a visual every two or three paragraphs. A claim about an interface
is worth less than a picture of it.

## What counts

- **Screenshots.** Of the real thing: the real tool, the real screen, the
  real number. Crop to what matters.
- **Recordings.** A screencast of the work happening, or a capture of the
  product running, like the Beamy films. Real screen, real cursor.
- **Illustrations and diagrams.** Drawn in code, in the site's own tokens,
  animated where it helps.
- **Before and after.** Two states the reader compares.

## What does not

- Slides turned into a video. Text on a coloured rectangle, panning. If the
  "video" could have been a PNG, make it a PNG.
- Stock photography.
- Screenshots of text that could have been text.
- A diagram that restates the sentence above it.

## Components

Available inside any `.mdx` post, no import needed.

```mdx
<Shot src="/images/blog/<post>/thing.webp" alt="" width={2400} height={1400}
  caption="What the reader should notice." />

<Shot light="/images/blog/<post>/a-light.webp" dark="/images/blog/<post>/a-dark.webp"
  alt="" width={2400} height={1400} />

<Clip src="/videos/blog/<post>/run.mp4" poster="/videos/blog/<post>/run.jpg"
  caption="" controls />

<Compare caption="Before, and after.">
  <Shot ... />
  <Shot ... />
</Compare>
```

`Shot` and `Clip` break out of the 680px reading measure and use the space to
the right, so interface shots are legible. `bare` drops the frame for a shot
that is already a whole window. `Clip` loops silently unless `controls` is
set, which is the right choice for anything longer than a few seconds.

## Assets

Images in `public/images/blog/<slug>/`, video in `public/videos/blog/<slug>/`.
Export screenshots at 2x and save as `.webp`. Video as `.mp4`, H.264, with a
`.jpg` poster, and compress it: a background loop has no business being over
a megabyte.
