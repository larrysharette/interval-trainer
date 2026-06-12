"use client"

import { useState } from "react"

import { IntervalPlayground } from "@/components/playground/interval-playground"
import { NotePlayground } from "@/components/playground/note-playground"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function PlaygroundSection() {
  const [activeSubTab, setActiveSubTab] = useState("notes")

  return (
    <Card>
      <CardHeader>
        <CardTitle>Playground</CardTitle>
        <CardDescription>
          Explore notes and intervals freely. Pick a note, hear it, and try
          singing it back.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeSubTab} onValueChange={setActiveSubTab}>
          <TabsList>
            <TabsTrigger value="notes">Notes</TabsTrigger>
            <TabsTrigger value="intervals">Intervals</TabsTrigger>
          </TabsList>
          <TabsContent value="notes" className="mt-4">
            {activeSubTab === "notes" ? <NotePlayground /> : null}
          </TabsContent>
          <TabsContent value="intervals" className="mt-4">
            {activeSubTab === "intervals" ? <IntervalPlayground /> : null}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
