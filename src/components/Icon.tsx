/**
 * Medical pictograms from the open Health Icons set (CC0, healthicons.org),
 * vendored in src/assets so they work offline. Full-body figures acting out
 * each symptom are understood without reading and look like hospital
 * signage, not cartoons. Icons use currentColor, so they follow the theme.
 */

const files = import.meta.glob('../assets/healthicons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const ICONS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, svg]) => [
    path.split('/').pop()!.replace('.svg', ''),
    svg.replace(/width="\d+"/, 'width="100%"').replace(/height="\d+"/, 'height="100%"'),
  ]),
)

export type IconName =
  | 'fever'
  | 'cough'
  | 'vomiting'
  | 'nausea'
  | 'diarrhea'
  | 'breathless'
  | 'rash'
  | 'dizziness'
  | 'fatigue'
  | 'headache'
  | 'pain'
  | 'eye'
  | 'ear'
  | 'tooth'
  | 'throat'
  | 'doctor'
  | 'patient'
  | 'stethoscope'
  | 'mobile'
  | 'meal'
  | 'bed'
  | 'hospital'
  | 'calendar'
  | 'drops'
  | 'syrup'
  | 'tablet'
  | 'hand-symptom'

export function Icon({ name, size = 48, className = '' }: { name: IconName; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 ${className}`}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: ICONS[name] ?? '' }}
    />
  )
}
