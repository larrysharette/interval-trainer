"use client"

import { SpectrumVisualizer } from "@/components/tuner/spectrum-visualizer"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

type SingAnalysisPanelProps = {
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  micReady: boolean
}

export function SingAnalysisPanel({
  enabled,
  onEnabledChange,
  micReady,
}: SingAnalysisPanelProps) {
  return (
    <div className="flex flex-col gap-3 rounded-none border border-border p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <Label htmlFor="sing-analysis-toggle">Show frequency breakdown</Label>
          <p className="text-xs text-muted-foreground">
            Live spectrum with detected overtones and note labels
          </p>
        </div>
        <Switch
          id="sing-analysis-toggle"
          checked={enabled}
          onCheckedChange={onEnabledChange}
        />
      </div>

      {enabled ? (
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-muted-foreground">
            Frequency breakdown
          </p>
          <SpectrumVisualizer enabled={micReady && enabled} />
        </div>
      ) : null}
    </div>
  )
}
