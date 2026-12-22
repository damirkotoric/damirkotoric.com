import { Frame } from "@/components/practice/frame";
import { Heading } from "@/components/practice/heading";
import { EMAIL, FULL_NAME } from "@/data/socials";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = {
  ...pageMetadata({
    title: "Privacy — " + FULL_NAME,
    description: "How I use AI chats, enquiries and website analytics, and how to turn off chat saving.",
    path: "/privacy",
  }),
  robots: { index: false, follow: true },
};

export default function Privacy() {
  return (
    <Frame invite={false}>
      <article className="dk-article dk-privacy">
        <header className="dk-wrap dk-pagehead">
          <Heading as="h1">Privacy</Heading>
        </header>
        <div className="dk-prose dk-wrap">
          <p>
            I save AI chats by default. I read them to see what people ask, where the assistant gets stuck
            and what I could explain better on this site.
          </p>
          <Heading as="h2">How to chat privately</Heading>
          <p>
            Choose <strong>Stop saving</strong> below the message box before your first question.
            You’ll get the same answers. Saving stays off in this tab. If you stop partway through, the site discards
            any messages still waiting to be sent. I’ll still have the ones I’ve already received.
          </p>
          <Heading as="h2">What I save</Heading>
          <p>
            The assistant finds answers in your browser. When saving is on, the site sends me your questions
            and the assistant’s replies by email through Resend. A random code groups messages from the same
            conversation. Refreshing the page clears the chat on your screen and starts a new conversation.
          </p>
          <p>
            Drafts stay in your browser. The site tries to mask numbers, email addresses and links before sending a copy.
            Names and other details can still identify you, so please leave out anything private or confidential.
          </p>
          <Heading as="h2">Email and analytics</Heading>
          <p>
            If you choose Ask Damir, you can edit the question before sending it with your email address.
            I use Resend to deliver enquiries and send a copy to you. If you subscribe to updates, you can
            unsubscribe using the link in the email.
          </p>
          <p>
            Vercel hosts this site. I use Vercel Web Analytics to see which pages people visit and which features
            they use. I keep chat text and contact form answers out of those reports.
          </p>
          <Heading as="h2">Questions or deletion requests</Heading>
          <p>
            I keep chat copies in my inbox until I delete them. To ask me to delete a conversation, email{" "}
            <a href={"mailto:" + EMAIL}>{EMAIL}</a> with the approximate date and topic so I can find it.
          </p>
        </div>
      </article>
    </Frame>
  );
}
