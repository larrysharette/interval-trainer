"use client"

import Link from "next/link"

import { ThemeToggle } from "@/components/layout/theme-toggle"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { APP_NAME } from "@/lib/brand"
import { brandIcon } from "@/lib/navigation"
import { cn } from "@/lib/utils"

type PageHeaderProps = {
  title: string
  description?: string
  className?: string
}

export function PageHeader({ title, description, className }: PageHeaderProps) {
  const BrandIcon = brandIcon

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 px-4 py-4 md:px-6",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <SidebarTrigger className="mt-0.5 hidden md:inline-flex" />
        <Link
          href="/"
          className="mt-0.5 flex shrink-0 items-center gap-2 md:hidden"
        >
          <span className="flex size-8 items-center justify-center bg-primary text-primary-foreground">
            <BrandIcon className="size-4" aria-hidden />
          </span>
          <span className="text-base font-semibold tracking-tight">{APP_NAME}</span>
        </Link>
        <div className="min-w-0 flex-1 md:pl-0">
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </div>
      <ThemeToggle className="relative shrink-0" />
    </div>
  )
}
