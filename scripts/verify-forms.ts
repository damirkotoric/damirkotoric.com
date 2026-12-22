/**
 * In-process contract checks for the live handlers with synthetic data.
 * No network access, credentials, real contacts or deployed endpoints.
 */
import assert from "node:assert/strict";

async function main() {
  process.env.NEXT_PUBLIC_EFFECTIVE_SITE_MODE = "live";
  delete process.env.RESEND_API_KEY;
  const { EMAIL, FULL_NAME } = await import("../src/data/socials");
  assert.equal(EMAIL, "mail@damirkotoric.com", "Keep live delivery on the verified inbox");
  const calls: { path: string; body: Record<string, unknown>; key: string | null }[] = [];
  const replies: Response[] = [];
  const json = (value: unknown, status = 200) => Response.json(value, { status });
  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input.toString());
    const body = typeof init?.body === "string" ? JSON.parse(init.body) : {};
    calls.push({ path: url.pathname, body, key: new Headers(init?.headers).get("Idempotency-Key") });
    const reply = replies.shift();
    assert(reply, "Unexpected network call to " + url.pathname);
    return reply;
  };
  const { POST: contact } = await import("../src/app/api/contact/route");
  const { POST: subscribe } = await import("../src/app/api/newsletter/route");
  const { POST: waitlist } = await import("../src/app/api/kaboom-waitlist/route");
  const brief = {
    name: "Sample Reader",
    email: "test@example.invalid",
    service: "data",
    budget: "retainer",
    project: "Design a view for our weekly report.\n\nTrack spend < $500 & compare Malmö to Zürich.",
    source: "linkedin",
    website: "",
  };
  function post(body: unknown, type = "application/json", ip = "192.0.2.1") {
    const raw = typeof body === "string" ? body : JSON.stringify(body);
    return new Request("http://127.0.0.1/api/mock", {
      method: "POST",
      body: raw,
      headers: { "Content-Type": type, "Content-Length": String(Buffer.byteLength(raw)), "x-real-ip": ip },
    });
  }
  assert.equal((await contact(post(brief))).status, 503);
  process.env.RESEND_API_KEY = "test-value-for-local-mocks-only";
  for (const patch of [
    { name: " " },
    { name: "N\nSmith" },
    { email: "bad" },
    { service: "unrecognised" },
    { source: "https://invalid.example" },
    { website: undefined },
    { project: "EBQgbulsBzdZvKPahSAPCbh" },
    { project: "  " },
    { budget: "" },
    { budget: undefined },
    { budget: "unsure" },
    { budget: "smaller" },
    { budget: "build" },
    { service: "automation", budget: "retainer" },
    { project: "x".repeat(2601) },
  ])
    assert.equal((await contact(post({ ...brief, ...patch }))).status, 400);
  assert.equal((await contact(post("{"))).status, 400);
  assert.equal((await contact(post(brief, "text/plain"))).status, 415);
  assert.equal((await contact(post("a".repeat(16385)))).status, 413);
  assert.equal(calls.length, 0);
  replies.push(
    json({ message: "Provider unavailable", name: "error" }, 503),
    json({}),
    json({ id: "owner-id" }),
    json({ id: "confirmation-id" }),
  );
  assert.equal((await contact(post(brief))).status, 503);
  assert.equal(calls.length, 1, "No receipt for a rejected enquiry");
  assert.equal((await contact(post(brief))).status, 503);
  assert.equal(calls.length, 2, "No receipt without an accepted email ID");
  assert.deepEqual(await (await contact(post(brief))).json(), { success: true, confirmationSent: true });
  assert.equal(calls.length, 4);
  const [sent, receipt] = calls.slice(-2);
  assert.equal(sent.path, "/emails");
  assert.equal([sent.body.to].flat().join(), EMAIL);
  assert.equal([sent.body.reply_to].flat().join(), brief.email);
  assert(String(sent.body.text).includes(brief.project));
  assert(String(sent.body.text).includes(brief.source));
  assert.equal(sent.body.html, undefined);
  assert.equal(receipt.path, "/emails");
  assert.equal([receipt.body.to].flat().join(), brief.email);
  assert.equal([receipt.body.reply_to].flat().join(), EMAIL);
  assert.equal(receipt.body.subject, "Your enquiry to " + FULL_NAME);
  assert.equal(receipt.body.html, undefined);
  for (const value of [
    brief.name, brief.email, "Make complex data usable", brief.project, "$10K USD a month works for us.",
  ]) {
    assert(String(receipt.body.text).includes(value));
  }
  assert(!String(receipt.body.text).includes(brief.source));
  assert(!String(receipt.body.text).includes("Source —"));
  assert.match(sent.key ?? "", /^contact\/[0-9a-f]{64}$/);
  assert.match(receipt.key ?? "", /^contact\/[0-9a-f]{64}$/);
  assert.notEqual(sent.key, receipt.key);
  assert.equal(calls[0].key, sent.key, "Retry an unchanged enquiry without duplicating it");

  // A failure to send the copy must not ask the visitor to send the enquiry again.
  for (const failure of [json({ message: "Unavailable", name: "error" }, 503), json({})]) {
    replies.push(json({ id: "another-owner-id" }), failure);
    const response = await contact(post({ ...brief, service: "unsure" }, "application/json", "192.0.2.2"));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true, confirmationSent: false });
    assert.notEqual(calls.at(-2)?.key, sent.key);
    assert(String(calls.at(-1)?.body.text).includes("Let’s decide together"));
  }
  const workflow = { ...brief, service: "automation", budget: "build", project: "Match invoices to orders before approval." };
  replies.push(json({ id: "workflow-owner-id" }), json({ id: "workflow-receipt-id" }));
  assert.deepEqual(await (await contact(post(workflow, "application/json", "192.0.2.2"))).json(), { success: true, confirmationSent: true });
  assert.match(String(calls.at(-2)?.body.subject), /Automation enquiry/);
  for (const { body } of calls.slice(-2)) {
    assert.doesNotMatch(String(body.text), /retainer|maintenance|a month works/i);
    for (const part of ["Automate a workflow", "$10,000 USD a month for the build works for us.", "What would you like to automate?", workflow.project]) {
      assert(String(body.text).includes(part));
    }
  }
  assert.equal(replies.length, 0);
  const question = {
    kind: "question", email: brief.email, topic: "automation", question: "Can you help a clinic with 600 monthly referrals?",
    source: "github", website: "",
  };
  for (const patch of [
    { question: " " }, { question: "a".repeat(1801) }, { topic: "unverified" },
    { website: undefined }, { question: "fmTRNtWIAPdzEqrowhgyxWHU" },
    { email: "bad" }, { transcript: "private" }, { budget: "retainer" },
  ]) assert.equal((await contact(post({ ...question, ...patch }))).status, 400);
  const prior = calls.length;
  const submit = (data: unknown) => contact(post(data, "application/json", "192.0.2.3"));
  for (const form of [brief, question]) {
    const trapped = await submit({ ...form, website: "https://bot.invalid" });
    assert.deepEqual(await trapped.json(), { success: true, confirmationSent: true });
  }
  assert.equal(calls.length, prior, "Trapped submissions send neither email");
  replies.push(json({ id: "question-owner" }), json({ id: "question-copy" }));
  assert.deepEqual(await (await submit(question)).json(), { success: true, confirmationSent: true });
  const [owner, receiptCopy] = calls.slice(-2);
  assert.equal(owner.body.subject, "Question about process automation");
  assert.equal([owner.body.reply_to].flat().join(), brief.email);
  assert.equal([receiptCopy.body.to].flat().join(), brief.email);
  assert(String(owner.body.text).includes("github"));
  assert(!String(receiptCopy.body.text).includes("github"));
  for (const { body } of [owner, receiptCopy]) {
    assert(String(body.text).includes(question.question));
    assert(String(body.text).includes(question.email));
    assert(!String(body.text).includes("works for us"));
  }
  replies.push(...Array.from({ length: 4 }, () => json({ id: "accepted" })));
  for (const form of [brief, workflow]) assert.equal((await submit(form)).status, 200);
  for (const form of [brief, question]) {
    const blocked = await submit({ ...form, email: "another@example.invalid" });
    assert.equal(blocked.status, 429);
    const seconds = Number(blocked.headers.get("Retry-After"));
    assert(seconds > 0 && seconds <= 3600);
  }
  assert.equal(calls.length, prior + 6, "Both forms share an IP quota before delivery");

  const { createContactLimit } = await import("../src/lib/contact-limit");
  const { getCache } = await import("@vercel/functions");
  const cache = getCache({ namespace: "test-contact" });
  const reserve = createContactLimit(cache);
  const burst = await Promise.all(Array.from({ length: 6 }, () => reserve(post(brief))));
  assert.equal(burst.filter(delay => delay === 0).length, 3);
  assert(await createContactLimit(cache)(post(question)) > 0, "A second worker observes the shared quota");
  const down = async () => { throw Error("Cache unavailable"); };
  const fallback = createContactLimit({ get: down, set: down });
  const clock = Date.now;
  try {
    let now = clock();
    Date.now = () => now;
    assert.equal(await fallback(post(brief)), 0);
    now += 1000;
    assert.equal(await fallback(post(question)), 0);
    assert.equal(await fallback(post(brief)), 0);
    assert.equal(await fallback(post(brief)), 3599);
    now += 3599000;
    assert.equal(await fallback(post(question)), 0);
    assert.equal(await fallback(post(brief)), 1);
  } finally {
    Date.now = clock;
  }

  // The default IP has used its quota. Chat recording must still work.
  const { maskChat } = await import("../src/lib/chat-feedback");
  const questionText = maskChat("What do you charge? test+tag@example.com\nMy name is Robin\nCall +61 400 123 456");
  const replyText = maskChat("Your budget is €12,500. See example.com/me.\nRecent pages in this tab include About.");
  assert.doesNotMatch(questionText + replyText, /@|tag|example|Robin|About/);
  assert.doesNotMatch(questionText, /\d/);
  assert.match(questionText, /What do you charge/);
  assert.match(replyText, /Your budget is €12,500\./);
  for (const text of [
    "What did Damir work on at Booking.com?",
    "At Booking.com. The estimated annual impact was €35M.",
    "Is $10K USD a month within budget? 30 days’ notice.",
    "In 2016 at creative.ai, 12.5% of 60,000 people.",
  ]) assert.equal(maskChat(text), text);
  for (const text of [
    "test@booking.com", "booking.com/me", "Booking.com?user=abc", "https://booking.com",
    "(415) 555-0123", "0450 123 456", "1234567890", "Verification code 123456",
  ]) {
    assert.doesNotMatch(maskChat(text), /\d|booking/i);
    assert.equal(maskChat(maskChat(text)), maskChat(text));
  }
  assert.equal(maskChat(questionText), questionText);
  assert.equal(maskChat("My password is\nabc"), "[private details removed]");
  const turn = { question: questionText, reply: replyText };
  const transcript = { kind: "chat-log", conversation: crypto.randomUUID(), part: 1, turns: [turn] };
  const before = calls.length;
  for (const patch of [
    { conversation: brief.email }, { part: 0 }, { turns: [] }, { turns: Array(31).fill(turn) },
    { email: brief.email }, { source: "github" }, { turns: [{ ...turn, draft: "not sent" }] },
    ...[brief.email, "my password is secret", "https://example.com", "+61 400 123 456", "a".repeat(5001)]
      .flatMap(value => [{ turns: [{...turn, question: value}] }, { turns: [{...turn, reply: value}] }]),
  ]) assert.equal((await contact(post({ ...transcript, ...patch }))).status, 400);
  const crossSite = post(transcript);
  crossSite.headers.set("sec-fetch-site", "cross-site");
  assert.equal((await contact(crossSite)).status, 403);
  assert.equal(calls.length, before);
  replies.push(json({}, 503), json({ id: "transcript" }));
  assert.equal((await contact(post(transcript))).status, 503);
  assert.deepEqual(await (await contact(post(transcript))).json(), { success: true });
  assert.equal(calls.length, before + 2, "No receipt for chat logs");
  const shared = calls.at(-1)!;
  assert.equal(shared.key, calls.at(-2)!.key);
  assert.equal(shared.body.from, "Website transcript <contact@damirkotoric.com>");
  assert.equal(shared.body.subject, "AI chat transcript · " + transcript.conversation.slice(0, 12));
  assert.equal(shared.body.text, "Part 1\n\nVisitor\n" + questionText + "\n\nAssistant\n" + replyText);
  assert.equal(shared.body.reply_to, undefined);
  assert.equal(shared.body.html, undefined);
  assert.equal([shared.body.to].flat().join(), EMAIL);
  const contactCalls = calls.length;

  const signup = { email: brief.email };
  assert.equal((await subscribe(post({ email: "" }))).status, 400);
  assert.equal((await waitlist(post({ email: "" }))).status, 400);
  assert.equal(calls.length, contactCalls);
  const groups = () =>
    json({
      data: [
        { id: "blog", name: "Newsletter" },
        { id: "campaign", name: "Kaboom!! waitlist" },
      ],
      has_more: false,
    });
  const failed = () => json({ message: "Unavailable", name: "error" }, 503);
  replies.push(
    groups(),
    json({ id: "member" }),
    groups(),
    failed(),
    json({ id: "manual-check" }),
    groups(),
    failed(),
    failed(),
  );
  assert.deepEqual(await (await subscribe(post(signup))).json(), { success: true });
  const pending = await subscribe(post(signup));
  assert.equal(pending.status, 202);
  assert.deepEqual(await pending.json(), { pending: true });
  assert.equal((await subscribe(post(signup))).status, 503);
  replies.push(groups(), json({ id: "waitlist-member" }));
  assert.equal((await waitlist(post(signup))).status, 200);
  assert.equal(replies.length, 0);
  assert.equal(calls.length, contactCalls + 10);
  console.log("Passed contact, newsletter and waitlist checks with an offline mock.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
