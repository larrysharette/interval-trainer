export type MicStreamResult = {
  stream: MediaStream
  audioContext: AudioContext
  source: MediaStreamAudioSourceNode
}

export function hasMicPermission(devices: MediaDeviceInfo[]): boolean {
  return devices.some((device) => device.label.length > 0)
}

export function getSelectableInputDevices(
  devices: MediaDeviceInfo[]
): MediaDeviceInfo[] {
  const seen = new Set<string>()
  return devices.filter((device) => {
    if (!device.deviceId || seen.has(device.deviceId)) {
      return false
    }
    seen.add(device.deviceId)
    return true
  })
}

export function formatMicError(error: unknown): string {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError") {
      return "Microphone access was blocked. Check your browser or system settings and try again."
    }
    if (error.name === "NotFoundError") {
      return "No microphone was found. Connect a mic and try again."
    }
    if (error.name === "NotReadableError") {
      return "Your microphone is in use by another app. Close other apps and try again."
    }
    if (error.message) {
      return error.message
    }
  }

  if (error instanceof Error) {
    return error.message
  }

  return "Failed to access the microphone. Please try again."
}

export function isMicrophoneSupported(): boolean {
  return Boolean(
    typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia
  )
}

export async function listAudioInputDevices(): Promise<MediaDeviceInfo[]> {
  if (!navigator.mediaDevices?.enumerateDevices) {
    return []
  }

  const devices = await navigator.mediaDevices.enumerateDevices()
  return devices.filter((device) => device.kind === "audioinput")
}

export async function requestMicrophone(
  deviceId?: string
): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Microphone access is not supported in this browser.")
  }

  return navigator.mediaDevices.getUserMedia({
    audio: {
      ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  })
}

export async function createMicAudioGraph(
  stream: MediaStream
): Promise<Omit<MicStreamResult, "stream">> {
  const audioContext = new AudioContext()
  await audioContext.resume()

  const source = audioContext.createMediaStreamSource(stream)
  return { audioContext, source }
}

export function stopMicrophoneStream(stream: MediaStream | null) {
  if (!stream) return
  for (const track of stream.getTracks()) {
    track.stop()
  }
}

export function getPreferredMicDeviceId(): string {
  if (typeof window === "undefined") return ""
  return localStorage.getItem("interval-trainer-mic-device-id") ?? ""
}

export function setPreferredMicDeviceId(deviceId: string) {
  if (typeof window === "undefined") return
  if (deviceId) {
    localStorage.setItem("interval-trainer-mic-device-id", deviceId)
  } else {
    localStorage.removeItem("interval-trainer-mic-device-id")
  }
}
