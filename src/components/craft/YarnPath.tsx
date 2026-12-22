const PLY = {
  violet: { shade: '#4a3f78', base: '#6a5e95', light: '#978bc2' },
  teal: { shade: '#4d8a97', base: '#74b4c0', light: '#a9d9e0' },
};

/**
 * A strand of chenille along an SVG path: loose fibres, a shaded body and light catching its upper side.
 * Widths are in screen pixels even when the drawing is stretched.
 */
export function YarnPath({ d, color = 'violet', width = 11 }: { d: string; color?: keyof typeof PLY; width?: number }) {
  const { shade, base, light } = PLY[color];
  const line = { d, fill: 'none', vectorEffect: 'non-scaling-stroke' } as const;
  const w = width;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path {...line} stroke="#211f2d" strokeOpacity=".05" strokeWidth={w * 1.5} style={{ translate: '2px 9px' }} />
      <path {...line} stroke="#211f2d" strokeOpacity=".09" strokeWidth={w} style={{ translate: '1px 6px' }} />
      <g strokeLinecap="butt">
        <path {...line} stroke={shade} strokeOpacity=".5" strokeWidth={w * 1.5} strokeDasharray=".7 3.1 .5 4.3 .8 2.2" />
        <path {...line} stroke={base} strokeOpacity=".6" strokeWidth={w * 1.36} strokeDasharray="1.1 1.7 .6 2.9 .9 1.3 .5 3.7" />
      </g>
      <path {...line} stroke={shade} strokeWidth={w} />
      <path {...line} stroke={base} strokeWidth={w * 0.76} style={{ translate: '-.3px -1px' }} />
      <path {...line} stroke={light} strokeOpacity=".42" strokeWidth={w * 0.4} style={{ translate: '-.6px -2px' }} />
      <path {...line} stroke="#fff" strokeOpacity=".16" strokeWidth={w * 0.16} style={{ translate: '-.8px -2.6px' }} />
      <g strokeLinecap="butt">
        <path {...line} stroke={shade} strokeOpacity=".28" strokeWidth={w * 0.8} strokeDasharray=".8 5.3 .6 3.9 .7 7.1" />
        <path {...line} stroke={light} strokeOpacity=".4" strokeWidth={w * 0.66} strokeDasharray=".6 6.7 .7 4.3 .5 5.9" />
      </g>
    </g>
  );
}
