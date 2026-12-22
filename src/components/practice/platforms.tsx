import "./platforms.css";

// One small player, laid out for each screen. The names carry the meaning.
function Disc({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 10})`} stroke="none">
      <circle r="10" fill="var(--gold)" />
      <path className="dk-disc-shine" d="M0 0 -8.66 -5A10 10 0 0 1 -5 -8.66ZM0 0 8.66 5A10 10 0 0 1 5 8.66Z" fill="white" opacity=".45" />
      <circle r="3.3" fill="#171719" />
      <circle r="1.1" fill="white" />
    </g>
  );
}

function Controls({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth="2">
      <path d="M-10 0H10" opacity=".24" />
      <path d="M-10 0H-3" />
      <path d="M-1.7 6v4M1.7 6v4" />
    </g>
  );
}

const screens = {
  Web: (
    <>
      <rect x="9" y="13" width="78" height="54" rx="6" />
      <path d="M10 25h76" strokeWidth="1.8" />
      <path d="M17 19h.1M23 19h.1M29 19h.1" />
      <Disc x={32} y={46} r={14} />
      <Controls x={65} y={42} />
    </>
  ),
  iOS: (
    <>
      <rect x="29.5" y="4" width="37" height="72" rx="9" />
      <path d="M43.5 10H52.5" strokeWidth="4" />
      <Disc x={48} y={33} r={12} />
      <Controls x={48} y={52} />
      <path d="M42 71h12" strokeWidth="1.8" />
    </>
  ),
  Android: (
    <>
      <rect x="29.5" y="4" width="37" height="72" rx="5" />
      <path d="M48 10h.1" strokeWidth="3.5" />
      <path d="M69 22v5m0 6v11" strokeWidth="2" />
      <Disc x={48} y={33} r={12} />
      <Controls x={48} y={52} />
      <path d="M41 71h14" strokeWidth="1.8" />
    </>
  ),
  macOS: (
    <>
      <rect x="10" y="14" width="76" height="49" rx="4" />
      <path d="M3 63h90l-5 4H8ZM42 15h12v2H42Z" fill="currentColor" />
      <Disc x={31} y={39} r={14} />
      <Controls x={64} y={35} />
    </>
  ),
  iPadOS: (
    <>
      <rect x="21" y="4" width="54" height="72" rx="6" />
      <rect x="25" y="8" width="46" height="64" rx="2.5" strokeWidth="1.5" />
      <Disc x={48} y={31} r={15} />
      <Controls x={48} y={54} />
    </>
  ),
  tvOS: (
    <>
      <rect x="6" y="11" width="84" height="50" rx="2" />
      <path d="M21 61l-7 7m61-7 7 7" />
      <Disc x={30} y={36} r={14} />
      <Controls x={63} y={32} />
      <rect x="79" y="40" width="11" height="34" rx="4" fill="var(--paper)" />
      <circle cx="84.5" cy="47" r="2.2" strokeWidth="1.5" />
      <path d="M84.5 55v4" strokeWidth="2" />
    </>
  ),
  watchOS: (
    <>
      <path d="M32 20l3-15h24l3 15m0 40-3 15H35l-3-15" />
      <rect x="26" y="17" width="42" height="46" rx="12" fill="var(--paper)" />
      <path d="M71 27v7" strokeWidth="4" />
      <Disc x={47} y={34} r={10} />
      <path d="M45 50v4m4-4v4" />
    </>
  ),
  CarPlay: (
    <>
      <path d="M8 18Q48 10 88 18l4 4v36a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V22Z" />
      <rect x="11" y="22" width="74" height="33" rx="3" strokeWidth="1.8" />
      <path d="M18 30v.1m0 8v.1m0 8v.1" strokeWidth="4.5" />
      <Disc x={38} y={38.5} r={12} />
      <Controls x={67} y={34.5} />
    </>
  ),
};

export function Platforms({ children }: { children?: React.ReactNode }) {
  return (
    <section id="platforms" className="dk-wrap dk-platforms" aria-labelledby="platforms-title">
      <div>
        <h2 id="platforms-title">Platforms <span>I design for</span></h2>
        {children && <p>{children}</p>}
      </div>
      <ul role="list">
        {Object.entries(screens).map(([name, screen]) => (
          <li key={name}>
            <svg aria-hidden="true" viewBox="0 0 96 80" fill="none" stroke="currentColor"
              strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              {screen}
            </svg>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}
