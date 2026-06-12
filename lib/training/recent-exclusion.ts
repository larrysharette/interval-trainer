export function createRecentExclusionPicker<T extends string>(
  pool: readonly T[],
  windowSize = 3
) {
  const recent: T[] = []

  return {
    pick(): T {
      const excluded = new Set(recent)
      const candidates = pool.filter((item) => !excluded.has(item))
      const pickFrom = candidates.length > 0 ? candidates : pool
      const picked = pickFrom[Math.floor(Math.random() * pickFrom.length)]

      recent.push(picked)
      if (recent.length > windowSize) {
        recent.shift()
      }

      return picked
    },
  }
}
