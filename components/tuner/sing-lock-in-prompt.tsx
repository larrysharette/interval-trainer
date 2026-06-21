"use client"

import { Button } from "@/components/ui/button"
import { formatNoteLabel } from "@/lib/audio/pitch"
import type { NoteName } from "@/lib/audio/notes"

type SingLockInPromptProps = {
  detectedNote?: NoteName | null
  showDetectedNote?: boolean
  onLockIn: () => void
  onKeepSinging: () => void
}

export function SingLockInPrompt({
  detectedNote = null,
  showDetectedNote = false,
  onLockIn,
  onKeepSinging,
}: SingLockInPromptProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-none border border-border bg-muted/30 p-4">
      <p className="text-center text-sm font-medium">
        {showDetectedNote && detectedNote ? (
          <>
            Lock in{" "}
            <span className="text-foreground">
              {formatNoteLabel(detectedNote)}
            </span>
            ?
          </>
        ) : (
          "Lock in your answer?"
        )}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" onClick={onLockIn}>
          Lock in
        </Button>
        <Button type="button" variant="outline" onClick={onKeepSinging}>
          Keep singing
        </Button>
      </div>
    </div>
  )
}
