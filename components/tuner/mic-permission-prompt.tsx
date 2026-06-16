"use client"

import { MicIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

type MicPermissionPromptProps = {
  onEnable: () => void
  error?: string | null
  isLoading?: boolean
  variant?: "prompt" | "denied"
}

export function MicPermissionPrompt({
  onEnable,
  error,
  isLoading = false,
  variant = "prompt",
}: MicPermissionPromptProps) {
  return (
    <div className="flex flex-col gap-3">
      <Alert variant={variant === "denied" ? "destructive" : "default"}>
        <MicIcon />
        <AlertTitle>
          {variant === "denied"
            ? "Microphone access blocked"
            : "Microphone required"}
        </AlertTitle>
        <AlertDescription>
          {variant === "denied" ? (
            <>
              Allow microphone access in your browser settings, then try again.
              Look for the mic icon in your address bar.
            </>
          ) : (
            <>
              Enable your microphone to detect pitch in real time. HTTPS is
              required in production.
            </>
          )}
        </AlertDescription>
      </Alert>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <Button type="button" onClick={onEnable} disabled={isLoading}>
        <MicIcon data-icon="inline-start" />
        {isLoading
          ? "Requesting access…"
          : variant === "denied"
            ? "Try again"
            : "Enable microphone"}
      </Button>
    </div>
  )
}
