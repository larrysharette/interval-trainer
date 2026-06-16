"use client"

import { MicDeviceSelect } from "@/components/tuner/mic-device-select"
import { useAudioInputDevices } from "@/hooks/use-audio-input-devices"

type MicInputSettingsProps = {
  devices: MediaDeviceInfo[]
  selectedDeviceId: string
  onDeviceChange: (deviceId: string) => void
  onRestart?: (deviceId: string) => void
  isListening?: boolean
  disabled?: boolean
}

export function MicInputSettings({
  devices,
  selectedDeviceId,
  onDeviceChange,
  onRestart,
  isListening = false,
  disabled = false,
}: MicInputSettingsProps) {
  return (
    <MicDeviceSelect
      devices={devices}
      selectedDeviceId={selectedDeviceId}
      disabled={disabled}
      onDeviceChange={(deviceId) => {
        onDeviceChange(deviceId)
        if (isListening) {
          onRestart?.(deviceId)
        }
      }}
    />
  )
}

export { useMicAccess as useMicInputSelection } from "@/hooks/use-mic-access"
