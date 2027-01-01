"use client";

import Link from "@/components/route-link";
import { Heading } from "@/components/practice/heading";
import { useHydrated } from "@/hooks/use-hydrated";

import { useState, useId, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  MoveRight,
} from "lucide-react";
import Image from "next/image";
import { track } from "@/lib/analytics";

type Exhibit =
  | "platforms"
  | "checkout"
  | "collector"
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
      {kind !== "direction" && kind !== "collector" && example}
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
      {(kind === "direction" || kind === "collector") && example}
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

const platforms = [
  { name: "Web", kit: "Material", hint: "The website shared its controls with the Android design." },
  { name: "Android", kit: "Material", hint: "Android used the same Material controls as the web, with its own layouts." },
  { name: "iOS", kit: "iOS", hint: "I kept a separate set of native controls for iOS." },
] as const;

function Platforms() {
  const ready = useHydrated();
  const [index, select] = useState(0);
  const hint = useId();
  const current = platforms[index];
  return (
    <section className="dk-choice-demo exhibit-platforms" aria-label="Nametag’s component library">
      <div className="dk-exhibit-object">
        <div className="dk-connection">
          <div aria-hidden="true">
            {["Material", "iOS"].map((kit) => (
              <span key={kit} className={current.kit === kit ? "is-lit" : ""}>{kit}</span>
            ))}
          </div>
          <svg viewBox="0 0 600 62" fill="none" aria-hidden="true">
            <path d="M145 0v20q0 11 11 11h288q11 0 11-11V0M300 31v31" />
            <path
              className="ink"
              d={current.kit === "iOS" ? "M455 0v20q0 11-11 11H311q-11 0-11 11v20" : "M145 0v20q0 11 11 11h133q11 0 11 11v20"}
            />
          </svg>
          <b>Nametag components</b>
          <svg viewBox="0 0 600 62" fill="none" aria-hidden="true">
            <path d="M94 62V42q0-11 11-11h390q11 0 11 11v20M300 0v62" />
            <path
              className="ink"
              d={[
                "M300 0v20q0 11-11 11H105q-11 0-11 11v20",
                "M300 0v62",
                "M300 0v20q0 11 11 11h184q11 0 11 11v20",
              ][index]}
            />
          </svg>
          <div role="group" aria-label="Choose a platform to trace its controls">
            {platforms.map(({ name }, i) => (
              <button
                type="button"
                key={name}
                disabled={!ready}
                aria-pressed={i === index}
                aria-controls={hint}
                onClick={() => {
                  select(i);
                  track("demo_used", { item: "decision_platforms" });
                }}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p id={hint} className="dk-platform-hint" role="status" aria-atomic="true">
        <span className="sr-only">{current.name} uses the {current.kit} kit. </span>
        {current.hint}
      </p>
    </section>
  );
}

function CollectorProfile() {
  return (
    <Choose
      name="Details from the original Nametag designs"
      kind="collector"
      options={[
        {
          label: "Live profile",
          hint: "New collectors could edit and share their profile as soon as they joined.",
          content: (
            <div className="dk-profile-notice">
              <Image
                src="/images/portfolio/nametag/profile.avif"
                width={3200}
                height={2400}
                unoptimized
                alt="Original Nametag notice. Your profile is live with a temporary username and is 20% complete."
              />
            </div>
          ),
        },
        {
          label: "Checklist",
          hint: "Writing a bio and choosing which items to display could wait.",
          content: (
            <div className="dk-profile-checklist">
              <Image
                src="/images/portfolio/nametag/profile-completion.avif"
                width={3476}
                height={2226}
                unoptimized
                alt="Original checklist with options to install the extension, add a bio, check your inventory and follow collectors."
              />
            </div>
          ),
        },
      ]}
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
    case "collector":
      return <CollectorProfile />;
    case "testing":
      return <Tests />;
  }
}
