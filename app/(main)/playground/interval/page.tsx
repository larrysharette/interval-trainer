import type { Metadata } from "next"

import { IntervalPlayground } from "@/components/playground/interval-playground"
import { Card, CardContent } from "@/components/ui/card"
import { pageMeta } from "@/lib/navigation"

export const metadata: Metadata = {
  title: pageMeta["/playground/interval"].title,
  description: pageMeta["/playground/interval"].description,
}

export default function IntervalPlaygroundPage() {
  return (
    <Card className="shadow-sm">
      <CardContent className="pt-(--card-spacing)">
        <IntervalPlayground />
      </CardContent>
    </Card>
  )
}
