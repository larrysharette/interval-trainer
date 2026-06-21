"use client"

import { useCallback } from "react"

import { PitchDetector } from "@/lib/audio/pitch-detector"

export function useSpectrumAnalyser(enabled: boolean) {
  const getAnalyser = useCallback(() => {
    if (!enabled) return null
    return PitchDetector.getShared().getSpectrumAnalyser()
  }, [enabled])

  return getAnalyser
}
