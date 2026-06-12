"use client"

import { useCallback, useRef } from "react"

import { createRecentExclusionPicker } from "@/lib/training/recent-exclusion"

export function useRecentExclusionPicker<T extends string>(
  pool: readonly T[],
  windowSize = 3
) {
  const pickerRef = useRef(createRecentExclusionPicker(pool, windowSize))

  return useCallback(() => pickerRef.current.pick(), [])
}
