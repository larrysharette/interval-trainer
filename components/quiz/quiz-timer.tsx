"use client"

import { Badge } from "@/components/ui/badge"

type QuizTimerProps = {
  seconds: number
  running: boolean
}

export function QuizTimer({ seconds, running }: QuizTimerProps) {
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  const display =
    minutes > 0
      ? `${minutes}:${secs.toString().padStart(2, "0")}`
      : `${secs}s`

  return (
    <Badge variant={running && seconds <= 10 ? "destructive" : "secondary"}>
      {display}
    </Badge>
  )
}
