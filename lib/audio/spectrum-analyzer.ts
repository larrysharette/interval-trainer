import { formatNoteLabel, frequencyToNote } from "@/lib/audio/pitch"

export const SPECTRUM_FFT_SIZE = 16384

/** Matches AnalyserNode settings in pitch-detector.ts */
export const SPECTRUM_MIN_DECIBELS = -110
export const SPECTRUM_MAX_DECIBELS = -30
export const SPECTRUM_DB_LABEL_WIDTH = 44

/** Horizontal reference lines drawn on the spectrum chart */
export const SPECTRUM_DB_GRID_LINES = [-30, -45, -60, -75, -90, -105] as const

export type SpectrumPeak = {
  binIndex: number
  x: number
  y: number
  lineY: number
  frequency: number
  noteLabel: string
  magnitude: number
  decibels: number
}

export type SpectrumFrame = {
  bars: Array<{ x: number; height: number; hue: number }>
  peaks: SpectrumPeak[]
  plotLeft: number
  plotWidth: number
}

type BuildSpectrumOptions = {
  frequencyData: Uint8Array
  width: number
  height: number
  sampleRate: number
  fftSize: number
}

export function byteMagnitudeToDecibels(value: number): number {
  const normalized = value / 255
  return (
    SPECTRUM_MIN_DECIBELS +
    normalized * (SPECTRUM_MAX_DECIBELS - SPECTRUM_MIN_DECIBELS)
  )
}

export function decibelsToChartY(decibels: number, height: number): number {
  const normalized =
    (decibels - SPECTRUM_MIN_DECIBELS) /
    (SPECTRUM_MAX_DECIBELS - SPECTRUM_MIN_DECIBELS)
  const clamped = Math.min(1, Math.max(0, normalized))
  return height * (1 - clamped)
}

export function buildSpectrumFrame({
  frequencyData,
  width,
  height,
  sampleRate,
  fftSize,
}: BuildSpectrumOptions): SpectrumFrame {
  const plotLeft = SPECTRUM_DB_LABEL_WIDTH
  const plotWidth = Math.max(0, width - plotLeft)
  const numBars = frequencyData.length
  const barWidth = plotWidth / numBars
  const logLength = Math.log(numBars) / Math.log(10)
  const bars: SpectrumFrame["bars"] = []

  for (let i = 0; i < numBars; i++) {
    const expIdx = (i / numBars) * logLength
    const idx = Math.round(Math.pow(10, expIdx))
    const value = frequencyData[idx] ?? 0
    const percent = value / 256
    const barHeight = height * percent
    const hue = (i / numBars) * 360

    bars.push({
      x: plotLeft + i * barWidth,
      height: barHeight,
      hue,
    })
  }

  const peaks: number[] = []
  for (let i = 1; i < numBars - 1; i++) {
    if (
      frequencyData[i] > frequencyData[i - 1] &&
      frequencyData[i] > frequencyData[i + 1]
    ) {
      peaks.push(i)
    }
  }

  peaks.sort((a, b) => frequencyData[b] - frequencyData[a])

  const renderedPeaks: SpectrumPeak[] = []
  const peaksRenderedX: number[] = []

  for (const peakIndex of peaks) {
    if (renderedPeaks.length >= 5) break

    const xStart =
      plotLeft + (Math.log(peakIndex) / Math.log(10) / logLength) * plotWidth
    const hasCloseNeighbor = peaksRenderedX.some(
      (peakX) => Math.abs(peakX - xStart) < 50
    )
    if (hasCloseNeighbor) continue

    peaksRenderedX.push(xStart)

    const value = frequencyData[peakIndex]
    const decibels = byteMagnitudeToDecibels(value)
    const percent = value / 256
    const barHeight = height * percent
    const lineY = decibelsToChartY(decibels, height)
    const yStart = height - barHeight - 20
    const frequency = Math.round((peakIndex * sampleRate) / fftSize)
    const note = frequencyToNote(frequency)

    renderedPeaks.push({
      binIndex: peakIndex,
      x: xStart,
      y: yStart + 10,
      lineY,
      frequency,
      noteLabel: note ? formatNoteLabel(note.note) : "?",
      magnitude: value,
      decibels,
    })
  }

  return { bars, peaks: renderedPeaks, plotLeft, plotWidth }
}

function drawDecibelGrid(
  ctx: CanvasRenderingContext2D,
  plotLeft: number,
  plotWidth: number,
  height: number
) {
  ctx.font = "11px var(--font-mono, monospace)"
  ctx.textAlign = "right"
  ctx.textBaseline = "middle"

  for (const decibels of SPECTRUM_DB_GRID_LINES) {
    const y = decibelsToChartY(decibels, height)

    ctx.strokeStyle = "hsla(0, 0%, 50%, 0.35)"
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(plotLeft, y)
    ctx.lineTo(plotLeft + plotWidth, y)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = "hsla(0, 0%, 45%, 0.9)"
    ctx.fillText(`${decibels} dB`, plotLeft - 6, y)
  }
}

function drawPeakLevelLines(
  ctx: CanvasRenderingContext2D,
  peaks: SpectrumPeak[],
  plotLeft: number,
  plotWidth: number,
  width: number
) {
  ctx.font = "11px var(--font-mono, monospace)"
  ctx.textBaseline = "bottom"

  for (const peak of peaks) {
    const hue = ((peak.x - plotLeft) / plotWidth) * 360

    ctx.strokeStyle = `hsla(${hue}, 90%, 45%, 0.75)`
    ctx.lineWidth = 1
    ctx.setLineDash([2, 3])
    ctx.beginPath()
    ctx.moveTo(plotLeft, peak.lineY)
    ctx.lineTo(plotLeft + plotWidth, peak.lineY)
    ctx.stroke()
    ctx.setLineDash([])

    const dbLabel = `${peak.decibels.toFixed(0)} dB`
    const labelX = Math.min(peak.x + 28, width - 4)

    ctx.textAlign = peak.x + 60 > width ? "right" : "left"
    ctx.fillStyle = `hsl(${hue}, 90%, 38%)`
    ctx.fillText(dbLabel, labelX, peak.lineY - 2)
  }
}

export function drawSpectrumFrame(
  ctx: CanvasRenderingContext2D,
  frame: SpectrumFrame,
  width: number,
  height: number
) {
  ctx.clearRect(0, 0, width, height)

  drawDecibelGrid(ctx, frame.plotLeft, frame.plotWidth, height)

  for (const bar of frame.bars) {
    const offset = height - bar.height - 1
    ctx.fillStyle = `hsl(${bar.hue}, 100%, 50%)`
    ctx.fillRect(bar.x, offset, frame.plotWidth / frame.bars.length, bar.height)
  }

  drawPeakLevelLines(ctx, frame.peaks, frame.plotLeft, frame.plotWidth, width)

  ctx.font = "14px var(--font-sans, sans-serif)"
  ctx.textAlign = "center"
  ctx.textBaseline = "alphabetic"

  for (const peak of frame.peaks) {
    const hue = ((peak.x - frame.plotLeft) / frame.plotWidth) * 360
    ctx.fillStyle = `hsl(${hue}, 100%, 50%)`
    ctx.fillText(peak.noteLabel, peak.x, peak.y)
  }
}
