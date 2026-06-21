"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import type { NavItem } from "@/lib/navigation"
import { isNavActive } from "@/lib/navigation"
import { cn } from "@/lib/utils"

type SectionNavProps = {
  items: NavItem[]
  className?: string
}

export function SectionNav({ items, className }: SectionNavProps) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Section"
      className={cn(
        "flex gap-1 overflow-x-auto border-t px-4 pb-3 md:px-6",
        className
      )}
    >
      {items.map((item) => {
        const active = isNavActive(pathname, item.href)
        const Icon = item.icon

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              active
                ? "text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-primary motion-safe:after:transition-opacity"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4" aria-hidden />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
