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
import { NOTES, type NoteName } from "@/lib/audio/notes"

type RootNoteSelectProps = {
  value: NoteName
  onChange: (value: NoteName) => void
  id?: string
}

export function RootNoteSelect({
  value,
  onChange,
  id = "root-note",
}: RootNoteSelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>Root note</Label>
      <Select
        value={value}
        onValueChange={(next) => onChange(next as NoteName)}
      >
        <SelectTrigger id={id} className="w-28">
          <SelectValue placeholder="Root note" />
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
  )
}
