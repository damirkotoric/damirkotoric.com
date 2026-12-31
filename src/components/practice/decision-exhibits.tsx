"use client";

import Link from "@/components/route-link";
import { Heading } from "@/components/practice/heading";
import { useHydrated } from "@/hooks/use-hydrated";

import { useState, useId, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  MoveRight,
  CircleHelp,
  Mail,
  CheckCircle2,
  Timer,
  Ticket,
} from "lucide-react";
import Image from "next/image";
import { track } from "@/lib/analytics";

type Exhibit =
  | "platforms"
  | "checkout"
  | "filters"
  | "authentication"
  | "colour"
  | "draw"
  | "testing"
  | "direction"
  | "permission";
type ExhibitProps = { type: Exhibit };
type Option = { label: string; lang?: string; hint: string; content: ReactNode };

function Choose({
  name,
  options,
  kind,
  initial = 0,
}: {
  name: string;
  options: Option[];
  kind: Exhibit;
  initial?: number;
}) {
  const ready = useHydrated();
  const [index, select] = useState(initial);
  const current = options[index];
  const id = useId();
  const example = <div className="dk-exhibit-object" id={id}>{current.content}</div>;
  return (
    <section className={"dk-choice-demo exhibit-" + kind} aria-label={name}>
      {kind !== "direction" && example}
      <div className="dk-exhibit-bar">
        <div role="group" aria-label={name} className="dk-exhibit-buttons">
          {options.map((o, i) => (
            <button
              disabled={!ready}
              key={o.label}
              lang={o.lang}
              type="button"
              aria-controls={id}
              aria-pressed={index === i}
              onClick={() => {
                select(i);
                track("demo_used", { item: "decision_" + kind });
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
        <p aria-live="polite" aria-atomic="true">
          {current.hint}
        </p>
      </div>
      {kind === "direction" && example}
    </section>
  );
}

function Payment() {
  const ready = useHydrated();
  const [expectation, pick] = useState("");
  return (
    <section className="dk-expect" aria-label="A question from the payment study">
      <div className="dk-expect-design">
        <div>
          <span>Payment amount</span>
          <strong>€225.50</strong>
          <span className="dk-pretend">Pay now</span>
        </div>
        <span>Illustration of the prototype</span>
      </div>
      <div className="dk-expect-pick">
        <Heading as="h2">What would you expect next?</Heading>
        <div role="group" aria-label="Choose what you expect to happen">
          {["A final review", "A charge to my card"].map((v, i) => (
            <button
              disabled={!ready}
              type="button"
              key={v}
              aria-pressed={expectation === v}
              onClick={() => {
                pick(v);
                track("demo_used", { item: "decision_checkout" });
              }}
            >
              <span>{expectation === v ? <Check /> : i === 0 ? "A" : "B"}</span>
              {v}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {!expectation
            ? "Try either answer. This example can’t take payment."
            : expectation === "A final review"
              ? "Some travellers expected that too. Instead the prototype marked the booking as paid. They’d missed their last chance to check the dates."
              : "That’s what the prototype showed. The booking was marked as paid. Some travellers still expected a review screen."}
        </p>
        {expectation && (
          <Link href="/services/week-one#prototype" className="dk-text-link">
            Compare two sample checkouts <MoveRight aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}

function Platforms() {
  const opts = ["Web", "Android", "iOS"].map((label, i) => ({
    label,
    hint: [
      "Web used the Material foundation, shared with Android.",
      "Android used the same base, with its own screen layouts.",
      "iOS kept a separate set of native controls.",
    ][i],
    content: (
      <div
        className="dk-connection"
        role="img"
        aria-label={
          "The " +
          label +
          " mockups use the custom library with the " +
          (i === 2 ? "iOS" : "Material") +
          " kit."
        }
      >
        <div>
          <span className={i !== 2 ? "is-lit" : ""}>Material</span>
          <span className={i === 2 ? "is-lit" : ""}>iOS</span>
        </div>
        <svg viewBox="0 0 600 62" fill="none" aria-hidden="true">
          <path d="M145 0v20q0 11 11 11h288q11 0 11-11V0M300 31v31" />
          <path
            className="ink"
            d={i === 2 ? "M455 0v20q0 11-11 11H311q-11 0-11 11v20" : "M145 0v20q0 11 11 11h133q11 0 11 11v20"}
          />
        </svg>
        <b>Nametag components</b>
        <svg viewBox="0 0 600 62" fill="none" aria-hidden="true">
          <path d="M94 62V42q0-11 11-11h390q11 0 11 11v20M300 0v62" />
          <path
            className="ink"
            d={
              [
                "M300 0v20q0 11-11 11H105q-11 0-11 11v20",
                "M300 0v62",
                "M300 0v20q0 11 11 11h184q11 0 11 11v20",
              ][i]
            }
          />
        </svg>
        <div>
          {["Web", "Android", "iOS"].map((p, k) => (
            <span key={p} className={k === i ? "is-lit" : ""}>
              {p}
            </span>
          ))}
        </div>
      </div>
    ),
  }));
  return <Choose name="Trace a platform through the library" kind="platforms" options={opts} />;
}

function Authentication() {
  return (
    <Choose
      name="Follow a visit through the same entry point"
      kind="authentication"
      options={["First visit", "Returning"].map((label, i) => ({
        label,
        hint: i
          ? "Once you verify your email, Nametag finds your account and opens your collection."
          : "Once you verify a new email address, Nametag helps you set up your collection.",
        content: (
          <div className="dk-route-diagram">
            <div>
              <Mail />
              <small>Same first step</small>
              <strong>Continue with email</strong>
            </div>
            <MoveRight aria-hidden="true" />
            <div key={label}>
              {i ? <CheckCircle2 /> : <CircleHelp />}
              <small>{i ? "Account found" : "New account"}</small>
              <strong>{i ? "Open collection" : "Set up collection"}</strong>
            </div>
          </div>
        ),
      }))}
    />
  );
}

// Same five example tasks, dates and lenders as the film.
const exampleTasks = [
  ["CommBank", "Check payslips", 0],
  ["CommBank", "Send payslips", 3],
  ["ANZ", "Check ID", 0],
  ["Westpac", "Send contract", 4],
  ["CommBank", "Follow up", 10],
] as const;

function Filters() {
  const ready = useHydrated();
  const [due, setDue] = useState("7");
  const [lender, setLender] = useState("CommBank");
  const count = Number(!!due) + Number(!!lender);
  const visible = exampleTasks.filter(([bank, , days]) =>
    (!due || days <= Number(due)) && (!lender || lender === bank));
  const found = visible.some(([bank]) => bank === "ANZ");
  const initial = lender === "CommBank" && due === "7";
  function log() {
    track("demo_used", { item: "decision_filters" });
  }
  return (
    <section className="dk-choice-demo exhibit-filters" aria-label="Filter five sample mortgage tasks">
      <div className="dk-task-scene">
        <div className="dk-task-card">
          <header>
            <strong>Filters</strong>
            <span>{count} active</span>
            <button type="button" disabled={!ready || !count} onClick={() => {
              setDue(""); setLender(""); log();
            }}>Clear</button>
          </header>
          <div className="dk-task-rules">
            <label>
              <span data-active={!!due}>Due</span>
              <select value={due} disabled={!ready} onChange={event => { setDue(event.target.value); log(); }}>
                <option value="">Any time</option>
                <option value="0">Today</option>
                <option value="7">Next 7 days</option>
              </select>
            </label>
            <label>
              <span data-active={!!lender}>Lender</span>
              <select value={lender} disabled={!ready} onChange={event => { setLender(event.target.value); log(); }}>
                <option value="">All lenders</option>
                <option>CommBank</option>
                <option>ANZ</option>
                <option>Westpac</option>
              </select>
            </label>
          </div>
          <table>
            <caption>{visible.length} of {exampleTasks.length} tasks</caption>
            <thead><tr><th scope="col">Bank</th><th scope="col">Task</th><th scope="col">Due in</th></tr></thead>
            <tbody>
              {visible.map(([bank, task, days]) => (
                <tr key={task} data-target={bank === "ANZ"}>
                  <th scope="row">{bank}</th><td>{task}</td><td>{days ? days + " days" : "Today"}</td>
                </tr>
              ))}
              {!visible.length && (
                <tr><td colSpan={3}>No tasks match both filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="dk-task-caption">
        <p aria-live="polite" aria-atomic="true">
          <span className="sr-only">{visible.length} tasks shown. </span>
          {initial ? "The CommBank call is over. Can you find the ANZ task that’s due today?"
            : found ? "The ANZ identity check is due today. " + (count ? "Clear the filters to see all five tasks." : "All five tasks are back.")
            : "The Lender filter is hiding ANZ. Change it or clear the filters."}
        </p>
        <button type="button" disabled={initial || !ready} onClick={() => {
          setDue("7"); setLender("CommBank"); log();
        }}>Reset example</button>
      </div>
    </section>
  );
}

function Colour() {
  const palette = ["#f4edff", "#e8d6ff", "#dac0ff", "#c398ff", "#a970fa", "#8a46f0", "#7030d9", "#5d21bf", "#431488", "#32115e"];
  return (
    <Choose
      name="Compare two ways to darken the Publish button"
      kind="colour"
      options={["Original", "Darken both", "Button only"].map((label, i) => {
        const button = i === 0 ? 6 : 9;
        const link = i === 1 ? 9 : 6;
        return {
          label,
          hint: [
            "Publish and Read article both use Purple 600. How would you darken just the button?",
            "Changing the shared colour makes the link darker too.",
            "With separate names, I can change Button fill and keep Link text at Purple 600.",
          ][i],
          content: (
            <div className="dk-swatch">
              <div className="dk-tints" aria-hidden="true">
                {palette.map((shade, n) => (
                  <div key={shade} style={{ background: shade }}>
                    {(n === button || n === link) && <Check />}
                  </div>
                ))}
              </div>
              <div className="dk-token-example">
                <div>
                  <span style={{ background: palette[button] }}>Publish</span>
                  <small>Button fill</small>
                  <b>Purple {button}00</b>
                </div>
                <div>
                  <span style={{ color: palette[link] }}>Read article</span>
                  <small>Link text</small>
                  <b>Purple {link}00</b>
                </div>
              </div>
            </div>
          ),
        };
      })}
    />
  );
}

function Raffle() {
  return (
    <Choose
      name="Move through a raffle"
      kind="draw"
      options={["Open", "Drawing", "Finished"].map((label, i) => ({
        label,
        hint: [
          "While entries are open, time remaining matters most.",
          "Entries have closed. The result is still pending.",
          "After the draw, give participants somewhere to look.",
        ][i],
        content: (
          <div className="dk-ticket" key={label}>
            <span>
              <Ticket />
              Raffle for Retail
            </span>
            <div>
              {i === 0 ? <Timer /> : i === 1 ? <CircleHelp /> : <CheckCircle2 />}
              <b>{["Time left to enter", "Draw in progress", "Draw complete"][i]}</b>
              <p>
                {
                  [
                    "12 days  ·  16 hours  ·  42 minutes",
                    "We’ll email participants shortly.",
                    "Check your email for the result.",
                  ][i]
                }
              </p>
            </div>
          </div>
        ),
      }))}
    />
  );
}
function Tests() {
  return (
    <Choose
      name="Compare two usability research methods"
      kind="testing"
      options={["Tree test", "First click"].map((label, i) => ({
        label,
        hint: i
          ? "On the homepage, where did people click first? This measured a different task, so the two scores can’t tell us whether the design improved."
          : "Could people find the data in a list of labels alone? This score counts paths that reached the right place.",
        content: (
          <div className="dk-test-figure">
            <div key={label}>
              <b>
                {i ? "80" : "71"}
                <span>%</span>
              </b>
              <p>{i ? "Average task completion" : "Successful paths"}</p>
            </div>
            <div>
              <Image
                src={"/images/portfolio/nsw-cdp/testing-" + (i + 1) + ".avif"}
                width={960}
                height={720}
                unoptimized
                alt={i ? "NSW portal homepage with recorded clicks" : "Tree-test results for the NSW portal"}
              />
            </div>
          </div>
        ),
      }))}
    />
  );
}
const monasteryPhotos = [
  { file: "courtyard", alt: ["Courtyard with a dark doorway on the left", "Αυλή με μια σκοτεινή πόρτα στα αριστερά", "فناء بمدخل مظلم على اليسار"] },
  { file: "dome", alt: ["Gold paintings inside the dome", "Χρυσές τοιχογραφίες στον τρούλο", "رسوم ذهبية داخل القبة"] },
  { file: "wall", alt: ["Painted arches on the church wall", "Ζωγραφισμένες αψίδες στον τοίχο του ναού", "أقواس مرسومة على جدار الكنيسة"] },
  { file: "capital", alt: ["Leaves carved into a column", "Σκαλιστά φύλλα σε κίονα", "أوراق منحوتة على عمود"] },
  { file: "painting", alt: ["A face in a wall painting", "Πρόσωπο σε τοιχογραφία", "وجه في لوحة جدارية"] },
] as const;

const archiveLanguages = [
  {
    label: "English", lang: "en", dir: "ltr",
    title: "The Red Monastery Archive",
    introduction: "Photographs of a Coptic church in Sohag, Egypt.",
    photo: "Photo", of: "of", next: "Next photo",
    hint: "Pick a photo, then switch to Arabic.",
  },
  {
    label: "Ελληνικά", lang: "el", dir: "ltr",
    title: "Το αρχείο της Κόκκινης Μονής",
    introduction: "Φωτογραφίες ενός κοπτικού ναού στο Σοχάγκ της Αιγύπτου.",
    photo: "Φωτογραφία", of: "από", next: "Επόμενη φωτογραφία",
    hint: "English and Greek both start on the left.",
  },
  {
    label: "العربية", lang: "ar", dir: "rtl",
    title: "أرشيف الدير الأحمر",
    introduction: "صور لكنيسة قبطية في سوهاج بمصر.",
    photo: "الصورة", of: "من", next: "الصورة التالية",
    hint: "In Arabic, the gallery starts on the right.",
  },
] as const;

function Reading() {
  const [photo, setPhoto] = useState(0);
  const selected = monasteryPhotos[photo];
  const number = (n: number, lang: string) => n.toLocaleString(lang === "ar" ? "ar-EG-u-nu-arab" : lang);
  return (
    <Choose
      name="Switch the reading direction"
      kind="direction"
      options={archiveLanguages.map((copy, i) => ({
        label: copy.label,
        lang: copy.lang,
        hint: copy.hint,
        content: (
          <div className="dk-archive-example" dir={copy.dir} lang={copy.lang}>
            <Image
              className="dk-archive-panorama"
              unoptimized
              width={2100}
              height={371}
              src={`/fit/red-monastery-${selected.file}.webp`}
              alt={selected.alt[i]}
            />
            <div className="dk-archive-intro">
              <Image
                unoptimized
                width={220}
                height={192}
                src="/fit/red-monastery-arce.webp"
                alt="American Research Center in Egypt"
                lang="en"
              />
              {/* Overlap the translations so the tallest one reserves space.
                  The language buttons then stay under the reader’s thumb. */}
              {archiveLanguages.map((translation) => (
                <div key={translation.lang} lang={translation.lang} dir={translation.dir} aria-hidden={translation !== copy}>
                  <b>{translation.title}</b>
                  <p>{translation.introduction}</p>
                </div>
              ))}
            </div>
            <div className="dk-archive-controls">
              <button type="button" onClick={() => setPhoto((photo + 1) % monasteryPhotos.length)}>
                {copy.next} <ArrowRight aria-hidden="true" />
              </button>
              <span aria-live="polite" aria-atomic="true">
                <span>{copy.photo} </span>
                <bdi dir={copy.dir}>{number(photo + 1, copy.lang)} {copy.of} {number(monasteryPhotos.length, copy.lang)}</bdi>
              </span>
            </div>
            <div className="dk-archive-photos">
              {monasteryPhotos.map(({ file, alt }, index) => (
                <button
                  key={file}
                  type="button"
                  aria-pressed={index === photo}
                  onClick={() => setPhoto(index)}
                >
                  <Image
                    unoptimized
                    width={180}
                    height={108}
                    src={`/fit/red-monastery-${file}.webp`}
                    alt={alt[i]}
                  />
                </button>
              ))}
            </div>
          </div>
        ),
      }))}
    />
  );
}

function Permission() {
  return (
    <Choose
      name="Walk through the museum guide"
      kind="permission"
      options={["Demonstrate", "Explain", "Explore"].map((label, i) => ({
        label,
        hint: [
          "The opening video shows a visitor what the guide can reveal.",
          "The app explains why it needs the camera. This sample never requests access.",
          "With access, tapping a marker reveals the story behind a detail.",
        ][i],
        content: (
          <div className="dk-museum">
            <Image
              loading="eager"
              unoptimized
              width={1831}
              height={1221}
              src="/images/portfolio/zhejiang/app-in-use.avif"
              alt="A museum visitor trying the guide in front of a painting"
            />
            <div className="dk-museum-cell" key={label}>
              <Image
                loading="eager"
                src={
                  "/images/portfolio/zhejiang/" +
                  (i === 2 ? "ar-interaction" : "onboarding-permission") +
                  ".avif"
                }
                width={1800}
                height={1350}
                unoptimized
                className={"ex-screen-" + i}
                alt={
                  [
                    "A demonstration of the artwork annotations",
                    "The message explaining camera access",
                    "An artwork annotation after permission has been granted",
                  ][i]
                }
              />
            </div>
          </div>
        ),
      }))}
    />
  );
}

export function DecisionExhibit({ type }: ExhibitProps) {
  switch (type) {
    case "platforms":
      return <Platforms />;
    case "permission":
      return <Permission />;
    case "checkout":
      return <Payment />;
    case "filters":
      return <Filters />;
    case "authentication":
      return <Authentication />;
    case "colour":
      return <Colour />;
    case "draw":
      return <Raffle />;
    case "testing":
      return <Tests />;
    case "direction":
      return <Reading />;
  }
}
