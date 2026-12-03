interface ValidLogoProps {
  size?: 'sm' | 'md' | 'lg'
  color?: 'parchment' | 'tide'
  showTagline?: boolean
  tagline?: string
  onHomeClick?: () => void
}

/*
 * Geometry is traced from the primary VALID lockup and shared with favicon.svg
 * (the mark's coordinates are identical). Mark and wordmark live in one SVG so
 * their proportions hold at every size.
 */
const VIEW_BOX = { x: 196.5, y: 183, width: 1164, height: 692 }
const CENTER_X = 778.5
/** Left crescent; the right one is its mirror about CENTER_X */
const CRESCENT =
  'M662 185C673 183 679 193 672 201C635 243 611 303 611 367C611 431 635 491 672 533C679 541 673 550 662 549C655 548 648 544 640 538C580 496 542 433 542 367C542 301 580 238 640 196C648 190 655 186 662 185Z'
const DOT_RADIUS = 36
/** "VALID" in Cinzel Medium (SIL Open Font License), converted to outlines so no web font is needed */
const WORDMARK =
  'M323 870.9 235.1 673.7Q230.5 664.6 223.5 660.3Q215.9 656 208.9 656H206.5V653H284.4V656H281.7Q275.9 656 271.5 660.9Q267.1 665.8 270.4 674.9L329.7 823.1L393 672.5Q394.9 665.2 390.9 660.9Q386.3 656 380.6 656H377.8V653H440.2V656H437.5Q430.8 656 423.2 660.5Q415.5 664.9 410.7 675.2L338.3 836.8Q338.3 837.4 336.3 841.5Q334.3 845.6 331.9 851.4Q329.4 857.2 327.8 862.7Q326.1 868.1 325.8 870.9ZM589 648.1 675.1 847.4Q679.3 855 685.7 858.4Q693 863 700 863H702.5V866H624.6V863H627.3Q633.4 863 637.9 857.9Q642.5 852.9 638.9 843.8L620.9 796.9H542.4L522.6 846.5Q521.7 850.8 522.9 854.1Q524.5 858.4 527.9 860.7Q531.4 863 535.1 863H537.8V866H475.5V863H478.2Q485.2 863 492.8 858.4Q498.9 855 503.2 847.4L573.7 682.2Q574 681.6 576 677.5Q578 673.4 580.3 667.6Q582.6 661.8 584.4 656.3Q586.2 650.9 586.2 648.1ZM546.7 786.6H617L582.6 696.5ZM912.1 812.4 895.7 866H759V863H763Q770.9 863 776.5 857.3Q782.2 851.7 782.5 843.8V675.2Q782.2 667.3 776.5 661.7Q770.9 656 763 656H759V653H834.2V656H830.2Q822.3 656 816.7 661.7Q811.1 667.3 810.8 675.2V855.4H853.1Q868.9 855.4 879.5 850Q890.2 844.7 897.2 835Q904.2 825.2 909 812.4ZM1003.9 843.8V675.2Q1003.6 667.3 998 661.7Q992.4 656 984.5 656H980.5V653H1055.7V656H1051.7Q1043.8 656 1038.2 661.7Q1032.6 667.3 1032.2 675.2V843.8Q1032.6 851.7 1038.2 857.3Q1043.8 863 1051.7 863H1055.7V866H980.5V863H984.5Q992.4 863 998 857.3Q1003.6 851.7 1003.9 843.8ZM1238.8 653Q1272.6 653 1297.6 666.1Q1322.5 679.2 1336.5 703.2Q1350.5 727.2 1350.5 759.5Q1350.5 791.8 1336.5 815.6Q1322.5 839.5 1297.6 852.8Q1272.6 866 1238.8 866H1133.2V863H1137.2Q1145.1 863 1150.7 857.3Q1156.4 851.7 1156.7 843.8V675.2Q1156.7 667.3 1150.9 661.7Q1145.1 656 1137.2 656H1133.5L1133.2 653ZM1185 663.3V855.7H1237.6Q1262.3 855.7 1280.5 843.8Q1298.8 831.9 1308.8 810.3Q1318.9 788.7 1318.9 759.5Q1318.9 730.3 1308.8 708.7Q1298.8 687.1 1280.5 675.2Q1262.3 663.3 1237.6 663.3Z'

const SIZES = {
  sm: { width: 104, tagline: 8 },
  md: { width: 156, tagline: 10 },
  lg: { width: 208, tagline: 11 },
}

const PALETTES = {
  parchment: { ink: '#E8DED1', tagline: '#9A9488' },
  tide: { ink: '#3D6B65', tagline: '#5E8880' },
}

const DOT_AMBER = '#C4882A'
const DOT_SLATE = '#6A7B81'

export default function ValidLogo({
  size = 'md',
  color = 'parchment',
  showTagline = false,
  tagline = 'THERAPEUTIC CONNECTIONS · PROFESSIONAL',
  onHomeClick,
}: ValidLogoProps) {
  const { width, tagline: taglineSize } = SIZES[size]
  const { ink, tagline: taglineColor } = PALETTES[color]

  const logoContent = (
    <div className="inline-flex flex-col items-center select-none" role="img" aria-label={`Valid — ${tagline}`}>
      <svg
        width={width}
        height={(width * VIEW_BOX.height) / VIEW_BOX.width}
        viewBox={`${VIEW_BOX.x} ${VIEW_BOX.y} ${VIEW_BOX.width} ${VIEW_BOX.height}`}
        fill={ink}
        aria-hidden="true"
      >
        <path d={CRESCENT} />
        <path d={CRESCENT} transform={`matrix(-1 0 0 1 ${CENTER_X * 2} 0)`} />

        {/* Three-dot axis: equal weight; the top dot follows the ink colour */}
        <circle cx={CENTER_X} cy="269" r={DOT_RADIUS} />
        <circle cx={CENTER_X} cy="369.5" r={DOT_RADIUS} fill={DOT_AMBER} />
        <circle cx={CENTER_X} cy="470" r={DOT_RADIUS} fill={DOT_SLATE} />

        <path d={WORDMARK} />
      </svg>

      {showTagline && (
        <span
          className="font-dm font-medium uppercase"
          style={{ fontSize: taglineSize, color: taglineColor, letterSpacing: '0.17em', lineHeight: 1, marginTop: 7 }}
        >
          {tagline}
        </span>
      )}
    </div>
  )

  if (!onHomeClick) return logoContent

  return (
    <button
      onClick={onHomeClick}
      data-cursor-hover
      className="bg-transparent border-0 p-0 text-left cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 group active:scale-[0.98] hover:scale-[1.02] transition-all duration-200 origin-center"
      type="button"
      aria-label="VALID — Return to home"
    >
      {logoContent}
    </button>
  )
}