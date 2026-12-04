/** Accent colour per era, used by the HUD and the guess dialog. */
export const ERA_ACCENT: Record<string, { color: string; glow: string }> = {
  '2006': { color: '#8b9dc3', glow: 'rgba(139,157,195,.45)' },
  '2016': { color: '#f56040', glow: 'rgba(245,96,64,.45)' },
  '2026': { color: '#1d9bf0', glow: 'rgba(29,155,240,.45)' },
  '2036': { color: '#7df9ff', glow: 'rgba(125,249,255,.45)' },
  '2046': { color: '#e9b872', glow: 'rgba(233,184,114,.45)' },
}

export const accentFor = (eraId: string) => ERA_ACCENT[eraId] ?? ERA_ACCENT['2026']

/** Points earned if the player answers right now. */
export const potentialPoints = (seen: number) => 100 + (seen <= 2 ? 50 : seen <= 4 ? 25 : 0)

export function Heart({ full, className = 'h-4 w-4' }: { full: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z"
        fill={full ? '#f43f5e' : 'none'}
        stroke={full ? '#f43f5e' : 'rgba(255,255,255,.35)'}
        strokeWidth="1.8"
      />
    </svg>
  )
}
