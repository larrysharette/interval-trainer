import type { Metadata } from "next"

import { PitchTrainingSection } from "@/components/training/pitch-training-section"
import { pageMeta } from "@/lib/navigation"

export const metadata: Metadata = {
  title: pageMeta["/training/pitch"].title,
  description: pageMeta["/training/pitch"].description,
}

export default function PitchTrainingPage() {
  return <PitchTrainingSection />
}
