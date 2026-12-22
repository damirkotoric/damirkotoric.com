import { EMAIL } from "@/data/socials";

export function ContactTrap() {
  return (
    <label className="sr-only pointer-events-none" aria-hidden="true">
      Website
      <input name="website" type="text" autoComplete="off" tabIndex={-1} />
    </label>
  );
}

export function ContactLimitNotice() {
  return (
    <p role="alert" className="dk-form-error">
      Too many messages from this network. Please try again in an hour or <a href={"mailto:" + EMAIL}>email me directly</a>.
    </p>
  );
}
