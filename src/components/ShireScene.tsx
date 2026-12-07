import { useId } from 'react';
import { EYE_NOTICE, eyeHasNoticed, isUnlocked, MILESTONES, nextMilestone } from '../model/scene';
import { plural } from '../model/format';

interface ShireSceneProps {
  sessions: number;
  large?: boolean;
}

export function ShireScene({ sessions, large = false }: ShireSceneProps) {
  const rawId = useId().replace(/:/g, '');
  const has = (id: string) => isUnlocked(id, sessions);
  const treeScale = has('tree') ? 1 + Math.min(0.16, (sessions - 24) / 90) : 0.46;
  const smokePuffs = has('smoke') ? Math.min(5, 2 + Math.floor((sessions - 4) / 8)) : 0;
  const caption =
    sessions === 0 ? 'The hill is waiting' : `${plural(sessions, 'sitting')} on the hill`;
  const noticed = eyeHasNoticed(sessions);

  return (
    <figure className={large ? 'scene-frame scene-frame-large' : 'scene-frame'}>
      <svg viewBox="0 0 960 540" role="img" preserveAspectRatio="xMidYMid meet">
        <title>{noticed ? `${caption}. A beagle sits on the crest. ${EYE_NOTICE}` : `${caption}. A beagle sits on the crest.`}</title>
        <defs>
          <linearGradient id={`${rawId}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e7a56a" />
            <stop offset="42%" stopColor="#f6d7ae" />
            <stop offset="100%" stopColor="#f8efe2" />
          </linearGradient>
        </defs>
        <rect width="960" height="540" fill={`url(#${rawId}-sky)`} />
        <g className="sun">
          <circle cx="812" cy="78" r="34" fill="#f6c453" stroke="#2a2118" strokeWidth="3" />
          <g stroke="#c4843a" strokeWidth="3" strokeLinecap="round">
            <path d="M812 28 v12 M812 116 v12 M762 78 h12 M850 78 h12 M776 42 l8 8 M848 42 l-8 8 M776 114 l8 -8 M848 114 l-8 -8" />
          </g>
        </g>
        <Cloud x={150} y={84} />
        <Cloud x={430} y={58} scale={0.8} />
        <path d="M118 112 l10 5 l10 -5" fill="none" stroke="#2a2118" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M560 96 l8 4 l8 -4" fill="none" stroke="#2a2118" strokeWidth="2" strokeLinecap="round" />

        <path d="M0 330 C 140 250 260 300 420 286 C 600 270 760 230 960 300 V 540 H 0 Z" fill="#c5d6a4" />
        <path d="M0 380 C 180 300 320 360 520 340 C 700 322 820 300 960 360 V 540 H 0 Z" fill="#8fb573" />

        {noticed && <HorizonEye />}

        {has('smial') && <DistantSmial />}
        {(has('sapling') || has('tree')) && <PartyTree x={820} y={332} scale={treeScale} lanterns={has('lanterns')} />}

        <path
          d="M150 548 C 150 390 230 214 390 196 C 560 176 680 280 760 420 C 800 490 820 540 840 548 Z"
          fill="#3f7d4e"
          stroke="#2a2118"
          strokeWidth="3"
        />
        <path d="M230 520 C 240 400 290 280 400 236 C 330 310 300 400 286 530 Z" fill="#5e9462" opacity="0.55" />

        <HillBeagle watching={noticed} />

        {has('chimney') && (
          <g>
            <rect x="548" y="214" width="36" height="58" rx="3" fill="#8d4b3a" stroke="#2a2118" strokeWidth="3" />
            <rect x="540" y="206" width="52" height="14" rx="3" fill="#a85a44" stroke="#2a2118" strokeWidth="3" />
            <path d="M556 230 h20 M556 246 h20 M556 262 h20" stroke="#6e382c" strokeWidth="2" />
          </g>
        )}
        {smokePuffs > 0 && <Smoke x={566} y={198} puffs={smokePuffs} />}

        {has('window') && (
          <g>
            <circle cx="500" cy="318" r="40" fill="#efe2cb" stroke="#2a2118" strokeWidth="3" />
            <circle cx="500" cy="318" r="28" fill="#f6d98a" stroke="#2a2118" strokeWidth="2.5" />
            <path d="M500 290 v56 M472 318 h56" stroke="#2a2118" strokeWidth="2.5" />
          </g>
        )}

        {has('door') && (
          <g>
            <circle cx="360" cy="392" r="78" fill="#e6d3b4" stroke="#2a2118" strokeWidth="3" />
            <circle cx="360" cy="392" r="64" fill="#2d6a44" stroke="#2a2118" strokeWidth="3" />
            <path
              d="M336 340 v100 M360 328 v124 M384 340 v100"
              stroke="#1e4d32"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="392" cy="396" r="8" fill="#e2b45a" stroke="#2a2118" strokeWidth="2" />
            <ellipse cx="360" cy="462" rx="86" ry="16" fill="#c4a574" stroke="#2a2118" strokeWidth="2.5" />
          </g>
        )}

        {has('door') && (
          <g>
            <path
              d="M360 470 C 360 500 470 510 560 528"
              fill="none"
              stroke="#b08960"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M360 470 C 360 500 470 510 560 528"
              fill="none"
              stroke="#8b6540"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        )}

        {has('fence') && <Fence />}
        {has('garden') && <Garden extra={sessions >= 18} />}
        {has('mushrooms') && (
          <g>
            <Mushroom x={248} y={486} scale={1} />
            <Mushroom x={286} y={498} scale={0.72} cream />
            <Mushroom x={214} y={502} scale={0.55} />
          </g>
        )}
        {has('flowers') && <Flowers dense={sessions >= 28} />}
        {has('lantern') && <Lantern x={150} y={418} />}
        {has('bunting') && <Bunting />}
        {has('bees') && (
          <g>
            <Bee x={640} y={430} />
            <Bee x={700} y={400} delay="-1.6s" />
          </g>
        )}

        <g fill="none" stroke="#214e32" strokeWidth="2.4" strokeLinecap="round">
          <path d="M70 500 c 6 -16 10 -16 14 0 M78 500 c 4 -18 10 -18 12 0" />
          <path d="M900 470 c 6 -16 10 -16 14 0 M908 470 c 4 -18 10 -18 12 0" />
          <path d="M40 470 c 5 -14 9 -14 12 0" />
        </g>
      </svg>
      <figcaption className="scene-caption">
        <span>{caption}</span>
        {noticed && <span className="eye-line">{EYE_NOTICE}</span>}
      </figcaption>
    </figure>
  );
}

export function NextOnHill({ sessions }: { sessions: number }) {
  const upcoming = nextMilestone(sessions);
  const latest = [...MILESTONES].reverse().find((item) => sessions >= item.at);
  return (
    <aside className="next-gift">
      {latest ? (
        <p>
          <span className="kicker">Latest</span>
          <strong>{latest.name}</strong>
        </p>
      ) : (
        <p>
          <span className="kicker">The hill</span>
          <strong>Still just a hill</strong>
        </p>
      )}
      {upcoming ? (
        <p>
          <span className="kicker">Next</span>
          <strong>{upcoming.name}</strong>
          <small>{plural(upcoming.at - sessions, 'sitting')} to go</small>
        </p>
      ) : (
        <p>
          <span className="kicker">Next</span>
          <strong>The hill is in full voice</strong>
        </p>
      )}
    </aside>
  );
}

export function HillPanel({ sessions }: { sessions: number }) {
  const upcoming = nextMilestone(sessions);
  return (
    <section className="hill-layout" aria-labelledby="hill-heading">
      <div className="hill-copy">
        <p className="kicker">The reward</p>
        <h2 id="hill-heading">The hill keeps what you finish</h2>
        {upcoming ? (
          <p className="lede">
            {plural(upcoming.at - sessions, 'more sitting')} until {upcoming.name.toLowerCase()}.
          </p>
        ) : (
          <p className="lede">Every gift on the hill is awake. Further sittings keep the smoke happy.</p>
        )}
      </div>
      <ShireScene sessions={sessions} large />
      <ol className="milestones">
        {MILESTONES.map((item) => {
          const open = sessions >= item.at;
          const next = upcoming?.id === item.id;
          const left = item.at - sessions;
          return (
            <li key={item.id} className={open ? 'is-open' : next ? 'is-next' : undefined}>
              <span className="milestone-count">{item.at}</span>
              <div>
                <strong>{item.name}</strong>
                <p>{open ? item.blurb : `${plural(left, 'sitting')} to go`}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function HillBeagle({ watching }: { watching: boolean }) {
  return (
    <g className="hill-beagle" transform="translate(392 286)">
      <ellipse cx="6" cy="6" rx="30" ry="5" fill="#214e32" opacity="0.28" />
      <g transform="translate(-20 -14)">
        <g className="beagle-tail">
          <path d="M0 2 C -16 4 -28 -8 -20 -20" fill="none" stroke="#c9844a" strokeWidth="8" strokeLinecap="round" />
          <path d="M-20 -20 C -12 -30 -2 -28 2 -18" fill="none" stroke="#f7f1e6" strokeWidth="8" strokeLinecap="round" />
          <path
            d="M0 2 C -16 4 -28 -8 -20 -20 C -12 -30 -2 -28 2 -18"
            fill="none"
            stroke="#2a2118"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </g>
      <ellipse cx="-10" cy="-16" rx="24" ry="16" fill="#c9844a" stroke="#2a2118" strokeWidth="2.2" />
      <path d="M-26 -20 C -18 -34 10 -36 18 -22 C 6 -16 -12 -14 -26 -20 Z" fill="#2a2118" />
      <ellipse cx="14" cy="-12" rx="14" ry="12" fill="#f7f1e6" stroke="#2a2118" strokeWidth="2.2" />
      <path d="M4 -4 v14" stroke="#c9844a" strokeWidth="7" strokeLinecap="round" />
      <path d="M15 -2 v14" stroke="#c9844a" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="4" cy="10" rx="5.5" ry="3.2" fill="#f7f1e6" stroke="#2a2118" strokeWidth="1.8" />
      <ellipse cx="15" cy="10" rx="5.5" ry="3.2" fill="#f7f1e6" stroke="#2a2118" strokeWidth="1.8" />
      <ellipse cx="-24" cy="4" rx="6" ry="3.4" fill="#f7f1e6" stroke="#2a2118" strokeWidth="1.8" />
      <g className="beagle-head" transform={watching ? 'rotate(-10 28 -16)' : undefined}>
      <g className="beagle-ear beagle-ear-back">
        <ellipse cx="20" cy="-30" rx="7" ry="12" fill="#8d5a32" stroke="#2a2118" strokeWidth="2" />
      </g>
      <circle cx="30" cy="-38" r="15.5" fill="#c9844a" stroke="#2a2118" strokeWidth="2.2" />
      <g className="beagle-ear">
        <ellipse cx="16" cy="-32" rx="8" ry="15" fill="#a86b38" stroke="#2a2118" strokeWidth="2" />
        <ellipse cx="17" cy="-30" rx="3.6" ry="8" fill="#e0b07a" />
      </g>
      <path d="M30 -50 C 25 -40 27 -32 32 -30 C 36 -40 35 -50 30 -50 Z" fill="#f7f1e6" />
      <ellipse cx="40" cy="-34" rx="10" ry="8" fill="#f7f1e6" stroke="#2a2118" strokeWidth="2" />
      <ellipse cx="48" cy="-34" rx="3.3" ry="2.5" fill="#2a2118" />
      <path d="M42 -31 q 4 3 8 0" fill="none" stroke="#2a2118" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse className="beagle-eye" cx="32" cy="-42" rx="2.3" ry="2.6" fill="#2a2118" />
      <ellipse className="beagle-eye" cx="40" cy="-41" rx="2.3" ry="2.6" fill="#2a2118" />
      <circle cx="32.8" cy="-42.8" r="0.7" fill="#fffaf3" />
      <circle cx="40.8" cy="-41.8" r="0.7" fill="#fffaf3" />
      </g>
    </g>
  );
}

function HorizonEye() {
  return (
    <g className="eye-reveal" transform="translate(628 8)">
      <path
        d="M8 250 C 28 186 58 142 86 132 C 114 142 146 186 166 250 Z"
        fill="#3d3140"
        stroke="#2a2118"
        strokeWidth="2.6"
      />
      <path
        d="M46 228 C 60 180 78 156 86 148 C 96 156 114 180 128 228 Z"
        fill="#2a232c"
        stroke="#2a2118"
        strokeWidth="2.2"
      />
      <rect x="74" y="112" width="24" height="40" rx="3" fill="#241c28" stroke="#2a2118" strokeWidth="2.2" />
      <path d="M68 114 h36 l-6 9 H74 Z" fill="#4a3a44" stroke="#2a2118" strokeWidth="2" />
      <g className="eye-glow">
        <path d="M86 96 C 78 78 86 70 86 70 C 86 70 94 78 86 96 Z" fill="#e07a3a" stroke="#2a2118" strokeWidth="1.7" />
        <path d="M70 112 C 54 104 56 90 56 90 C 56 90 70 96 70 112 Z" fill="#f6c453" stroke="#2a2118" strokeWidth="1.7" />
        <path d="M102 112 C 118 104 116 90 116 90 C 116 90 102 96 102 112 Z" fill="#f6c453" stroke="#2a2118" strokeWidth="1.7" />
      </g>
      <circle cx="86" cy="108" r="12" fill="#fff6df" stroke="#2a2118" strokeWidth="2.3" />
      <circle cx="86" cy="108" r="5.2" fill="#c4473a" />
      <circle cx="86" cy="108" r="2.5" fill="#2a2118" />
      <circle cx="88.2" cy="106" r="1" fill="#fffaf3" />
    </g>
  );
}

function Cloud({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="#fff8ee" stroke="#2a2118" strokeWidth="2.4">
      <ellipse cx="0" cy="8" rx="46" ry="18" />
      <ellipse cx="28" cy="0" rx="28" ry="16" />
      <ellipse cx="-24" cy="2" rx="22" ry="14" />
    </g>
  );
}

function DistantSmial() {
  return (
    <g>
      <path d="M40 360 C 40 300 80 270 120 270 C 168 270 200 310 200 360 Z" fill="#6ea264" stroke="#2a2118" strokeWidth="2.5" />
      <circle cx="118" cy="322" r="16" fill="#e6d3b4" stroke="#2a2118" strokeWidth="2" />
      <circle cx="118" cy="322" r="11" fill="#2d6a44" stroke="#2a2118" strokeWidth="2" />
      <rect x="150" y="286" width="12" height="22" fill="#8d4b3a" stroke="#2a2118" strokeWidth="2" />
    </g>
  );
}

function PartyTree({ x, y, scale, lanterns }: { x: number; y: number; scale: number; lanterns: boolean }) {
  const leaves: Array<[number, number, number, string]> = [
    [0, -78, 52, '#2f6b4a'],
    [-46, -52, 40, '#3f7d4e'],
    [48, -48, 38, '#356e48'],
    [-18, -112, 34, '#4e8c5c'],
    [26, -108, 32, '#2f6b4a'],
    [0, -40, 36, '#3f7d4e'],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-10 8 C -14 70 -8 120 0 142 L 16 140 C 10 90 20 50 12 8 Z" fill="#6b442c" stroke="#2a2118" strokeWidth="3" />
      {leaves.map(([cx, cy, radius, fill]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={radius} fill={fill} stroke="#2a2118" strokeWidth="2.5" />
      ))}
      {lanterns && (
        <g>
          <Lantern x={-30} y={-20} tiny />
          <Lantern x={34} y={-6} tiny />
        </g>
      )}
    </g>
  );
}

function Smoke({ x, y, puffs }: { x: number; y: number; puffs: number }) {
  return (
    <g>
      {Array.from({ length: puffs }, (_, index) => (
        <g key={index} transform={`translate(${x + (index % 2 === 0 ? -6 : 10)} ${y - index * 16})`}>
          <ellipse className="smoke-puff" cx="0" cy="0" rx={12 + index * 3} ry={8 + index * 2} fill="#f7f1e6" opacity="0.85" style={{ animationDelay: `${index * 0.55}s` }} />
        </g>
      ))}
    </g>
  );
}

function Mushroom({ x, y, scale, cream = false }: { x: number; y: number; scale: number; cream?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-4 8 v18 h8 v-18" fill="#f3e6cf" stroke="#2a2118" strokeWidth="2" />
      <ellipse cx="0" cy="6" rx="22" ry="12" fill={cream ? '#f4e3c4' : '#c4473a'} stroke="#2a2118" strokeWidth="2.4" />
      {!cream && (
        <g fill="#f7f1e6">
          <circle cx="-8" cy="2" r="2.2" />
          <circle cx="6" cy="5" r="1.7" />
          <circle cx="2" cy="-1" r="1.4" />
        </g>
      )}
    </g>
  );
}

function Garden({ extra }: { extra: boolean }) {
  const spots = extra
    ? [
        [600, 470],
        [648, 486],
        [700, 468],
        [744, 488],
        [688, 508],
      ]
    : [
        [610, 478],
        [664, 492],
        [718, 474],
      ];
  return (
    <g>
      <path d="M590 500 h180" stroke="#8b5a3c" strokeWidth="8" strokeLinecap="round" />
      {spots.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <ellipse cx="0" cy="0" rx="16" ry="11" fill="#3f7d4e" stroke="#2a2118" strokeWidth="2" />
          <ellipse cx="-6" cy="-2" rx="6" ry="4" fill="#8fb573" />
          <ellipse cx="6" cy="2" rx="5" ry="3.5" fill="#2f6b4a" />
        </g>
      ))}
    </g>
  );
}

function Flowers({ dense }: { dense: boolean }) {
  const colors = ['#e07a8a', '#f2d56b', '#f7f1e6', '#d4785a'];
  const points = dense
    ? [
        [300, 508],
        [330, 516],
        [470, 512],
        [510, 522],
        [150, 508],
        [760, 516],
      ]
    : [
        [300, 510],
        [470, 516],
        [510, 524],
      ];
  return (
    <g>
      {points.map(([x, y], index) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path d="M0 4 v10" stroke="#2f6b4a" strokeWidth="2" />
          <circle cx="0" cy="0" r="5" fill={colors[index % colors.length]} stroke="#2a2118" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="1.6" fill="#f6c453" />
        </g>
      ))}
    </g>
  );
}

function Fence() {
  const posts = [608, 644, 680, 716, 752];
  return (
    <g stroke="#6b442c" strokeLinecap="round">
      <path d="M596 448 h176" strokeWidth="5" />
      <path d="M600 464 h168" stroke="#c4a574" strokeWidth="4" />
      {posts.map((x) => (
        <path key={x} d={`M${x} 432 v40`} strokeWidth="5" />
      ))}
    </g>
  );
}

function Lantern({ x, y, tiny = false }: { x: number; y: number; tiny?: boolean }) {
  const scale = tiny ? 0.85 : 1.15;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {!tiny && <path d="M0 18 v48" stroke="#6b442c" strokeWidth="4" strokeLinecap="round" />}
      <ellipse className="lantern-glow" cx="0" cy="8" rx="16" ry="14" fill="#f6d56a" opacity="0.85" />
      <rect x="-8" y="-2" width="16" height="20" rx="3" fill="#f6c453" stroke="#2a2118" strokeWidth="2" />
      <path d="M-8 6 h16" stroke="#2a2118" strokeWidth="1.5" />
    </g>
  );
}

function Bunting() {
  const flags = [590, 640, 690, 740];
  const colors = ['#c4473a', '#f2d56b', '#2f6b4a', '#e07a8a'];
  return (
    <g>
      <path d="M560 210 Q 680 250 800 188" fill="none" stroke="#2a2118" strokeWidth="2" />
      {flags.map((x, index) => (
        <path key={x} d={`M${x} ${222 + index * 2} l 10 16 l 10 -16`} fill={colors[index]} stroke="#2a2118" strokeWidth="1.6" />
      ))}
    </g>
  );
}

function Bee({ x, y, delay = '0s' }: { x: number; y: number; delay?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="bee" style={{ animationDelay: delay }}>
        <ellipse cx="-2" cy="-5" rx="4" ry="2.2" fill="#f7f3e8" transform="rotate(-25)" />
        <ellipse cx="4" cy="-5" rx="4" ry="2.2" fill="#f7f3e8" transform="rotate(20)" />
        <ellipse cx="0" cy="0" rx="7" ry="4.5" fill="#f2d56b" stroke="#2a2118" strokeWidth="1.5" />
        <path d="M-1 -4 v8" stroke="#2a2118" strokeWidth="1.4" />
      </g>
    </g>
  );
}
