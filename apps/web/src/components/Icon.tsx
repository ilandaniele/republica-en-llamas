import './icon.css';

const PATHS = {
  alert: 'M12 3.5 21.5 20h-19zM12 10v4M12 17v.01',
  arrowRight: 'M4 12h16M14 6l6 6-6 6',
  flag: 'M5 21V4M5 5h12l-2.5 4L17 13H5',
  arrowsHorizontal: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4',
  arrowUp: 'M12 20V4M6 10l6-6 6 6',
  arrowDown: 'M12 4v16M6 14l6 6 6-6',
  arrowUpDouble: 'M7 20V5M3 9l4-4 4 4M17 20V5M13 9l4-4 4 4',
  arrowDownDouble: 'M7 4v15M3 15l4 4 4-4M17 4v15M13 15l4 4 4-4',
  ballot: 'M4 11h16v9H4zM8 11V4h8v7M10 7.5l1.5 1.5L14 6',
  bank: 'M3 9l9-5 9 5zM5 12v6M10 12v6M14 12v6M19 12v6M3 21h18',
  banknote: 'M3 6h18v12H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M6.5 12h.01M17.5 12h.01',
  bolt: 'M13 3 5 14h6l-1 7 8-11h-6z',
  briefcase: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18',
  building: 'M4 21h16M6 21V10h12v11M5 10a7 7 0 0 1 14 0M12 3V1.5M10 21v-5h4v5',
  caretDown: 'M6 9h12l-6 7z',
  caretUp: 'M6 15h12l-6-7z',
  chartBar: 'M4 3v18h17M9 17v-5M14 17V8M19 17v-8',
  check: 'M4 12.5 9.5 18 20 6.5',
  checkCircle: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 12l3 3 5-6',
  chevronLeft: 'M15 5l-7 7 7 7',
  chevronRight: 'M9 5l7 7-7 7',
  circle: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14',
  clipboard: 'M9 4H6v17h12V4h-3M9 3h6v4H9zM9 12h6M9 16h6',
  coins:
    'M9 4a6 3 0 1 0 0 6 6 3 0 0 0 0-6M3 7v10c0 1.7 2.7 3 6 3s6-1.3 6-3V7M3 12c0 1.7 2.7 3 6 3s6-1.3 6-3M15 11c3.3 0 6 1.3 6 3v3c0 1.7-2.7 3-6 3',
  cross: 'M10 3h4v5h5v4h-5v9h-4v-9H5V8h5z',
  crown: 'M3 7l5 4 4-7 4 7 5-4-2 12H5z',
  flask: 'M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9',
  flame: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3-1-6 2-9',
  fist: 'M7 12V6h3v5M10 11V5h3v6M13 11V6h3v5M16 8h3v7l-3 4v2H9v-3l-4-5 2-2 3 3',
  folder: 'M3 6h6l2 3h10v10H3z',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18',
  handshake: 'M2 8l5-2 5 2 5-2 5 2v7l-4 1-5 4-6-4-5-1zM12 8l-3 4 2 1 3-2 5 5',
  heart: 'M12 20C5 15 3 12 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3.5-2 6.5-9 11.500z',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  medal: 'M12 10a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11M9 11 5 3h4l3 6 3-6h4l-4 8',
  medkit: 'M3 7h18v13H3zM9 7V4h6v3M12 10.500v6M9 13.500h6',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8',
  newspaper: 'M4 5h13v15H6a2 2 0 0 1-2-2zM17 9h3v9a2 2 0 0 1-2 2M7 9h7M7 13h3M7 16h3M13 13h1M13 16h1',
  pencil: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
  person: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.5 21c.5-4.5 3.3-7 7.5-7s7 2.5 7.5 7',
  phone: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4l-2 2C10 21 3 14 3 5z',
  podium: 'M5 8h14M7 8l2 13h6l2-13M12 8V4l3-1',
  radio: 'M3 9h18v11H3zM6 9l11-6M8 12.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4M14 13h4M14 16h4',
  scale: 'M12 4v16M7 20h10M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5 21 21',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  siren: 'M7 18v-6a5 5 0 0 1 10 0v6M4 21h16M5 18h14M12 2v2M3 6l2 2M21 6l-2 2',
  skull: 'M12 3a8 8 0 0 0-5 14v4h10v-4a8 8 0 0 0-5-14M9 11v.01M15 11v.01M10 21v-3M14 21v-3',
  star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.200L3 9.600l6.2-.9z',
  trendDown: 'M3 7l6 6 4-4 8 8M15 17h6v-6',
  trendUp: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 14v4M8 21h8M10 18h4v3',
  tv: 'M3 7h18v13H3zM8 3l4 4 4-4',
  virus:
    'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 7V3M12 17v4M7 12H3M17 12h4M8.5 8.5 5.5 5.500M15.5 15.500l3 3M15.5 8.500l3-3M8.5 15.500l-3 3',
  x: 'M6 6l12 12M18 6 6 18',
  xCircle: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9 9l6 6M15 9l-6 6',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      data-icon={name}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
