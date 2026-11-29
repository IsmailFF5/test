import { FOOD } from '../domain/catalog'
import type { FoodTiming, Lang, Medicine } from '../domain/types'
import { Icon } from './Icon'
import { ArrowRight, MedicineShape } from './lineIcons'

/** "½", "1", "2"… shown as that many medicine shapes (a half is drawn clipped). */
export function Amount({ m, size = 34 }: { m: Pick<Medicine, 'form' | 'color' | 'amount'>; size?: number }) {
  if (m.form === 'drops' || m.form === 'syrup') {
    return (
      <span className="flex items-center gap-1">
        <MedicineShape form={m.form} color={m.color} size={size} />
        <span className="text-2xl font-bold tabular-nums">×{m.amount === 0.5 ? '½' : m.amount}</span>
      </span>
    )
  }
  const whole = Math.floor(m.amount)
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: whole }, (_, i) => (
        <MedicineShape key={i} form={m.form} color={m.color} size={size} />
      ))}
      {m.amount % 1 !== 0 && (
        <span className="overflow-hidden" style={{ width: size / 2 }}>
          <MedicineShape form={m.form} color={m.color} size={size} />
        </span>
      )}
    </span>
  )
}

/**
 * Before / with / after meals as a sequence of pictures:
 * before = medicine → meal, after = meal → medicine, with = meal + medicine.
 */
export function FoodTimingVisual({ food, m, size = 32, lang }: { food: FoodTiming; m: Pick<Medicine, 'form' | 'color'>; size?: number; lang: Lang }) {
  const pill = <MedicineShape form={m.form} color={m.color} size={size} />
  const meal = <Icon name="meal" size={size} />
  return (
    <span className="flex items-center gap-1 text-ink" aria-label={FOOD[food][lang]}>
      {food === 'before' && (
        <>
          {pill}
          <ArrowRight size={size * 0.6} />
          {meal}
        </>
      )}
      {food === 'after' && (
        <>
          {meal}
          <ArrowRight size={size * 0.6} />
          {pill}
        </>
      )}
      {food === 'with' && (
        <>
          {meal}
          <span className="text-xl font-bold">+</span>
          {pill}
        </>
      )}
      {food === 'any' && <span className="text-ink-soft">—</span>}
    </span>
  )
}

