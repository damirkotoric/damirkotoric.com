import styles from "./tour.module.css";

export function WaitlistForm() {
  return (
    <div className={styles.waitlist} title="This archived form is closed">
      <div className={styles.signup}>
        <input aria-label="Email address" type="email" placeholder="Email address" disabled className={styles.email} />
        <button type="button" className={styles.submit} disabled>Join waitlist</button>
      </div>
      <p className={styles.platforms}>Coming to iPhone, iPad and Mac</p>
    </div>
  );
}
