import type { Metadata } from "next"

import { IntervalTrainingSection } from "@/components/training/interval-training-section"
import { pageMeta } from "@/lib/navigation"

export const metadata: Metadata = {
  title: pageMeta["/training/interval"].title,
  description: pageMeta["/training/interval"].description,
}

export default function IntervalTrainingPage() {
  return <IntervalTrainingSection />
}
