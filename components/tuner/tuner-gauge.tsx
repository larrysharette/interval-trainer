"use client"

import { useEffect, useRef, useState } from "react"

import { PITCH_DISPLAY_SMOOTH_MS } from "@/lib/audio/pitch-config"
import { cn } from "@/lib/utils"

type TunerGaugeProps = {
  cents: number
  hasSignal?: boolean
}

function lerpFactorForFrame(deltaMs: number): number {
  const tau = PITCH_DISPLAY_SMOOTH_MS
  return 1 - Math.exp(-deltaMs / tau)
}

export function TunerGauge({ cents, hasSignal = false }: TunerGaugeProps) {
  const targetCentsRef = useRef(cents)
  const [displayCents, setDisplayCents] = useState(cents)
  const lastFrameRef = useRef(performance.now())

  useEffect(() => {
    targetCentsRef.current = cents
    if (!hasSignal) {
      setDisplayCents(0)
    }
  }, [cents, hasSignal])

  useEffect(() => {
    let frameId = 0

    const animate = (now: number) => {
      const deltaMs = Math.min(now - lastFrameRef.current, 50)
      lastFrameRef.current = now
      const factor = lerpFactorForFrame(deltaMs)

      setDisplayCents((previous) => {
        const target = targetCentsRef.current
        const next = previous + (target - previous) * factor
        if (Math.abs(target - next) < 0.25) {
          return target
        }
        return next
      })

      frameId = requestAnimationFrame(animate)
    }

    frameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameId)
  }, [])

  const clamped = Math.max(-50, Math.min(50, displayCents))
  const position = ((clamped + 50) / 100) * 100
  const inTune = Math.abs(clamped) <= 10

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Flat</span>
        <span>In tune</span>
        <span>Sharp</span>
      </div>
      <div className="relative h-3 bg-muted">
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border" />
        <div className="absolute inset-y-0 left-1/2 w-1/5 -translate-x-1/2 bg-success/20" />
        <div
          className={cn(
            "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border will-change-[left]",
            hasSignal && inTune
              ? "border-success bg-success"
              : hasSignal
                ? "border-foreground bg-foreground"
                : "border-muted-foreground/40 bg-muted-foreground/40"
          )}
          style={{ left: `${position}%` }}
        />
      </div>
      <p className="text-center font-mono text-sm">
        {hasSignal ? (
          <>
            {clamped > 0 ? "+" : ""}
            {clamped.toFixed(0)} cents
          </>
        ) : (
          "Waiting for input…"
        )}
      </p>
    </div>
  )
}
