"use client"

import { MicIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

type MicPermissionPromptProps = {
  onEnable: () => void
  error?: string | null
}

export function MicPermissionPrompt({
  onEnable,
  error,
}: MicPermissionPromptProps) {
  return (
    <div className="flex flex-col gap-3">
      <Alert>
        <MicIcon />
        <AlertTitle>Microphone required</AlertTitle>
        <AlertDescription>
          Enable your microphone to detect pitch in real time. HTTPS is required
          in production.
        </AlertDescription>
      </Alert>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <Button type="button" onClick={onEnable}>
        <MicIcon data-icon="inline-start" />
        Enable microphone
      </Button>
    </div>
  )
}
