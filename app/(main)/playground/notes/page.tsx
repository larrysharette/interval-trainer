import type { Metadata } from "next"

import { NotePlayground } from "@/components/playground/note-playground"
import { Card, CardContent } from "@/components/ui/card"
import { pageMeta } from "@/lib/navigation"

export const metadata: Metadata = {
  title: pageMeta["/playground/notes"].title,
  description: pageMeta["/playground/notes"].description,
}

export default function NotesPlaygroundPage() {
  return (
    <Card className="shadow-sm">
      <CardContent className="pt-(--card-spacing)">
        <NotePlayground />
      </CardContent>
    </Card>
  )
}
