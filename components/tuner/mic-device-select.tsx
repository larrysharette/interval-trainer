"use client"

import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type MicDeviceSelectProps = {
  devices: MediaDeviceInfo[]
  selectedDeviceId: string
  onDeviceChange: (deviceId: string) => void
  disabled?: boolean
}

export function MicDeviceSelect({
  devices,
  selectedDeviceId,
  onDeviceChange,
  disabled = false,
}: MicDeviceSelectProps) {
  const selectableDevices = devices.filter(
    (device, index, all) =>
      device.deviceId.length > 0 &&
      all.findIndex((candidate) => candidate.deviceId === device.deviceId) ===
        index
  )

  if (selectableDevices.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        No microphones available. Grant access to choose an input device.
      </p>
    )
  }

  return (
    <div className="flex w-full flex-col gap-1.5">
      <Label htmlFor="mic-device">Microphone</Label>
      <Select
        value={selectedDeviceId || "default"}
        onValueChange={(value) =>
          onDeviceChange(value === "default" ? "" : value)
        }
        disabled={disabled}
      >
        <SelectTrigger id="mic-device" className="w-full">
          <SelectValue placeholder="Select microphone" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="default">System default</SelectItem>
            {selectableDevices.map((device, index) => (
              <SelectItem key={device.deviceId} value={device.deviceId}>
                {device.label || `Microphone ${index + 1}`}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
