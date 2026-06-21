"use client"

import { useCallback } from "react"

import { QuizHistory } from "@/components/quiz/quiz-history"
import { QuizResults } from "@/components/quiz/quiz-results"
import { QuizRoundView } from "@/components/quiz/quiz-round"
import { QuizSetup } from "@/components/quiz/quiz-setup"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuickQuiz } from "@/hooks/use-quick-quiz"

export function QuickQuizSection() {
  const quiz = useQuickQuiz()

  const handlePlayAgain = useCallback(() => {
    quiz.resetToSetup()
  }, [quiz])

  return (
    <div className="flex flex-col gap-6">
      <Card className="shadow-sm">
        <CardContent className="flex flex-col gap-6 pt-(--card-spacing)">
          {quiz.phase === "setup" ? (
            <QuizSetup
              difficulty={quiz.difficulty}
              onDifficultyChange={quiz.setDifficulty}
              onBegin={quiz.beginQuiz}
            />
          ) : null}

          {quiz.phase === "playing" && quiz.currentRound ? (
            <QuizRoundView
              round={quiz.currentRound}
              roundNumber={quiz.roundIndex + 1}
              totalRounds={quiz.totalRounds}
              timerSeconds={quiz.timerSeconds}
              timerRunning={quiz.timerRunning}
              roundReady={quiz.roundReady}
              roundFeedback={quiz.roundFeedback}
              lastSelectedChoiceId={quiz.lastSelectedChoiceId}
              disabledChoiceIndices={quiz.disabledChoiceIndices}
              fiftyFiftyUsed={quiz.fiftyFiftyUsed}
              guessTwiceUsed={quiz.guessTwiceUsed}
              skipsUsed={quiz.summary.numberSkipsUsed}
              onStartTimer={quiz.startRoundTimer}
              onSubmitChoice={quiz.submitChoice}
              onPitchSuccess={quiz.submitPitchSuccess}
              onPitchWrong={quiz.submitPitchWrong}
              onFiftyFifty={quiz.useFiftyFifty}
              onGuessTwice={quiz.useGuessTwice}
              onSkip={quiz.useSkip}
            />
          ) : null}

          {quiz.phase === "finished" ? (
            <QuizResults summary={quiz.summary} onPlayAgain={handlePlayAgain} />
          ) : null}
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent>
          <QuizHistory key={quiz.savedResult?.id ?? "history"} />
        </CardContent>
      </Card>
    </div>
  )
}
