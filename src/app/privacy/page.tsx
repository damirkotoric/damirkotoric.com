import { Frame } from "@/components/practice/frame";
import { Heading } from "@/components/practice/heading";
import { EMAIL, FULL_NAME } from "@/data/socials";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = {
  ...pageMetadata({
    title: "Privacy — " + FULL_NAME,
    description: "What I save when you use Damir’s AI, contact me or visit this site, and how to ask me to delete your information.",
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
            I’m {FULL_NAME}. I save AI chats to see what people ask, where the assistant gets stuck
            and what I could explain better on this site.
          </p>
          <Heading as="h2">When you use Damir’s AI</Heading>
          <p>
            The assistant finds answers in your browser using content from this site. It uses the pages
            you’ve visited in this tab, earlier questions and any figures you’ve tried in the calculator
            to suggest relevant answers.
          </p>
          <p>
            When you send a message or choose a suggested question in the chat, the site automatically
            emails me your question and the reply. A random code groups messages from the same conversation.
            Refreshing clears the chat on your screen. Copies I’ve received stay in my inbox until I delete them.
          </p>
          <p>
            The site tries to mask phone numbers, long IDs, email addresses and links before sending a copy.
            Figures like prices and time estimates can appear in the email.
            Other details can still identify you. Please leave out anything private or confidential.
          </p>
          <Heading as="h2">When you contact me</Heading>
          <p>
            <strong>Ask Damir</strong> prepares a separate message using your chat and any unfinished question.
            You can edit it before sending. The project form asks for your name, work email, project details,
            the service you’re interested in and confirmation of the rate.
          </p>
          <p>
            To limit spam, I use a hidden field and count submissions from the same IP address
            over the past hour. The counter uses a hash of the address and stores submission times.
          </p>
          <p>
            I use <a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Resend</a> to deliver chat logs and enquiries.
            I use your email address to send you a copy of your enquiry and reply to you. My copy includes
            how you found the site, when known.
          </p>
          <Heading as="h2">Newsletter and Kaboom!!</Heading>
          <p>
            If you subscribe to new posts or join the Kaboom!! waitlist, Resend stores your email address
            on the list you chose. You can unsubscribe from the newsletter using the link in any issue
            or email me to leave either list.
          </p>
          <Heading as="h2">Site visits and analytics</Heading>
          <p>
            <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">Vercel</a> hosts this site and processes
            technical information such as your IP address and browser details to serve and protect it.
            I use Vercel Web Analytics to see which pages people visit, which videos they play and
            whether forms work.
          </p>
          <p>
            Reports can include campaign labels, referral sources, the service selected and the pricing option
            confirmed. I keep names, email addresses, chat text and project descriptions out of analytics.
          </p>
          <p>
            Your browser remembers your theme in local storage and keeps a referral label, such as
            “LinkedIn”, in session storage for this tab. Clearing site data in your browser removes these settings.
          </p>
          <Heading as="h2">Embedded video</Heading>
          <p>
            Both videos in the Envato case study load YouTube’s privacy-enhanced player only when you press play.
            YouTube then receives information about your browser and connection.{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google’s privacy policy</a> explains how it uses that information.
          </p>
          <Heading as="h2">Questions and requests</Heading>
          <p>
            Email <a href={"mailto:" + EMAIL}>{EMAIL}</a> to ask what information I hold about you or to
            request a correction or deletion. For a chat, include the approximate date and topic so I can find it.
          </p>
        </div>
      </article>
    </Frame>
  );
}
