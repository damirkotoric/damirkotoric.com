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
} from "lucide-react";
import Image from "next/image";
import { track } from "@/lib/analytics";

type Exhibit =
  | "platforms"
  | "checkout"
  | "authentication"
  | "testing"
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
  kind: Exhibit | "direction";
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
                track("demo_used", { item: kind === "direction" ? "internationalisation" : "decision_" + kind });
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
    hint: "In English, the title sits on the left and the arrow points right.",
  },
  {
    label: "Ελληνικά", lang: "el", dir: "ltr",
    title: "Το αρχείο της Κόκκινης Μονής",
    introduction: "Φωτογραφίες ενός κοπτικού ναού στο Σοχάγκ της Αιγύπτου.",
    photo: "Φωτογραφία", of: "από", next: "Επόμενη φωτογραφία",
    hint: "Greek uses the same left-to-right layout as English.",
  },
  {
    label: "العربية", lang: "ar", dir: "rtl",
    title: "أرشيف الدير الأحمر",
    introduction: "صور لكنيسة قبطية في سوهاج بمصر.",
    photo: "الصورة", of: "من", next: "الصورة التالية",
    hint: "In Arabic, the title sits on the right and the arrow points left.",
  },
] as const;

function GalleryLayout({ language }: { language: number }) {
  const copy = archiveLanguages[language];
  const [photo, setPhoto] = useState(0);
  const selected = monasteryPhotos[photo];
  const number = (n: number, lang: string) => n.toLocaleString(lang === "ar" ? "ar-EG-u-nu-arab" : lang);
  return (
    <div className="dk-archive-example" dir={copy.dir} lang={copy.lang}>
      <Image
        className="dk-archive-panorama"
        unoptimized
        width={2100}
        height={371}
        src={`/fit/red-monastery-${selected.file}.webp`}
        alt={selected.alt[language]}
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
              alt={alt[language]}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ArchiveGallery() {
  return (
    <Choose
      name="Compare gallery layouts"
      kind="direction"
      options={archiveLanguages.map((copy, i) => ({
        label: copy.label,
        lang: copy.lang,
        hint: copy.hint,
        // Key each preview by language so it starts on the first photo.
        content: <GalleryLayout key={copy.lang} language={i} />,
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
    case "authentication":
      return <Authentication />;
    case "testing":
      return <Tests />;
  }
}
