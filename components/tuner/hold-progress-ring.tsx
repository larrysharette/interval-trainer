"use client"

type HoldProgressRingProps = {
  progress: number
  visible: boolean
  size?: number
}

export function HoldProgressRing({
  progress,
  visible,
  size = 120,
}: HoldProgressRingProps) {
  const strokeWidth = 8
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const clampedProgress = visible ? Math.min(1, Math.max(0, progress)) : 0
  const offset = circumference * (1 - clampedProgress)

  return (
    <div className="flex min-h-[148px] flex-col items-center justify-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={
            visible
              ? "text-primary transition-[stroke-dashoffset] duration-150 ease-linear"
              : "text-transparent"
          }
        />
      </svg>
      <p className="min-h-4 text-xs text-muted-foreground">
        {visible
          ? `Hold steady… ${Math.round(clampedProgress * 100)}%`
          : "\u00a0"}
      </p>
    </div>
  )
}
