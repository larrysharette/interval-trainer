import type { Aubio } from "aubiojs"

import {
  createMicAudioGraph,
  formatMicError,
  requestMicrophone,
  stopMicrophoneStream,
} from "./mic-manager"
import {
  PITCH_BUFFER_SIZE,
  PITCH_HOP_SIZE,
  PITCH_UI_UPDATE_MS,
} from "./pitch-config"

export type PitchReading = {
  frequency: number
  confidence: number
  rms: number
}

export type PitchListener = (reading: PitchReading | null) => void

export type PitchDetectorStartOptions = {
  deviceId?: string | null
}

const RMS_SILENCE_THRESHOLD = 0.01
const MIN_FREQUENCY = 50
const MAX_FREQUENCY = 2000

let sharedDetector: PitchDetector | null = null
let aubioPromise: Promise<Aubio> | null = null

declare global {
  interface Window {
    aubio?: () => Promise<Aubio>
  }
}

function loadAubioScript(): Promise<Aubio> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Aubio can only load in the browser."))
  }

  if (aubioPromise) {
    return aubioPromise
  }

  aubioPromise = new Promise((resolve, reject) => {
    if (window.aubio) {
      void window.aubio().then(resolve).catch(reject)
      return
    }

    const script = document.createElement("script")
    script.src = "/wasm/aubio.js"
    script.async = true
    script.onload = () => {
      if (!window.aubio) {
        reject(new Error("Failed to initialize Aubio."))
        return
      }

      void window.aubio().then(resolve).catch(reject)
    }
    script.onerror = () => reject(new Error("Failed to load Aubio script."))
    document.head.appendChild(script)
  })

  return aubioPromise
}

export class PitchDetector {
  private stream: MediaStream | null = null
  private audioContext: AudioContext | null = null
  private workletNode: AudioWorkletNode | null = null
  private analyser: AnalyserNode | null = null
  private pitch: import("aubiojs").Pitch | null = null
  private listeners = new Set<PitchListener>()
  private starting = false
  private deviceId: string | null = null
  private silentStreak = 0

  static getShared(): PitchDetector {
    if (!sharedDetector) {
      sharedDetector = new PitchDetector()
    }
    return sharedDetector
  }

  onPitch(listener: PitchListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private emit(reading: PitchReading | null) {
    for (const listener of this.listeners) {
      listener(reading)
    }
  }

  private handleWorkletMessage(
    event: MessageEvent<{ samples: Float32Array; rms: number }>
  ) {
    if (!this.pitch) return

    const { samples, rms } = event.data

    if (rms < RMS_SILENCE_THRESHOLD) {
      this.silentStreak += 1
      if (this.silentStreak >= 8) {
        this.emit(null)
      }
      return
    }

    this.silentStreak = 0

    const frequency = this.pitch.do(samples)

    if (frequency <= MIN_FREQUENCY || frequency >= MAX_FREQUENCY) {
      return
    }

    const confidence = Math.min(1, rms * 15)

    this.emit({ frequency, confidence, rms })
  }

  private async cleanup(): Promise<void> {
    this.silentStreak = 0
    this.workletNode?.disconnect()
    this.workletNode = null
    this.analyser?.disconnect()
    this.analyser = null
    this.pitch = null

    if (this.audioContext) {
      await this.audioContext.close().catch(() => undefined)
      this.audioContext = null
    }

    stopMicrophoneStream(this.stream)
    this.stream = null
    this.emit(null)
  }

  async start(options: PitchDetectorStartOptions = {}): Promise<void> {
    if (this.stream || this.starting) return
    this.starting = true
    this.deviceId = options.deviceId ?? null

    try {
      const aubio = await loadAubioScript()
      this.stream = await requestMicrophone(this.deviceId ?? undefined)
      const { audioContext, source } = await createMicAudioGraph(this.stream)
      this.audioContext = audioContext

      await audioContext.audioWorklet.addModule(
        "/audio-worklets/pitch-processor.js"
      )

      this.pitch = new aubio.Pitch(
        "yinfft",
        PITCH_BUFFER_SIZE,
        PITCH_HOP_SIZE,
        audioContext.sampleRate
      )

      this.workletNode = new AudioWorkletNode(
        audioContext,
        "pitch-processor",
        {
          processorOptions: {
            bufferSize: PITCH_BUFFER_SIZE,
            hopSize: PITCH_HOP_SIZE,
            frameIntervalMs: PITCH_UI_UPDATE_MS,
          },
        }
      )
      this.workletNode.port.onmessage = (event) =>
        this.handleWorkletMessage(event)

      this.analyser = audioContext.createAnalyser()
      this.analyser.fftSize = 16384
      this.analyser.minDecibels = -110
      this.analyser.maxDecibels = -30

      source.connect(this.workletNode)
      source.connect(this.analyser)

      const silentGain = audioContext.createGain()
      silentGain.gain.value = 0
      this.workletNode.connect(silentGain)
      silentGain.connect(audioContext.destination)
    } catch (error) {
      await this.cleanup()
      throw new Error(formatMicError(error))
    } finally {
      this.starting = false
    }
  }

  async stop(): Promise<void> {
    await this.cleanup()
  }

  async restart(options: PitchDetectorStartOptions = {}): Promise<void> {
    const nextDeviceId = options.deviceId ?? this.deviceId
    await this.stop()
    await this.start({ deviceId: nextDeviceId })
  }

  get activeDeviceId(): string | null {
    return this.deviceId
  }

  get isActive(): boolean {
    return this.stream !== null
  }

  getSpectrumAnalyser(): AnalyserNode | null {
    return this.analyser
  }
}
