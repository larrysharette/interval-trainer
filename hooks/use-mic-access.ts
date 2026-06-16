"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { useAudioInputDevices } from "@/hooks/use-audio-input-devices"
import {
  formatMicError,
  getSelectableInputDevices,
  hasMicPermission,
  isMicrophoneSupported,
  requestMicrophone,
  stopMicrophoneStream,
} from "@/lib/audio/mic-manager"

export type MicAccessStatus =
  | "unsupported"
  | "prompt"
  | "requesting"
  | "granted"
  | "denied"

export function useMicAccess() {
  const {
    devices,
    selectedDeviceId,
    selectDevice,
    refreshDevices,
    hasPermission,
  } = useAudioInputDevices()

  const [status, setStatus] = useState<MicAccessStatus>(() =>
    isMicrophoneSupported() ? "prompt" : "unsupported"
  )
  const [error, setError] = useState<string | null>(null)

  const selectableDevices = useMemo(
    () => getSelectableInputDevices(devices),
    [devices]
  )

  useEffect(() => {
    if (!isMicrophoneSupported()) {
      setStatus("unsupported")
      return
    }

    if (hasPermission || hasMicPermission(devices)) {
      setStatus("granted")
      setError(null)
    }
  }, [hasPermission, devices])

  useEffect(() => {
    if (!isMicrophoneSupported()) return

    let cancelled = false

    void (async () => {
      try {
        const result = await navigator.permissions.query({
          name: "microphone" as PermissionName,
        })

        if (cancelled) return

        if (result.state === "granted") {
          setStatus("granted")
          setError(null)
        } else if (result.state === "denied") {
          setStatus("denied")
        }

        result.onchange = () => {
          if (result.state === "granted") {
            setStatus("granted")
            setError(null)
            void refreshDevices()
          } else if (result.state === "denied") {
            setStatus("denied")
          } else {
            setStatus("prompt")
          }
        }
      } catch {
        // Permissions API unavailable or microphone name unsupported.
      }
    })()

    return () => {
      cancelled = true
    }
  }, [refreshDevices])

  const requestAccess = useCallback(async (): Promise<boolean> => {
    if (!isMicrophoneSupported()) {
      setStatus("unsupported")
      setError("Microphone access is not supported in this browser.")
      return false
    }

    setStatus("requesting")
    setError(null)

    try {
      const stream = await requestMicrophone(selectedDeviceId || undefined)
      stopMicrophoneStream(stream)
      await refreshDevices()
      setStatus("granted")
      return true
    } catch (requestError) {
      const message = formatMicError(requestError)
      setError(message)
      setStatus(
        requestError instanceof DOMException &&
          requestError.name === "NotAllowedError"
          ? "denied"
          : "prompt"
      )
      return false
    }
  }, [refreshDevices, selectedDeviceId])

  return {
    status,
    error,
    isReady: status === "granted",
    requestAccess,
    devices: selectableDevices,
    selectedDeviceId,
    selectDevice,
    refreshDevices,
  }
}
