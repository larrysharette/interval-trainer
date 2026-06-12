"use client"

import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export type InputMode = "click" | "sing"

type SingModeToggleProps = {
  mode: InputMode
  onModeChange: (mode: InputMode) => void
}

export function SingModeToggle({ mode, onModeChange }: SingModeToggleProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex flex-col gap-1">
        <Label htmlFor="input-mode">Input mode</Label>
        <p className="text-xs text-muted-foreground">
          {mode === "sing"
            ? "Sing your answer into the microphone."
            : "Click the grid to answer."}
        </p>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <span className={mode === "click" ? "font-medium" : "text-muted-foreground"}>
          Click
        </span>
        <Switch
          id="input-mode"
          checked={mode === "sing"}
          onCheckedChange={(checked) =>
            onModeChange(checked ? "sing" : "click")
          }
        />
        <span className={mode === "sing" ? "font-medium" : "text-muted-foreground"}>
          Sing
        </span>
      </div>
    </div>
  )
}
