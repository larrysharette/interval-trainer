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
import {
  SING_HOLD_SECOND_OPTIONS,
  type SingHoldSeconds,
} from "@/lib/audio/pitch-config"

type SingHoldSelectProps = {
  value: SingHoldSeconds
  onChange: (seconds: SingHoldSeconds) => void
}

export function SingHoldSelect({ value, onChange }: SingHoldSelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="sing-hold-seconds">Hold to lock in</Label>
      <Select
        value={String(value)}
        onValueChange={(next) => onChange(Number(next) as SingHoldSeconds)}
      >
        <SelectTrigger id="sing-hold-seconds" className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {SING_HOLD_SECOND_OPTIONS.map((seconds) => (
              <SelectItem key={seconds} value={String(seconds)}>
                {seconds} seconds
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
