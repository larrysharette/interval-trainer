import type { Metadata } from "next"

import { QuickQuizSection } from "@/components/quiz/quick-quiz-section"
import { pageMeta } from "@/lib/navigation"

export const metadata: Metadata = {
  title: pageMeta["/"].title,
  description: pageMeta["/"].description,
}

export default function Page() {
  return <QuickQuizSection />
}
