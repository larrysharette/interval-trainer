import type { Metadata } from "next"

import { EarTrainingSection } from "@/components/training/ear-training-section"
import { pageMeta } from "@/lib/navigation"

export const metadata: Metadata = {
  title: pageMeta["/training/ear"].title,
  description: pageMeta["/training/ear"].description,
}

export default function EarTrainingPage() {
  return <EarTrainingSection />
}
