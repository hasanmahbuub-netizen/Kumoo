const COLORS = {
  white: 'rgb(255 255 255 / 0.62)',
  lilac: 'rgb(208 200 227 / 0.86)',
  teal: 'rgb(169 217 224 / 0.86)',
};

/** A torn strip of washi tape. Place and tilt it with className. */
export function Tape({ color = 'white', className = '' }: { color?: keyof typeof COLORS; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`tape absolute z-20 h-7 w-20 pointer-events-none ${className}`}
      style={{ '--tape': COLORS[color] } as React.CSSProperties}
    />
  );
}
