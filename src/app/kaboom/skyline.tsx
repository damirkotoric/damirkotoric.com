import styles from "./tour.module.css";

const planes = ["sky", "clouds", "river", "street", "roofs", "garden"];

// The same skyline composed for each aspect ratio. Only the selected PNGs load.
export function Skyline({ night = false }: { night?: boolean }) {
  const time = night ? "night" : "dusk";
  return (
    <div className={styles.backdrop} aria-hidden="true">
      {planes.map((name) => (
        <picture key={name} className={styles[name]}>
          <source media="(max-aspect-ratio: 3/4)" srcSet={`/kaboom/city/tall-${time}-${name}.png`} />
          <source media="(max-aspect-ratio: 7/5)" srcSet={`/kaboom/city/mid-${time}-${name}.png`} />
          {/* A six-plane pixel canvas, responsive by aspect ratio with no resampling. */}
          <img src={`/kaboom/city/wide-${time}-${name}.png`} alt="" draggable="false" />
        </picture>
      ))}
    </div>
  );
}
