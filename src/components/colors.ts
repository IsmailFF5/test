import type { PainLevel } from '../domain/types'

/** Green → red pain scale. Always paired with a face shape, never colour alone. */
export const PAIN_COLORS: Record<PainLevel, string> = {
  1: '#3BA55C',
  2: '#9BC53D',
  3: '#F2B134',
  4: '#EF7B2D',
  5: '#D7263D',
}
