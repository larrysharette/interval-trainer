"use client"

export {
  useSingHoldLock,
  type HoldLockPhase,
  type LockedReading,
} from "./use-sing-hold-lock"

/** @deprecated Use HoldLockPhase from use-sing-hold-lock */
export type { HoldLockPhase as GraderPhase } from "./use-sing-hold-lock"

/** @deprecated Use useSingHoldLock instead */
export { useSingHoldLock as useSingTargetGrader } from "./use-sing-hold-lock"
