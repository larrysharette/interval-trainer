"use client"

import { useCallback, useState } from "react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAudioPlayer } from "@/hooks/use-audio-player"
import {
  buildInterval,
  INTERVALS,
  type IntervalId,
} from "@/lib/audio/intervals"
import { DEFAULT_OCTAVE, NOTES, type NoteName } from "@/lib/audio/notes"
import { cn } from "@/lib/utils"

const INTERVAL_OPTIONS = INTERVALS.map((interval) => ({
  id: interval.id,
  label: interval.label,
  shortLabel: interval.label
    .replace("Minor", "m")
    .replace("Major", "M")
    .replace("Perfect", "P")
    .replace("Unison", "Unison")
    .replace("Tritone", "TT")
    .replace("Octave", "Oct"),
}))

export function IntervalPlayground() {
  const [rootNote, setRootNote] = useState<NoteName>("C")
  const [playbackMode, setPlaybackMode] = useState<"melodic" | "harmonic">(
    "melodic"
  )
  const [lastPlayedId, setLastPlayedId] = useState<IntervalId | null>(null)

  const { playMelodic, playHarmonic } = useAudioPlayer()

  const handlePlayInterval = useCallback(
    async (intervalId: IntervalId) => {
      const { first, second, secondOctave } = buildInterval(
        rootNote,
        intervalId,
        DEFAULT_OCTAVE
      )

      setLastPlayedId(intervalId)

      if (playbackMode === "melodic") {
        await playMelodic(first, second, DEFAULT_OCTAVE, secondOctave)
      } else {
        await playHarmonic(first, second, DEFAULT_OCTAVE, secondOctave)
      }

      window.setTimeout(() => {
        setLastPlayedId((current) => (current === intervalId ? null : current))
      }, 300)
    },
    [rootNote, playbackMode, playMelodic, playHarmonic]
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="root-note">Root note</Label>
          <Select
            value={rootNote}
            onValueChange={(value) => setRootNote(value as NoteName)}
          >
            <SelectTrigger id="root-note" className="w-28">
              <SelectValue placeholder="Root" />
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

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="interval-playback">Playback</Label>
          <Select
            value={playbackMode}
            onValueChange={(value) =>
              setPlaybackMode(value as "melodic" | "harmonic")
            }
          >
            <SelectTrigger id="interval-playback" className="w-36">
              <SelectValue placeholder="Playback" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="melodic">Melodic</SelectItem>
                <SelectItem value="harmonic">Harmonic</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Choose a root note, then click any interval to hear it.
      </p>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {INTERVAL_OPTIONS.map((option) => {
          const isActive = lastPlayedId === option.id

          return (
            <Button
              key={option.id}
              type="button"
              variant="outline"
              className={cn(
                "h-auto min-h-10 py-2",
                isActive &&
                  "border-primary bg-primary/10 text-primary hover:bg-primary/15"
              )}
              title={option.label}
              onClick={() => void handlePlayInterval(option.id)}
            >
              <span className="hidden sm:inline">{option.label}</span>
              <span className="sm:hidden">{option.shortLabel}</span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}
