"use client"

import { useMemo, useState } from "react"

import { MicAccessGate } from "@/components/tuner/mic-access-gate"
import { MicInputSettings } from "@/components/tuner/mic-input-settings"
import { PitchReadout } from "@/components/tuner/pitch-readout"
import { TunerGauge } from "@/components/tuner/tuner-gauge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useMicAccess } from "@/hooks/use-mic-access"
import { usePitchDetector } from "@/hooks/use-pitch-detector"
import { formatNoteLabel } from "@/lib/audio/pitch"
import {
  DEFAULT_OCTAVE,
  NOTES,
  noteToFrequency,
  type NoteName,
} from "@/lib/audio/notes"

export function TunerSection() {
  const [targetEnabled, setTargetEnabled] = useState(false)
  const [targetNote, setTargetNote] = useState<NoteName>("A")
  const micAccess = useMicAccess()

  const targetFrequency = useMemo(() => {
    if (!targetEnabled) return null
    return noteToFrequency(targetNote, DEFAULT_OCTAVE)
  }, [targetEnabled, targetNote])

  const {
    reading,
    detectedNote,
    cents,
    confidence,
    isListening,
    error,
    restartMic,
  } = usePitchDetector({
    enabled: micAccess.isReady,
    targetFrequency,
    deviceId: micAccess.selectedDeviceId || null,
  })

  const targetLabel = targetEnabled ? formatNoteLabel(targetNote) : null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tuner</CardTitle>
        <CardDescription>
          Real-time pitch detection powered by Aubio YinFFT. Enable your
          microphone, choose an input device, and use headphones to avoid
          feedback.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <MicAccessGate
          status={micAccess.status}
          error={micAccess.error}
          onRequestAccess={() => void micAccess.requestAccess()}
        >
          <div className="flex flex-col gap-6">
            <MicInputSettings
              devices={micAccess.devices}
              selectedDeviceId={micAccess.selectedDeviceId}
              onDeviceChange={micAccess.selectDevice}
              isListening={isListening}
              onRestart={(deviceId) => void restartMic(deviceId || null)}
            />

            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <Label htmlFor="target-mode">Target note mode</Label>
                <p className="text-xs text-muted-foreground">
                  Compare your pitch against a chosen note (octave ignored).
                </p>
              </div>
              <Switch
                id="target-mode"
                checked={targetEnabled}
                onCheckedChange={setTargetEnabled}
              />
            </div>

            {targetEnabled ? (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="target-note">Target note</Label>
                <Select
                  value={targetNote}
                  onValueChange={(value) => setTargetNote(value as NoteName)}
                >
                  <SelectTrigger id="target-note" className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {NOTES.map((note) => (
                        <SelectItem key={note} value={note}>
                          {note}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            <PitchReadout
              detectedNote={detectedNote}
              frequency={reading?.frequency ?? null}
              confidence={confidence}
              targetLabel={targetLabel}
            />

            <TunerGauge cents={cents} hasSignal={Boolean(reading)} />

            {!isListening && error ? (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}
          </div>
        </MicAccessGate>
      </CardContent>
    </Card>
  )
}
