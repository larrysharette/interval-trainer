"use client"

import { useState } from "react"

import { PlaygroundSection } from "@/components/playground/playground-section"
import { EarTrainingSection } from "@/components/training/ear-training-section"
import { IntervalTrainingSection } from "@/components/training/interval-training-section"
import { TunerSection } from "@/components/tuner/tuner-section"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function TrainingTabs() {
  const [activeTab, setActiveTab] = useState("ear")

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="ear">Ear Training</TabsTrigger>
        <TabsTrigger value="intervals">Interval Training</TabsTrigger>
        <TabsTrigger value="tuner">Tuner</TabsTrigger>
        <TabsTrigger value="playground">Playground</TabsTrigger>
      </TabsList>
      <TabsContent value="ear" className="mt-4">
        {activeTab === "ear" ? <EarTrainingSection /> : null}
      </TabsContent>
      <TabsContent value="intervals" className="mt-4">
        {activeTab === "intervals" ? <IntervalTrainingSection /> : null}
      </TabsContent>
      <TabsContent value="tuner" className="mt-4">
        {activeTab === "tuner" ? <TunerSection /> : null}
      </TabsContent>
      <TabsContent value="playground" className="mt-4">
        {activeTab === "playground" ? <PlaygroundSection /> : null}
      </TabsContent>
    </Tabs>
  )
}
