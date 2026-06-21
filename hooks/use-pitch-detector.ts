"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import {
  PitchDetector,
  type PitchReading,
} from "@/lib/audio/pitch-detector"
import { PITCH_AVERAGE_WINDOW_MS, PITCH_UI_UPDATE_MS, RMS_SILENCE_THRESHOLD } from "@/lib/audio/pitch-config"
import {
  centsFromTargetPitchClass,
  clampCents,
  frequencyToNote,
  medianFrequency,
  type DetectedNote,
  type PitchSample,
} from "@/lib/audio/pitch"

type UsePitchDetectorOptions = {
  enabled?: boolean
  targetFrequency?: number | null
  deviceId?: string | null
}

const UI_UPDATE_MS = PITCH_UI_UPDATE_MS
const AVERAGE_WINDOW_MS = PITCH_AVERAGE_WINDOW_MS

export function usePitchDetector({
  enabled = false,
  targetFrequency = null,
  deviceId = null,
}: UsePitchDetectorOptions = {}) {
  const [reading, setReading] = useState<PitchReading | null>(null)
  const [detectedNote, setDetectedNote] = useState<DetectedNote | null>(null)
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const deviceIdRef = useRef(deviceId)
  const rawSamplesRef = useRef<PitchSample[]>([])
  const lastConfidenceRef = useRef(0)
  const lastRmsRef = useRef(0)
  const lastUiUpdateRef = useRef(0)

  deviceIdRef.current = deviceId

  const applyAveragedReading = useCallback(
    (confidence: number, rms: number) => {
    const now = performance.now()
    rawSamplesRef.current = rawSamplesRef.current.filter(
      (sample) => now - sample.timestamp <= AVERAGE_WINDOW_MS
    )

    const averaged = medianFrequency(rawSamplesRef.current)
    if (!averaged) {
      setReading(null)
      setDetectedNote(null)
      return
    }

    lastConfidenceRef.current = confidence
    lastRmsRef.current = rms
    setReading({
      frequency: averaged,
      confidence: lastConfidenceRef.current,
      rms: lastRmsRef.current,
    })
    setDetectedNote(frequencyToNote(averaged))
  },
  []
)

  const startMic = useCallback(async (inputDeviceId?: string | null) => {
    setError(null)
    try {
      await PitchDetector.getShared().start({
        deviceId: inputDeviceId ?? deviceIdRef.current ?? undefined,
      })
      setIsListening(true)
    } catch (startError) {
      const message =
        startError instanceof Error
          ? startError.message
          : "Failed to start microphone."
      setError(message)
      setIsListening(false)
    }
  }, [])

  const stopMic = useCallback(async () => {
    await PitchDetector.getShared().stop()
    setIsListening(false)
    setReading(null)
    setDetectedNote(null)
    rawSamplesRef.current = []
    lastConfidenceRef.current = 0
    lastRmsRef.current = 0
  }, [])

  const restartMic = useCallback(async (inputDeviceId?: string | null) => {
    setError(null)
    try {
      await PitchDetector.getShared().restart({
        deviceId: inputDeviceId ?? deviceIdRef.current ?? undefined,
      })
      setIsListening(true)
    } catch (restartError) {
      const message =
        restartError instanceof Error
          ? restartError.message
          : "Failed to switch microphone."
      setError(message)
      setIsListening(false)
    }
  }, [])

  useEffect(() => {
    if (!enabled) {
      void stopMic()
      return
    }

    void startMic(deviceId)

    return () => {
      void stopMic()
    }
  }, [enabled, deviceId, startMic, stopMic])

  useEffect(() => {
    const unsubscribe = PitchDetector.getShared().onPitch((nextReading) => {
      const now = performance.now()

      const isActiveSound =
        nextReading !== null &&
        nextReading.frequency > 0 &&
        nextReading.rms >= RMS_SILENCE_THRESHOLD

      if (!isActiveSound) {
        if (now - lastUiUpdateRef.current >= UI_UPDATE_MS) {
          lastUiUpdateRef.current = now
          rawSamplesRef.current = []
          lastConfidenceRef.current = 0
          lastRmsRef.current = 0
          setReading(null)
          setDetectedNote(null)
        }
        return
      }

      rawSamplesRef.current.push({
        frequency: nextReading.frequency,
        timestamp: now,
      })
      lastConfidenceRef.current = nextReading.confidence
      lastRmsRef.current = nextReading.rms

      if (now - lastUiUpdateRef.current >= UI_UPDATE_MS) {
        lastUiUpdateRef.current = now
        applyAveragedReading(nextReading.confidence, nextReading.rms)
      }
    })

    return unsubscribe
  }, [applyAveragedReading])

  const cents =
    reading && targetFrequency
      ? clampCents(
          centsFromTargetPitchClass(reading.frequency, targetFrequency)
        )
      : detectedNote
        ? clampCents(detectedNote.cents)
        : 0

  const hasActiveSound =
    reading !== null &&
    reading.rms >= RMS_SILENCE_THRESHOLD &&
    reading.frequency > 0

  return {
    reading,
    detectedNote: hasActiveSound ? detectedNote : null,
    cents: hasActiveSound ? cents : 0,
    confidence: hasActiveSound ? (reading?.confidence ?? 0) : 0,
    rms: hasActiveSound ? (reading?.rms ?? 0) : 0,
    hasActiveSound,
    isListening,
    error,
    startMic,
    stopMic,
    restartMic,
  }
}
