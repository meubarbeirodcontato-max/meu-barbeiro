'use client'

// Hair stages: 0 = freshly cut, 1 = growing, 2 = needs cut, 3 = overdue
// Skin tones: 'light' | 'medium' | 'dark'

interface HairStageAvatarProps {
  stage: 0 | 1 | 2 | 3
  skinTone?: 'light' | 'medium'
}

const SKIN = {
  light:  { face: '#F4C89A', neck: '#E8B882', shadow: '#D4956A' },
  medium: { face: '#C68642', neck: '#B5722F', shadow: '#9A5C1F' },
}

const HAIR_COLOR = '#1A1008'

// Hair lengths per stage (in SVG units, growing upward)
const HAIR_STAGES = {
  0: { topH: 4,  sideH: 6,  rx: 18 },   // Fresh cut — very tight
  1: { topH: 10, sideH: 12, rx: 20 },   // 1–2 weeks — short
  2: { topH: 20, sideH: 18, rx: 22 },   // 3–4 weeks — growing
  3: { topH: 36, sideH: 28, rx: 24 },   // 5+ weeks — puffed out
}

export function HairStageAvatar({ stage, skinTone = 'light' }: HairStageAvatarProps) {
  const skin = SKIN[skinTone]
  const hair = HAIR_STAGES[stage]

  // Positions (SVG 100x120 viewBox)
  const cx = 50
  const headTopY = 38
  const headBotY = 78
  const headRx = 22
  const headRy = 22
  const neckTopY = 78
  const neckBotY = 92
  const neckW = 14
  const shoulderY = 92

  return (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ width: '100%', height: '100%' }}
    >
      {/* ── Body / Shoulders ── */}
      <path
        d={`M ${cx - 28} 120 Q ${cx - 30} ${shoulderY} ${cx - neckW / 2} ${neckBotY} L ${cx + neckW / 2} ${neckBotY} Q ${cx + 30} ${shoulderY} ${cx + 28} 120 Z`}
        fill={skin.shadow}
        opacity="0.85"
      />
      {/* Shirt */}
      <path
        d={`M ${cx - 32} 120 Q ${cx - 32} 102 ${cx - neckW / 2 - 2} ${neckBotY + 2} L ${cx + neckW / 2 + 2} ${neckBotY + 2} Q ${cx + 32} 102 ${cx + 32} 120 Z`}
        fill="#1a1a1a"
      />

      {/* ── Neck ── */}
      <rect
        x={cx - neckW / 2}
        y={neckTopY}
        width={neckW}
        height={neckBotY - neckTopY}
        rx="3"
        fill={skin.neck}
      />

      {/* ── Head ── */}
      <ellipse cx={cx} cy={(headTopY + headBotY) / 2} rx={headRx} ry={headRy} fill={skin.face} />

      {/* Face shadow / contour */}
      <ellipse cx={cx} cy={(headTopY + headBotY) / 2 + 4} rx={headRx - 4} ry={headRy - 6} fill={skin.shadow} opacity="0.15" />

      {/* ── Eyes ── */}
      <ellipse cx={cx - 7} cy={57} rx="2.5" ry="1.8" fill="#1A0A00" />
      <ellipse cx={cx + 7} cy={57} rx="2.5" ry="1.8" fill="#1A0A00" />
      {/* Eye shine */}
      <circle cx={cx - 6.2} cy={56.2} r="0.7" fill="white" opacity="0.8" />
      <circle cx={cx + 7.8} cy={56.2} r="0.7" fill="white" opacity="0.8" />

      {/* ── Nose ── */}
      <path d={`M ${cx} 60 Q ${cx + 2} 64 ${cx + 4} 65 Q ${cx + 2} 66 ${cx} 65.5 Q ${cx - 2} 66 ${cx - 4} 65 Q ${cx - 2} 64 ${cx} 60 Z`}
        fill={skin.shadow} opacity="0.4" />

      {/* ── Mouth ── */}
      <path d={`M ${cx - 5} 70 Q ${cx} 73 ${cx + 5} 70`} stroke={skin.shadow} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.7" />

      {/* ── Ears ── */}
      <ellipse cx={cx - headRx + 1} cy={(headTopY + headBotY) / 2 + 2} rx="4" ry="5" fill={skin.face} />
      <ellipse cx={cx + headRx - 1} cy={(headTopY + headBotY) / 2 + 2} rx="4" ry="5" fill={skin.face} />

      {/* ── Hair ── */}
      {/* Top hair cap — grows with stage */}
      <ellipse
        cx={cx}
        cy={headTopY - hair.topH / 2 + 4}
        rx={headRx - 1 + (stage * 2)}
        ry={hair.topH / 2 + 2}
        fill={HAIR_COLOR}
      />
      {/* Side hair — left */}
      <rect
        x={cx - headRx - (stage > 1 ? stage * 2 : 0)}
        y={headTopY + 2}
        width={6 + stage * 1.5}
        height={hair.sideH}
        rx={3}
        fill={HAIR_COLOR}
      />
      {/* Side hair — right */}
      <rect
        x={cx + headRx - 6 + (stage > 1 ? stage * 2 : 0)}
        y={headTopY + 2}
        width={6 + stage * 1.5}
        height={hair.sideH}
        rx={3}
        fill={HAIR_COLOR}
      />
      {/* Hairline at forehead */}
      <ellipse cx={cx} cy={headTopY + 6} rx={headRx - 2} ry={6} fill={HAIR_COLOR} />

      {/* ── Beard shadow (stages 2+) ── */}
      {stage >= 2 && (
        <ellipse
          cx={cx}
          cy={headBotY - 4}
          rx={12}
          ry={6}
          fill={HAIR_COLOR}
          opacity={stage === 2 ? 0.35 : 0.6}
        />
      )}

      {/* ── Stubble dots (stage 1+) ── */}
      {stage >= 1 && (
        <>
          <circle cx={cx - 6} cy={69} r="0.8" fill={HAIR_COLOR} opacity="0.4" />
          <circle cx={cx - 3} cy={70} r="0.8" fill={HAIR_COLOR} opacity="0.4" />
          <circle cx={cx}     cy={70} r="0.8" fill={HAIR_COLOR} opacity="0.4" />
          <circle cx={cx + 3} cy={70} r="0.8" fill={HAIR_COLOR} opacity="0.4" />
          <circle cx={cx + 6} cy={69} r="0.8" fill={HAIR_COLOR} opacity="0.4" />
        </>
      )}
    </svg>
  )
}
