"use client"

import { useCallback, useEffect, useState } from "react"

import {
  getPreferredMicDeviceId,
  listAudioInputDevices,
  setPreferredMicDeviceId,
} from "@/lib/audio/mic-manager"

export function useAudioInputDevices() {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState(getPreferredMicDeviceId)
  const [hasPermission, setHasPermission] = useState(false)

  const refreshDevices = useCallback(async () => {
    const inputs = await listAudioInputDevices()
    setDevices(inputs)

    if (inputs.some((device) => device.label.length > 0)) {
      setHasPermission(true)
    }

    setSelectedDeviceId((current) => {
      if (current && !inputs.some((device) => device.deviceId === current)) {
        setPreferredMicDeviceId("")
        return ""
      }
      return current
    })
  }, [])

  useEffect(() => {
    void refreshDevices()

    const mediaDevices = navigator.mediaDevices
    if (!mediaDevices) return

    mediaDevices.addEventListener("devicechange", refreshDevices)
    return () => mediaDevices.removeEventListener("devicechange", refreshDevices)
  }, [refreshDevices])

  const selectDevice = useCallback((deviceId: string) => {
    setSelectedDeviceId(deviceId)
    setPreferredMicDeviceId(deviceId)
  }, [])

  const markPermissionGranted = useCallback(() => {
    setHasPermission(true)
    void refreshDevices()
  }, [refreshDevices])

  return {
    devices,
    selectedDeviceId,
    selectDevice,
    refreshDevices,
    hasPermission,
    markPermissionGranted,
  }
}
