"use client"

import { useEffect, useState } from "react"

const STORAGE_KEY = "interval-trainer-sing-analysis-enabled"

export function useSingAnalysisToggle(): [
  boolean,
  (enabled: boolean) => void,
] {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored === "true") {
        setEnabled(true)
      }
    } catch {
      // ignore
    }
  }, [])

  const setPersisted = (next: boolean) => {
    setEnabled(next)
    try {
      localStorage.setItem(STORAGE_KEY, String(next))
    } catch {
      // ignore
    }
  }

  return [enabled, setPersisted]
}
