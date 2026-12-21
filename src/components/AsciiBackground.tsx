const FAR_CHARS = '.:;·-'
const MID_CHARS = '/\\|+=-:.'

function generateAsciiField(rows: number, cols: number, charset: string, seed: number): string {
  const lines: string[] = []
  for (let r = 0; r < rows; r++) {
    let line = ''
    for (let c = 0; c < cols; c++) {
      // Deterministic topographic wave for organic depth without randomness on re-render.
      const wave =
        Math.sin((r + seed) * 0.24) * Math.cos((c - seed) * 0.11) +
        Math.sin((r * 0.12 - c * 0.08 + seed)) * 0.65
      const normalized = (wave + 1.65) / 3.3
      if (normalized < 0.22) {
        line += ' '
      } else {
        const idx = Math.min(
          charset.length - 1,
          Math.floor(((normalized - 0.22) / 0.78) * charset.length),
        )
        line += charset[idx]
      }
    }
    lines.push(line)
  }
  return lines.join('\n')
}

const FAR_LAYER = generateAsciiField(48, 160, FAR_CHARS, 1.3)
const MID_LAYER = generateAsciiField(36, 128, MID_CHARS, 4.7)

export function AsciiBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Base dark gray depth gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 50% -10%, #232329 0%, #17171a 59%, #111113 100%)',
        }}
      />

      {/* Far ASCII layer */}
      <pre className="ascii-mask-radial absolute inset-0 m-0 flex items-center justify-center font-mono text-[11px] leading-[1.35] tracking-[0.22em] text-[#a1a1aa]/[0.075] whitespace-pre">
        {FAR_LAYER}
      </pre>

      {/* Mid ASCII layer offset for parallax-like depth */}
      <pre className="ascii-mask-deep absolute inset-0 m-0 -translate-x-4 translate-y-6 flex items-center justify-center font-mono text-[13px] leading-[1.5] tracking-[0.28em] text-[#d4d4d8]/[0.045] whitespace-pre">
        {MID_LAYER}
      </pre>

      {/* Subtle vignette to ground the edges */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(20,20,22,0.15) 0%, rgba(20,20,22,0) 30%, rgba(16,16,18,0.55) 100%)',
        }}
      />
    </div>
  )
}
