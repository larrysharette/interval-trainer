"use client"

import { Volume2Icon } from "lucide-react"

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
import type { AutoRepeat, Difficulty } from "@/hooks/use-training-game"
import { RootNoteSelect } from "./root-note-select"
import { NoteName } from "@/lib/audio/notes"

type TrainingControlsProps = {
  autoRepeat: AutoRepeat
  difficulty: Difficulty
  onAutoRepeatChange: (value: AutoRepeat) => void
  onDifficultyChange: (value: Difficulty) => void
  onReplay: () => void
  playbackMode?: "melodic" | "harmonic"
  onPlaybackModeChange?: (value: "melodic" | "harmonic") => void
  rootNote: NoteName
  onRootNoteChange: (value: NoteName) => void
}

export function TrainingControls({
  autoRepeat,
  difficulty,
  onAutoRepeatChange,
  onDifficultyChange,
  onReplay,
  playbackMode,
  onPlaybackModeChange,
  rootNote,
  onRootNoteChange,
}: TrainingControlsProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:gap-3">
        <Button type="button" variant="outline" onClick={onReplay}>
          <Volume2Icon data-icon="inline-start" />
          Play again
        </Button>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="auto-repeat">Auto repeat</Label>
          <Select
            value={autoRepeat}
            onValueChange={(value) => onAutoRepeatChange(value as AutoRepeat)}
          >
            <SelectTrigger id="auto-repeat" className="w-36">
              <SelectValue placeholder="Auto repeat" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="off">Off</SelectItem>
                <SelectItem value="2">Every 2s</SelectItem>
                <SelectItem value="3">Every 3s</SelectItem>
                <SelectItem value="5">Every 5s</SelectItem>
                <SelectItem value="10">Every 10s</SelectItem>
                <SelectItem value="continuous">Continuous</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="difficulty">Difficulty</Label>
          <Select
            value={difficulty}
            onValueChange={(value) => onDifficultyChange(value as Difficulty)}
          >
            <SelectTrigger id="difficulty" className="w-32">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {playbackMode && onPlaybackModeChange ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="playback-mode">Playback</Label>
            <Select
              value={playbackMode}
              onValueChange={(value) =>
                onPlaybackModeChange(value as "melodic" | "harmonic")
              }
            >
              <SelectTrigger id="playback-mode" className="w-36">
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
        ) : null}

        <RootNoteSelect value={rootNote} onChange={onRootNoteChange} />
      </div>
    </div>
  )
}
