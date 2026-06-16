"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { notesAscendingFromRoot, type NoteName } from "@/lib/audio/notes"

type NotePickerGridProps = {
  rootNote: NoteName
  selectedNote?: NoteName | null
  onSelect: (note: NoteName) => void
  disabledNotes?: ReadonlySet<NoteName>
  correctNote?: NoteName | null
  isRoundComplete?: boolean
  isInputLocked?: boolean
}

export function NotePickerGrid({
  rootNote,
  selectedNote = null,
  onSelect,
  disabledNotes,
  correctNote = null,
  isRoundComplete = false,
  isInputLocked = false,
}: NotePickerGridProps) {
  const notes = notesAscendingFromRoot(rootNote)

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">
        Notes ascend from {rootNote} (left to right, top to bottom). Higher
        notes are further right.
      </p>
      <div
        className={cn(
          "grid grid-cols-3 gap-2 sm:grid-cols-4",
          isInputLocked && "pointer-events-none opacity-50"
        )}
      >
        {notes.map((note) => {
          const isRoot = note === rootNote
          const isSelected = selectedNote === note
          const isWrong = disabledNotes?.has(note) ?? false
          const isCorrect = correctNote === note

          return (
            <Button
              key={note}
              type="button"
              variant={
                isWrong ? "destructive" : isSelected ? "default" : "outline"
              }
              className={cn(
                "h-auto min-h-10 py-2",
                isRoot &&
                  !isWrong &&
                  !isCorrect &&
                  "border-primary/40 bg-primary/5",
                isCorrect &&
                  "border-green-600 bg-green-600/15 text-green-700 hover:bg-green-600/20 dark:text-green-400"
              )}
              disabled={isWrong || isRoundComplete || isInputLocked}
              title={isRoot ? `${note} (root)` : note}
              onClick={() => onSelect(note)}
            >
              <span className="flex flex-col items-center gap-0.5">
                <span>{note}</span>
                {isRoot ? (
                  <span className="text-[10px] font-normal text-muted-foreground">
                    root
                  </span>
                ) : null}
              </span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}
