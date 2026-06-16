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
  if (devices.length === 0) {
    return null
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
            {devices.map((device, index) => (
              <SelectItem key={device.deviceId} value={device.deviceId}>
                {device.label || `Microphone ${index + 1}`}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {devices.length > 0 && !devices.some((device) => device.label) ? (
        <p className="text-xs text-muted-foreground">
          Device names appear after microphone access is granted.
        </p>
      ) : null}
    </div>
  )
}
