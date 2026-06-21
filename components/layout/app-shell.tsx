"use client"

import { usePathname } from "next/navigation"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { PageHeader } from "@/components/layout/page-header"
import { SectionNav } from "@/components/layout/section-nav"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import {
  getPageMeta,
  playgroundNav,
  trainingNav,
} from "@/lib/navigation"
import { cn } from "@/lib/utils"

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const meta = getPageMeta(pathname)
  const showTrainingNav = pathname.startsWith("/training")
  const showPlaygroundNav = pathname.startsWith("/playground")

  return (
    <SidebarProvider defaultOpen>
      <AppSidebar />
      <SidebarInset className="bg-muted/30">
        <div className="flex min-h-svh flex-col">
          <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
            <PageHeader title={meta.title} description={meta.description} />
            {showTrainingNav ? (
              <SectionNav items={trainingNav} className="md:hidden" />
            ) : null}
            {showPlaygroundNav ? (
              <SectionNav items={playgroundNav} className="md:hidden" />
            ) : null}
          </header>
          <div
            className={cn(
              "mx-auto w-full max-w-3xl flex-1 px-4 py-6 lg:max-w-4xl",
              "pb-24 md:pb-6"
            )}
          >
            {children}
          </div>
        </div>
      </SidebarInset>
      <MobileNav />
    </SidebarProvider>
  )
}
