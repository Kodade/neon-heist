import { rulesVersion, type Heist } from './game/heist.ts'
import { version } from './game/facility.ts'

type Store = Pick<Storage, 'getItem' | 'setItem'>

export function localBest(run: Heist, seed: number | null, storage: () => Store = () => localStorage) {
  const score = run.score
  if (score === null) return null
  const floor = seed === null ? 'switchyard' : `v${version}:${seed}`
  const prefix = `neon-heist:best:${rulesVersion}:${floor}:`
  try {
    const store = storage()
    // Separate markers keep a lower finish in another tab from replacing a best.
    for (let n = run.ids.length; n >= score; n--) {
      if (store.getItem(prefix + n) === String(n)) return n
    }
    store.setItem(prefix + score, String(score))
    return store.getItem(prefix + score) === String(score) ? score : null
  } catch {
    return null
  }
}
