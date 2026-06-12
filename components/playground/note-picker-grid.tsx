"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { NoteName } from "@/lib/audio/notes"

type NotePickerGridProps = {
  notes: readonly NoteName[]
  selectedNote: NoteName | null
  onSelect: (note: NoteName) => void
}

export function NotePickerGrid({
  notes,
  selectedNote,
  onSelect,
}: NotePickerGridProps) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {notes.map((note) => {
        const isSelected = selectedNote === note

        return (
          <Button
            key={note}
            type="button"
            variant={isSelected ? "default" : "outline"}
            className={cn(
              "h-auto min-h-10 py-2",
              isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
            )}
            onClick={() => onSelect(note)}
          >
            {note}
          </Button>
        )
      })}
    </div>
  )
}
