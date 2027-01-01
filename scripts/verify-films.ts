/** Run with pnpm check:films. Only needs FFmpeg and files in this checkout. */
import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { imageSize } from "image-size";
import { films, chapters, isArticleFilm, type FilmId } from "../src/data/films";
import { essays } from "../src/data/decisions";
import { studyList, articlePath } from "../src/data/studies";
import { tours, tourSource } from "../src/data/tours";
import words from "../src/data/film-text.json";

const seconds = (s: string) => s.split(":").reduce((value, next) => 60 * value + Number(next), 0);
function readCues(file: string, duration: number) {
  const [header, ...cues] = readFileSync(file, "utf8")
    .trim()
    .split(/\r?\n\r?\n/);
  assert.equal(header, "WEBVTT", file);
  assert.ok(cues.length, file);
  let last = 0;
  return cues.map((cue) => {
    const [durationLine, ...lines] = cue.split(/\r?\n/);
    const [start, end] = durationLine.split(" --> ").map(seconds);
    assert.ok(start >= last && start < end && end <= duration + 0.04, file + " " + durationLine);
    assert.ok(lines.join("").trim(), file);
    last = end;
    return { start, end, text: lines.join("\n") };
  });
}

let bytes = 0;
let frames = 0;
for (const slug of Object.keys(films) as FilmId[]) {
  const { duration } = films[slug];
  const path = (file: string) => resolve("public", "films", slug, file);
  const transcript = readFileSync(path("transcript.txt"), "utf8");
  if (isArticleFilm(slug)) {
    const article = [...essays, ...studyList].find((d) => d.slug === slug)!;
    assert.equal(films[slug].title, article.title, slug + " video and article titles differ");
    assert.ok(transcript.trimEnd().endsWith("damirkotoric.com" + articlePath(slug) + "#film"), slug + " transcript link differs");
    assert.ok(transcript.split("\n")[2].endsWith(article.title), slug + " transcript title differs");
  }
  for (const part of [...words[slug].text, words[slug].credit, words[slug].visual]) {
    assert.ok(transcript.includes(part), slug + " missing text");
  }
  const cues = readCues(path("en.vtt"), duration);
  for (const { text } of cues) assert.ok(transcript.includes(text), slug + " missing cue " + text);
  if (slug === "reel") {
    const list = readCues(path("chapters.vtt"), duration);
    assert.deepEqual(
      list.map(({ start, text }) => [start, text]),
      chapters.map((c) => [c.time, c.label]),
    );
    assert.equal(list.at(-1)?.end, duration);
  }
  const scrub = imageSize(readFileSync(path("scrub.jpg")));
  assert.equal(
    (scrub.width / 10) * 9,
    (scrub.height / Math.ceil(duration / 10)) * 16,
    slug + " preview grid",
  );
  for (const portrait of [false, true]) {
    const file = path(portrait ? "mobile.mp4" : "film.mp4");
    bytes += statSync(file).size;
    const data = readFileSync(file);
    const moov = data.indexOf("moov");
    assert.ok(moov > 0 && moov < data.indexOf("mdat"), file + " needs fast start");
    const [video, audio] = JSON.parse(
      execFileSync("ffprobe", ["-v", "error", "-of", "json", "-show_streams", file], { encoding: "utf8" }),
    ).streams;
    // The browser walkthrough keeps the original DoNotStay exports at 60 fps.
    const original = slug === "evidence-in-ai-reviews";
    const [w, h, fps] = original
      ? (portrait ? [864, 1080, 60] : [1600, 1000, 60])
      : (portrait ? [1080, 1350, 30] : [1920, 1080, 30]);
    assert.deepEqual(
      [video.codec_name, video.width, video.height, video.pix_fmt, video.r_frame_rate],
      ["h264", w, h, "yuv420p", fps + "/1"],
      file,
    );
    if (slug === "reel") {
      assert.equal(audio, undefined, "The showreel is silent");
    } else {
      assert.deepEqual([audio.codec_name, audio.channels, audio.sample_rate], ["aac", 2, "48000"], file);
    }
    assert.equal(Number(video.nb_frames), Math.round(duration * fps), file);
    for (const track of audio ? [video, audio] : [video]) {
      assert.ok(
        Math.abs(Number(track.start_time)) < 0.035 && Math.abs(Number(track.duration) - duration) < 0.045,
        file,
      );
    }
    const img = imageSize(readFileSync(path(portrait ? "poster-tall.jpg" : "poster.jpg")));
    assert.equal(img.width * h, img.height * w, file + " cover");
    frames += Number(video.nb_frames);
    if (process.argv.includes("--decode")) {
      execFileSync("ffmpeg", [
        "-nostdin",
        "-v",
        "error",
        "-xerror",
        "-threads",
        "2",
        "-i",
        file,
        "-f",
        "null",
        "-",
      ]);
    }
  }
  console.log("OK", slug, cues.length, "cues");
}
console.log(Object.keys(films).length * 2, "edits ·", frames, "frames ·", (bytes / 1e6).toFixed(1), "MB");

// Chapter links seek into a single narration that spans every device handoff.
const tour = tours.beamy;
assert.ok(tour.narration);
const captions = readCues("public" + tour.narration.captions, tour.duration);
const { streams } = JSON.parse(
  execFileSync("ffprobe", ["-v", "error", "-of", "json", "-show_streams", "public" + tourSource("beamy")], {
    encoding: "utf8",
  }),
);
const [picture, voice] = streams;
assert.equal(voice?.codec_name, "aac", "Missing Beamy narration");
for (const stream of [picture, voice]) {
  assert.ok(Math.abs(Number(stream.start_time)) < 0.035);
  assert.ok(Math.abs(Number(stream.duration) - tour.duration) < 0.045);
}
for (const { at } of tour.chapters.slice(1)) {
  assert.ok(captions.some(({ start, end }) => start < at && end > at), "Missing caption at " + at);
}
