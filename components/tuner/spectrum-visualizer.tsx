"use client"

import { useEffect, useRef } from "react"

import { useSpectrumAnalyser } from "@/hooks/use-spectrum-analyser"
import {
  buildSpectrumFrame,
  drawSpectrumFrame,
  SPECTRUM_FFT_SIZE,
} from "@/lib/audio/spectrum-analyzer"

type SpectrumVisualizerProps = {
  enabled: boolean
  height?: number
}

export function SpectrumVisualizer({
  enabled,
  height = 200,
}: SpectrumVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const getAnalyser = useSpectrumAnalyser(enabled)

  useEffect(() => {
    if (!enabled) return

    let frameId = 0
    const frequencyData = new Uint8Array(SPECTRUM_FFT_SIZE / 2)

    const draw = () => {
      const canvas = canvasRef.current
      const analyser = getAnalyser()

      if (canvas && analyser) {
        const ctx = canvas.getContext("2d")
        if (ctx) {
          const width = canvas.clientWidth
          canvas.width = width
          canvas.height = height

          analyser.getByteFrequencyData(frequencyData)

          const frame = buildSpectrumFrame({
            frequencyData,
            width,
            height,
            sampleRate: analyser.context.sampleRate,
            fftSize: analyser.fftSize,
          })

          drawSpectrumFrame(ctx, frame, width, height)
        }
      }

      frameId = requestAnimationFrame(draw)
    }

    frameId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [enabled, getAnalyser, height])

  return (
    <canvas
      ref={canvasRef}
      className="h-[200px] w-full bg-muted/20"
      aria-label="Frequency spectrum with decibel levels"
    />
  )
}
