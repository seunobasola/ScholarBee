/**
 * Simple drawn illustrations in the ScholarBee palette (navy, mint, peach).
 * Decorative only: always hidden from screen readers.
 *
 * One scene per sector (with extra scenes for general-discipline listings), used on
 * cards and in the detail popup, plus two for the bottom call-to-action tiles.
 */

const INK = '#0e1a3a';
const NAVY = '#0a36a3';
const MINT = '#82efdf';
const PEACH = '#ffdcb6';
const ORANGE = '#f29a4a';
const PAPER = '#ffffff';
const SKY = '#dfe8ff';

const line = { fill: 'none', stroke: INK, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
const shape = (fill) => ({ fill, stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' });

const Sparkle = ({ x, y, s = 1, fill = ORANGE }) => (
  <path
    d={`M${x} ${y - 4 * s}q${0.6 * s} ${3.4 * s} ${4 * s} ${4 * s}q${-3.4 * s} ${0.6 * s} ${-4 * s} ${4 * s}q${-0.6 * s} ${-3.4 * s} ${-4 * s} ${-4 * s}q${3.4 * s} ${-0.6 * s} ${4 * s} ${-4 * s}z`}
    fill={fill}
  />
);

const SCENES = {
  // Graduation cap on a stack of books
  general: (
    <>
      <rect x="10" y="42" width="44" height="9" rx="2" {...shape(PEACH)} />
      <rect x="14" y="34" width="36" height="8" rx="2" {...shape(MINT)} />
      <path d="M18 38h22" {...line} strokeWidth="1.5" />
      <path d="M19 20v5c0 3 5.8 5 13 5s13-2 13-5v-5" {...shape(NAVY)} />
      <path d="M32 8 53 16 32 24 11 16z" {...shape(NAVY)} />
      <path d="M53 16v10" stroke={ORANGE} strokeWidth="2" strokeLinecap="round" />
      <circle cx="53" cy="28" r="2.5" fill={ORANGE} />
      <Sparkle x={10} y={8} s={0.8} />
    </>
  ),

  // Lab flask with bubbles
  stem: (
    <>
      <path d="M27 10v14L15 45a4 4 0 0 0 3.5 6h27a4 4 0 0 0 3.5-6L37 24V10" {...shape(PAPER)} />
      <path d="M20.5 36h23l5.5 9a4 4 0 0 1-3.5 6h-27a4 4 0 0 1-3.5-6z" {...shape(MINT)} />
      <path d="M24 10h16" {...line} />
      <circle cx="28" cy="44" r="2.5" {...shape(PAPER)} strokeWidth="1.5" />
      <circle cx="36" cy="41" r="1.8" {...shape(PAPER)} strokeWidth="1.5" />
      <circle cx="49" cy="15" r="5" {...shape(PEACH)} />
      <circle cx="49" cy="15" r="1.6" fill={INK} />
      <Sparkle x={13} y={18} s={0.8} />
    </>
  ),

  // Laptop with code on screen
  tech: (
    <>
      <rect x="14" y="13" width="36" height="25" rx="3" {...shape(NAVY)} />
      <rect x="17.5" y="16.5" width="29" height="18" rx="1.5" fill={SKY} />
      <path d="M27 21.5 23 25.5l4 4M37 21.5l4 4-4 4" fill="none" stroke={NAVY} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M33.5 20.5 30.5 30.5" stroke={ORANGE} strokeWidth="2" strokeLinecap="round" />
      <path d="M8 42h48l-3.5 7h-41z" {...shape(MINT)} />
      <path d="M27 45.5h10" {...line} strokeWidth="1.5" />
      <Sparkle x={54} y={10} s={0.8} />
    </>
  ),

  // Rising bar chart
  business: (
    <>
      <rect x="15" y="37" width="8" height="14" rx="1.5" {...shape(MINT)} />
      <rect x="28" y="30" width="8" height="21" rx="1.5" {...shape(PEACH)} />
      <rect x="41" y="22" width="8" height="29" rx="1.5" {...shape(NAVY)} />
      <path d="M10 51h44" {...line} />
      <path d="M13 28 24 20l8 4 16-13" fill="none" stroke={ORANGE} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 10.5h6.5V17" fill="none" stroke={ORANGE} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  // Heart with a pulse line and a plus badge
  health: (
    <>
      <path d="M32 51C15 40 10 32 10 24.5a10.5 10.5 0 0 1 22-4.5 10.5 10.5 0 0 1 22 4.5C54 32 49 40 32 51z" {...shape(PEACH)} />
      <path d="M15 32h8l3-6 4.5 12 4-9 2.5 3H49" fill="none" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="50" cy="13" r="7" {...shape(MINT)} />
      <path d="M50 9.5v7M46.5 13h7" {...line} />
    </>
  ),

  // Open book with a bookmark
  humanities: (
    <>
      <path d="M32 18c-6-4-14-5-22-4v32c8-1 16 0 22 4z" {...shape(PAPER)} />
      <path d="M32 18c6-4 14-5 22-4v32c-8-1-16 0-22 4z" {...shape(MINT)} />
      <path d="M32 18v32" {...line} />
      <path d="M15 22c4-.4 8 0 12 1.5M15 28c4-.4 8 0 12 1.5M15 34c4-.4 8 0 12 1.5" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M43 13.5V27l3-2.2 3 2.2V13.6" {...shape(ORANGE)} strokeWidth="1.5" />
      <Sparkle x={9} y={8} s={0.8} />
    </>
  ),

  // Sprout in a pot, with the sun
  agriculture: (
    <>
      <circle cx="49" cy="14" r="6" {...shape(PEACH)} />
      <path d="M32 39V24" {...line} />
      <path d="M32 31c-8 0-12-5-12-11 7 0 12 4 12 11z" {...shape(MINT)} />
      <path d="M32 26c0-7 4-11 11-11 0 6-4 11-11 11z" {...shape(MINT)} />
      <path d="M21 42h22l-3 10H24z" {...shape(PEACH)} />
      <rect x="18" y="37" width="28" height="5.5" rx="1.5" {...shape(ORANGE)} />
      <Sparkle x={12} y={14} s={0.8} fill={NAVY} />
    </>
  ),

  // Globe with an orbit: general international opportunities
  globe: (
    <>
      <circle cx="30" cy="32" r="19" {...shape(SKY)} />
      <path d="M17 22c5 1 8 4 7 8s-6 4-6 9M37 15c-2 4 1 7 5 7s6 3 6 6" fill="none" stroke={MINT} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="30" cy="32" rx="8" ry="19" fill="none" stroke={NAVY} strokeWidth="1.5" />
      <path d="M11 32h38M13.5 23h33M13.5 41h33" fill="none" stroke={NAVY} strokeWidth="1.5" />
      <circle cx="30" cy="32" r="19" fill="none" stroke={INK} strokeWidth="2" />
      <path d="M6 44c9 10 38 8 50-16" fill="none" stroke={ORANGE} strokeWidth="2" strokeLinecap="round" strokeDasharray="1 4.5" />
      <circle cx="56" cy="28" r="3" {...shape(PEACH)} strokeWidth="1.5" />
    </>
  ),

  // Paper plane with a dashed trail: alternates with the globe for international listings
  plane: (
    <>
      <path d="M8 50c8-2 12-10 20-12s10 2 14-2" fill="none" stroke={ORANGE} strokeWidth="2" strokeLinecap="round" strokeDasharray="1 4.5" />
      <path d="M56 10 12 26l14 6 3 15 8-10 12 7z" {...shape(PAPER)} />
      <path d="M56 10 26 32l3 15" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M26 32 56 10 37 37z" {...shape(MINT)} />
      <Sparkle x={14} y={12} s={0.9} fill={NAVY} />
    </>
  ),

  // Folded map with a location pin: general regional (Africa-wide) opportunities
  map: (
    <>
      <path d="M8 20l14-5 20 6 14-5v32l-14 5-20-6-14 5z" {...shape(PAPER)} />
      <path d="M22 15v32M42 21v32" fill="none" stroke={INK} strokeWidth="1.5" />
      <path d="M13 41c6-2 8-8 14-8s8 6 15 2" fill="none" stroke={ORANGE} strokeWidth="2" strokeLinecap="round" strokeDasharray="1 4.5" />
      <path d="M42 8a8 8 0 0 1 8 8c0 6-8 14-8 14s-8-8-8-14a8 8 0 0 1 8-8z" {...shape(MINT)} />
      <circle cx="42" cy="16" r="2.8" fill={INK} />
    </>
  ),

  // Briefcase: general internships
  briefcase: (
    <>
      <path d="M25 22v-4a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 39 18v4" {...line} />
      <rect x="11" y="22" width="42" height="27" rx="4" {...shape(NAVY)} />
      <path d="M11 33h42" stroke={INK} strokeWidth="2" />
      <rect x="28.5" y="29.5" width="7" height="7" rx="1.5" {...shape(PEACH)} />
      <Sparkle x={54} y={12} s={0.9} />
    </>
  ),

  // Page with a plus badge: "share an opportunity"
  submit: (
    <>
      <rect x="13" y="9" width="30" height="40" rx="3" {...shape(PAPER)} />
      <path d="M19 19h18M19 25h18M19 31h11" fill="none" stroke={NAVY} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="45" cy="44" r="10" {...shape(NAVY)} />
      <path d="M45 39v10M40 44h10" fill="none" stroke={PAPER} strokeWidth="2.5" strokeLinecap="round" />
      <Sparkle x={52} y={14} s={0.9} />
    </>
  ),

  // Calendar with a clock: "next call dates"
  calendar: (
    <>
      <rect x="9" y="14" width="34" height="32" rx="3" {...shape(PAPER)} />
      <path d="M9 17a3 3 0 0 1 3-3h28a3 3 0 0 1 3 3v6H9z" {...shape(PEACH)} />
      <path d="M17 10v8M35 10v8" {...line} />
      <path d="M15 30h4M23 30h4M31 30h4M15 37h4M23 37h4" fill="none" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="45" cy="43" r="11" {...shape(MINT)} />
      <path d="M45 36.5V43l4.5 3" {...line} />
    </>
  ),
};

/** A small stable number from an id, so a listing always gets the same picture. */
const idHash = (id = '') => [...String(id)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

/**
 * Which scene suits an opportunity: its sector, or for general-discipline listings
 * a briefcase (internships), globe or paper plane (international), map (regional)
 * or graduation cap.
 */
export function sceneFor(opp) {
  if (opp?.sector && opp.sector !== 'general' && SCENES[opp.sector]) return opp.sector;
  if (opp?.type === 'internship') return 'briefcase';
  if (opp?.scope === 'international') return idHash(opp.id) % 2 ? 'plane' : 'globe';
  if (opp?.scope === 'regional') return 'map';
  return 'general';
}

export default function Illustration({ name, size = 64, className = '' }) {
  return (
    <svg
      className={`illustration ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      {SCENES[name] ?? SCENES.general}
    </svg>
  );
}
