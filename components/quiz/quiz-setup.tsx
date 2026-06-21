"use client"

import {
  RotateCcwIcon,
  SkipForwardIcon,
  SplitSquareHorizontalIcon,
  TimerIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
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
import type { Difficulty } from "@/hooks/use-training-game"
import { MAX_SKIPS, QUIZ_TIMER_SECONDS } from "@/hooks/use-quick-quiz"

type QuizSetupProps = {
  difficulty: Difficulty
  onDifficultyChange: (value: Difficulty) => void
  onBegin: () => void
}

const lifelineItems = [
  { icon: SplitSquareHorizontalIcon, label: "50/50" },
  { icon: RotateCcwIcon, label: "Guess Twice" },
  { icon: SkipForwardIcon, label: `${MAX_SKIPS} Skips` },
] as const

export function QuizSetup({
  difficulty,
  onDifficultyChange,
  onBegin,
}: QuizSetupProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">
          <TimerIcon className="size-3" aria-hidden />
          25 rounds
        </Badge>
        <Badge variant="outline">Timed</Badge>
        <Badge variant="outline">Mixed modes</Badge>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Lifelines</p>
        <div className="flex flex-wrap gap-2">
          {lifelineItems.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-1.5 bg-muted px-3 py-2 text-xs text-muted-foreground"
            >
              <Icon className="size-3.5" aria-hidden />
              {label}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="quiz-difficulty">Difficulty</Label>
        <Select
          value={difficulty}
          onValueChange={(value) => onDifficultyChange(value as Difficulty)}
        >
          <SelectTrigger id="quiz-difficulty" className="w-full sm:w-64">
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="easy">
                Easy ({QUIZ_TIMER_SECONDS.easy}s per round)
              </SelectItem>
              <SelectItem value="medium">
                Medium ({QUIZ_TIMER_SECONDS.medium}s per round)
              </SelectItem>
              <SelectItem value="hard">
                Hard ({QUIZ_TIMER_SECONDS.hard}s per round)
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <Button type="button" size="lg" className="w-full sm:w-auto" onClick={onBegin}>
        Begin Quiz
      </Button>
    </div>
  )
}
