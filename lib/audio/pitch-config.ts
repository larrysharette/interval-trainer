/** Default Aubio YinFFT analysis window (samples) */
export const PITCH_BUFFER_SIZE = 8192

/** Default hop between Aubio analysis steps (samples) */
export const PITCH_HOP_SIZE = 2048

/** Minimum time between React state updates from pitch events */
export const PITCH_UI_UPDATE_MS = 150

/** Rolling window for averaging detected pitch before display / matching */
export const PITCH_AVERAGE_WINDOW_MS = 600

/** How long the visual needle takes to settle (ms) */
export const PITCH_DISPLAY_SMOOTH_MS = 450

/** Cents tolerance when matching a sung pitch class to the target note */
export const SING_TOLERANCE_CENTS = 35

/** Confidence threshold to begin the hold timer (latched once crossed) */
export const SING_CONFIDENCE_THRESHOLD = 0.2

/** How long continuous sound must be held before showing lock-in prompt */
export const SING_HOLD_MS = 2000

/** Silence gap before resetting hold progress after latch */
export const SING_SILENCE_RESET_MS = 300

/** RMS below this is treated as silence (matches pitch-detector) */
export const RMS_SILENCE_THRESHOLD = 0.01

/** How long a sung note must be held before the answer locks in */
export const SING_HOLD_SECOND_OPTIONS = [2, 3, 5, 7] as const
export type SingHoldSeconds = (typeof SING_HOLD_SECOND_OPTIONS)[number]

export const DEFAULT_SING_HOLD_SECONDS: SingHoldSeconds = 5

const SING_HOLD_STORAGE_KEY = "interval-trainer-sing-hold-seconds"

export function getStoredSingHoldSeconds(): SingHoldSeconds {
  if (typeof window === "undefined") {
    return DEFAULT_SING_HOLD_SECONDS
  }

  try {
    const raw = localStorage.getItem(SING_HOLD_STORAGE_KEY)
    if (!raw) return DEFAULT_SING_HOLD_SECONDS

    const parsed = Number(raw)
    return SING_HOLD_SECOND_OPTIONS.includes(parsed as SingHoldSeconds)
      ? (parsed as SingHoldSeconds)
      : DEFAULT_SING_HOLD_SECONDS
  } catch {
    return DEFAULT_SING_HOLD_SECONDS
  }
}

export function storeSingHoldSeconds(seconds: SingHoldSeconds) {
  if (typeof window === "undefined") return
  localStorage.setItem(SING_HOLD_STORAGE_KEY, String(seconds))
}
