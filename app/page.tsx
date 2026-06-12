import { TrainingTabs } from "@/components/training/training-tabs"

export default function Page() {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Interval Trainer
        </h1>
        <p className="text-sm text-muted-foreground">
          Practice note and interval identification with instant feedback.
        </p>
      </div>

      <TrainingTabs />
    </div>
  )
}
