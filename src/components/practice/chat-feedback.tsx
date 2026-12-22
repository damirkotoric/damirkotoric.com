"use client";

import { useRef, useState, type FormEvent } from "react";
import { chatFeedback, reviewCopy } from "@/lib/chat-feedback";
import { isPreview } from "@/lib/preview";
import { useConversation } from "./assistant-session";

export function ChatFeedback() {
  const { turns, pending } = useConversation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState({ copy: "", count: 0 });
  const [status, setStatus] = useState<"ready" | "sending" | "failed" | "invalid" | "sent">("ready");
  const [shared, setShared] = useState<typeof turns>();
  const sending = status === "sending";

  function review() {
    setDraft(reviewCopy(turns));
    setStatus("ready");
    dialog.current?.showModal();
  }

  async function share(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const request = chatFeedback.safeParse({
      kind: "chat-feedback", consent: true, copy: draft.copy,
      website: new FormData(event.currentTarget).get("website"),
    });
    if (!request.success) return setStatus("invalid");
    const body = JSON.stringify(request.data);
    if (new TextEncoder().encode(body).length > 16384) return setStatus("invalid");
    setStatus("sending");
    try {
      if (!isPreview) {
        const result = await fetch("/api/contact", {
          method: "POST", credentials: "omit", referrerPolicy: "no-referrer",
          headers: { "Content-Type": "application/json" }, body, signal: AbortSignal.timeout(18000),
        });
        if (!result.ok || (await result.json()).success !== true) throw Error();
      }
      setShared(turns);
      setStatus("sent");
      dialog.current?.close();
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="dk-chat-privacy">
      <span role="status">
        {shared === turns
          ? isPreview ? "Preview only. Nothing was sent." : "Copy shared. New messages stay private."
          : "Chat stays in this tab unless you share it."}
      </span>
      {turns.length > 0 && shared !== turns && !pending && (
        <button type="button" aria-haspopup="dialog" onClick={review}>Share chat</button>
      )}
      <dialog ref={dialog} className="dk-ask-dialog dk-feedback" aria-label="Review chat copy"
        onCancel={event => { if (sending) event.preventDefault(); }}>
        <form onSubmit={share}>
          <h3>Share this chat?</h3>
          <p>Damir will get the copy below by email to help improve his AI. Remove names and anything private before sharing.</p>
          <label>
            {draft.count < turns.length ? `Latest ${draft.count} exchanges` : "Your editable copy"}
            <textarea value={draft.copy} spellCheck={false} autoComplete="off" rows={9} required maxLength={10000}
              readOnly={sending} onChange={event => {
                setDraft({ ...draft, copy: event.target.value });
                setStatus("ready");
              }} />
          </label>
          <label hidden>Leave empty<input type="text" name="website" autoComplete="off" tabIndex={-1} /></label>
          {status === "invalid" && <p role="alert">Check the length and remove any contact details, links or numbers.</p>}
          {status === "failed" && <p role="alert">Couldn’t confirm delivery. Please try again.</p>}
          <div>
            <button type="button" disabled={sending} onClick={() => dialog.current?.close()}>Cancel</button>
            <button type="submit" className="dk-button" disabled={sending || !draft.copy.trim()}>
              {sending ? "Sharing…" : "Email this copy"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
