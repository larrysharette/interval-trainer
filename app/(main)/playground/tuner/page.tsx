import type { Metadata } from "next"

import { TunerSection } from "@/components/tuner/tuner-section"
import { pageMeta } from "@/lib/navigation"

export const metadata: Metadata = {
  title: pageMeta["/playground/tuner"].title,
  description: pageMeta["/playground/tuner"].description,
}

export default function TunerPage() {
  return <TunerSection />
}
