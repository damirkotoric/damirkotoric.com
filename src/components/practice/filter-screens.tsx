import { getImageDimensions } from "@/lib/image-dimensions";
import { ZoomImage } from "./zoom";

const screens = [
  ["pipeline", "A single mortgage has its own checklist of documents, tasks and deadlines. Brokers need to find the right work across dozens of these deals."],
  ["filter-before", "Before, brokers picked coloured tags on the deal board and built rules on the task list."],
  ["filter-after", "I gave both views the same pattern. The field sits on the left, with its current value on the right."],
  ["tasks-filters-open", "In Tasks, blue dots mark Due and Lender. The count beside Clear shows that two filters are active."],
  ["deals-filters-open", "On the deal board, I put saved filters at the top so brokers could run a regular search again."],
];

export function FilterScreens() {
  return (
    <section className="dk-filter-screens">
      <h3>From one mortgage to a whole pipeline.</h3>
      <p>These are screenshots from the design files. Open one to zoom in. The names and numbers are placeholders, including the task counts.</p>
      {screens.map(([file, caption]) => {
        const src = "/images/portfolio/brokerengine/" + file + ".avif";
        const { width, height } = getImageDimensions(src) ?? { width: 2880, height: 1600 };
        return (
          <div key={file} className="dk-photo-grid">
            <ZoomImage src={src} width={width} height={height} alt={caption} caption={caption} single />
          </div>
        );
      })}
    </section>
  );
}
