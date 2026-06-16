"use client"

import { MicIcon } from "lucide-react"
import type { ReactNode } from "react"

import { MicPermissionPrompt } from "@/components/tuner/mic-permission-prompt"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import type { MicAccessStatus } from "@/hooks/use-mic-access"

type MicAccessGateProps = {
  status: MicAccessStatus
  error?: string | null
  isLoading?: boolean
  onRequestAccess: () => void
  children: ReactNode
}

export function MicAccessGate({
  status,
  error = null,
  isLoading = false,
  onRequestAccess,
  children,
}: MicAccessGateProps) {
  if (status === "unsupported") {
    return (
      <Alert variant="destructive">
        <MicIcon />
        <AlertTitle>Microphone not supported</AlertTitle>
        <AlertDescription>
          This browser does not support microphone access. Use a modern browser
          over HTTPS to enable pitch detection.
        </AlertDescription>
      </Alert>
    )
  }

  if (status === "granted") {
    return <>{children}</>
  }

  return (
    <MicPermissionPrompt
      variant={status === "denied" ? "denied" : "prompt"}
      error={error}
      isLoading={isLoading || status === "requesting"}
      onEnable={onRequestAccess}
    />
  )
}
