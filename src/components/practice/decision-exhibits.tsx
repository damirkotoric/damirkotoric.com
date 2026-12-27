"use client";
import { Heading } from "@/components/practice/heading";
import { useHydrated } from "@/hooks/use-hydrated";

import { useState, useId, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  MousePointer2,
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
  return (
    <section className={"dk-choice-demo exhibit-" + kind} aria-label={name}>
      <div className="dk-exhibit-object" id={id}>
        {current.content}
      </div>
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
              ? "Some travellers expected that too. Tapping Pay meant they were ready to review the details."
              : "That’s a reasonable reading of the button. Some travellers in the study still expected one more screen."}
        </p>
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
          ? "A recognised account goes straight back into Nametag."
          : "A new account continues into onboarding. The profile can wait.",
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
              <strong>{i ? "Open collection" : "Start onboarding"}</strong>
            </div>
          </div>
        ),
      }))}
    />
  );
}

function Filters() {
  // Pixel bounds of the open sections in the original 2880 × 1600 designs.
  const sections = [
    {
      label: "Due",
      screen: "tasks",
      y: 438,
      height: 431,
      alt: "Due is expanded. In Next 7 Days is checked.",
      hint: "The tick shows the date range. The blue dot marks Due as active.",
    },
    {
      label: "Lender",
      screen: "tasks",
      y: 892,
      height: 493,
      alt: "Lender is expanded with CommBank checked and five other banks unchecked.",
      hint: "CommBank narrows the list again. The count at the top includes both filters.",
    },
    {
      label: "Saved filters",
      screen: "deals",
      y: 114,
      height: 573,
      alt: "Four saved filters on the deal board, including Big loans & urgent.",
      hint: "On the deal board, brokers can reopen a saved search by name.",
    },
  ];
  return (
    <Choose
      name="Inspect the original BrokerEngine filters"
      kind="filters"
      options={sections.map(({ label, screen, y, height, alt, hint }) => ({
        label,
        hint,
        content: (
          <div className="dk-filter-samples">
            {[
              { top: 0, size: 112, description: screen === "tasks" ? "Filter, 2 active, Clear" : "Deal board filter" },
              { top: y, size: height, description: alt },
            ].map(({ top, size, description }) => (
              <div key={top} style={{ aspectRatio: "609 / " + size }}>
                <Image
                  loading="eager"
                  unoptimized
                  src={"/images/portfolio/brokerengine/" + screen + "-filters-open.avif"}
                  alt={description}
                  width={2880}
                  height={1600}
                  style={{ transform: "translateY(" + (-100 * top) / 1600 + "%)" }}
                />
              </div>
            ))}
          </div>
        ),
      }))}
    />
  );
}

function Colour() {
  return (
    <Choose
      name="Explore a semantic colour example"
      kind="colour"
      options={["Default", "Hover", "Active", "Disabled"].map((label, i) => ({
        label,
        hint: [
          "The interface asks for an interactive colour.",
          "A hover state can reference a darker step in the palette.",
          "The pressed state has an explicit role of its own.",
          "A disabled action gets a neutral colour.",
        ][i],
        content: (
          <div className="dk-swatch">
            <div className="dk-tints" aria-hidden="true">
              {[
                "#f4edff",
                "#e8d6ff",
                "#dac0ff",
                "#c398ff",
                "#a970fa",
                "#8a46f0",
                "#7030d9",
                "#5d21bf",
                "#431488",
                "#32115e",
              ].map((shade, n) => (
                <div key={n} style={{ background: shade }}>
                  {n === 6 + i && i !== 3 && <Check />}
                </div>
              ))}
            </div>
            <div className="dk-token-example">
              <code>{["interactive", "interactive-hover", "interactive-active", "disabled"][i]}</code>
              <span
                style={{
                  background: ["#7030d9", "#5d21bf", "#431488", "#e1e2e8"][i],
                  color: i === 3 ? "#464856" : "#fff",
                }}
              >
                Publish{i === 1 && <MousePointer2 />}
              </span>
            </div>
          </div>
        ),
      }))}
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
          ? "With layout visible, where would someone start?"
          : "With only the hierarchy of labels, could someone find the right destination?",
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
function Reading() {
  return (
    <Choose
      name="Switch the reading direction"
      kind="direction"
      options={["English", "Ελληνικά", "العربية"].map((label, i) => ({
        label,
        lang: ["en", "el", "ar"][i],
        hint: [
          "Find the door on the left. Switch to Arabic and watch the arrow beside “Egypt”.",
          "Greek reads left to right too. The arrow still points right.",
          "In Arabic, the arrow points left. The doorway is still where your colleague saw it.",
        ][i],
        content: (
          <div className="dk-archive-example" dir={i === 2 ? "rtl" : "ltr"}>
            <Image
              loading="lazy"
              width={1320}
              height={402}
              unoptimized
              src="/fit/red-monastery-courtyard.webp"
              alt="The Red Monastery courtyard with a dark doorway on the left"
            />
            <div lang={["en", "el", "ar"][i]}>
              <span>
                {["Collection", "Συλλογή", "المجموعة"][i]} <ChevronDown />
              </span>
              <b>{["The Red Monastery", "Το Κόκκινο Μοναστήρι", "الدير الأحمر"][i]}</b>
              <p>
                {["Egypt", "Αίγυπτος", "مصر"][i]} <ArrowRight />
              </p>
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
