import { Gallery } from "./artifacts";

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
      <p>The names and figures in these designs are examples.</p>
      {screens.map(([file, caption]) => {
        const src = "/images/portfolio/brokerengine/" + file + ".avif";
        return <Gallery key={file} images={[{ src, alt: caption, caption }]} />;
      })}
    </section>
  );
}
