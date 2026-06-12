export type MicStreamResult = {
  stream: MediaStream
  audioContext: AudioContext
  source: MediaStreamAudioSourceNode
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
