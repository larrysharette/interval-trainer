"use client"

import { useCallback, useState } from "react"

import {
  DEFAULT_SING_HOLD_SECONDS,
  getStoredSingHoldSeconds,
  storeSingHoldSeconds,
  type SingHoldSeconds,
} from "@/lib/audio/pitch-config"

export function useSingHoldSeconds() {
  const [holdSeconds, setHoldSecondsState] = useState<SingHoldSeconds>(() =>
    getStoredSingHoldSeconds()
  )

  const setHoldSeconds = useCallback((seconds: SingHoldSeconds) => {
    setHoldSecondsState(seconds)
    storeSingHoldSeconds(seconds)
  }, [])

  return {
    holdSeconds,
    setHoldSeconds,
    defaultHoldSeconds: DEFAULT_SING_HOLD_SECONDS,
  }
}
