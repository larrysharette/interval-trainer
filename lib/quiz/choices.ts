import { buildInterval, INTERVALS, type IntervalId } from "@/lib/audio/intervals"
import { DEFAULT_OCTAVE, DEFAULT_ROOT_NOTE, NOTES, type NoteName } from "@/lib/audio/notes"
import { noteDistance } from "@/lib/training/distance"
import { createRecentExclusionPicker } from "@/lib/training/recent-exclusion"
import type {
  EarQuizQuestion,
  IntervalQuizQuestion,
  PitchQuizQuestion,
  QuizQuestion,
  QuizRound,
  QuizRoundType,
} from "@/lib/quiz/queue"
import { buildQuizQueue } from "@/lib/quiz/queue"

const INTERVAL_IDS = INTERVALS.map((interval) => interval.id)
const notePicker = createRecentExclusionPicker(NOTES, 3)
const intervalPicker = createRecentExclusionPicker(INTERVAL_IDS, 3)

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pickDistractors<T extends string>(
  pool: readonly T[],
  correct: T,
  count: number,
  minDistance: number,
  distanceFn: (a: T, b: T) => number
): T[] {
  const candidates = pool.filter(
    (item) =>
      item !== correct && distanceFn(item, correct) >= minDistance
  )
  const shuffled = shuffle([...candidates])
  const picked: T[] = []

  for (const candidate of shuffled) {
    if (picked.length >= count) break
    const tooClose = picked.some(
      (existing) => distanceFn(existing, candidate) < minDistance
    )
    if (!tooClose) picked.push(candidate)
  }

  while (picked.length < count) {
    const remaining = pool.filter(
      (item) => item !== correct && !picked.includes(item)
    )
    if (remaining.length === 0) break
    picked.push(remaining[Math.floor(Math.random() * remaining.length)])
  }

  return picked.slice(0, count)
}

export function buildEarQuestion(): EarQuizQuestion {
  const targetNote = notePicker.pick()
  const distractors = pickDistractors(
    NOTES,
    targetNote,
    3,
    2,
    noteDistance
  )
  const choices = shuffle([targetNote, ...distractors])

  return {
    type: "ear",
    targetNote,
    choices,
  }
}

export function buildIntervalQuestion(): IntervalQuizQuestion {
  const targetIntervalId = intervalPicker.pick()
  const distractors = pickDistractors(
    INTERVAL_IDS,
    targetIntervalId,
    3,
    2,
    (a, b) => Math.abs(
      INTERVALS.find((i) => i.id === a)!.semitones -
        INTERVALS.find((i) => i.id === b)!.semitones
    )
  )
  const choices = shuffle([targetIntervalId, ...distractors])

  const { first, second, secondOctave } = buildInterval(
    DEFAULT_ROOT_NOTE,
    targetIntervalId,
    DEFAULT_OCTAVE
  )

  return {
    type: "interval",
    targetIntervalId,
    choices,
    root: DEFAULT_ROOT_NOTE,
    first,
    second,
    secondOctave,
  }
}

export function buildPitchQuestion(): PitchQuizQuestion {
  return {
    type: "pitch",
    targetNote: notePicker.pick(),
  }
}

function buildQuestionForType(type: QuizRoundType): QuizQuestion {
  switch (type) {
    case "ear":
      return buildEarQuestion()
    case "interval":
      return buildIntervalQuestion()
    case "pitch":
      return buildPitchQuestion()
  }
}

export function buildFullQuiz(): QuizRound[] {
  const types = buildQuizQueue()
  return types.map((type) => ({
    type,
    question: buildQuestionForType(type),
  }))
}

export function getIntervalLabel(id: IntervalId): string {
  return INTERVALS.find((interval) => interval.id === id)?.label ?? id
}

export function applyFiftyFifty(
  question: EarQuizQuestion | IntervalQuizQuestion
): number[] {
  const correctIndex =
    question.type === "ear"
      ? question.choices.indexOf(question.targetNote)
      : question.choices.indexOf(question.targetIntervalId)

  const wrongIndices = question.choices
    .map((_, index) => index)
    .filter((index) => index !== correctIndex)

  return shuffle(wrongIndices).slice(0, 2)
}

export type QuizChoiceOption = {
  id: string
  label: string
  disabled?: boolean
}

export function toChoiceOptions(
  question: EarQuizQuestion | IntervalQuizQuestion,
  disabledIndices?: number[]
): QuizChoiceOption[] {
  const disabled = new Set(disabledIndices ?? [])

  return question.choices.map((id, index) => {
    if (question.type === "ear") {
      return { id, label: id, disabled: disabled.has(index) }
    }

    const intervalId = question.choices[index]
    return {
      id: intervalId,
      label: getIntervalLabel(intervalId),
      disabled: disabled.has(index),
    }
  })
}
