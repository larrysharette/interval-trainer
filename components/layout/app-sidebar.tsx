"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { useIsMobile } from "@/hooks/use-mobile"
import { APP_NAME } from "@/lib/brand"
import {
  brandIcon,
  isNavActive,
  playgroundNav,
  primaryNav,
  trainingNav,
  type NavItem,
} from "@/lib/navigation"

function NavLink({
  href,
  label,
  icon: Icon,
  isActive,
  tooltip,
}: {
  href: string
  label: string
  icon: NavItem["icon"]
  isActive: boolean
  tooltip?: string
}) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={tooltip ?? label}
        className="rounded-md border-l-2 border-transparent data-[active=true]:border-primary"
      >
        <Link href={href} aria-current={isActive ? "page" : undefined}>
          <Icon />
          <span>{label}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

export function AppSidebar() {
  const pathname = usePathname()
  const isMobile = useIsMobile()
  const BrandIcon = brandIcon

  if (isMobile) {
    return null
  }

  const quizItem = primaryNav[0]

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="border-b px-2 py-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              className="rounded-md hover:bg-sidebar-accent"
            >
              <Link href="/">
                <span className="flex size-8 items-center justify-center bg-primary text-primary-foreground">
                  <BrandIcon className="size-4" aria-hidden />
                </span>
                <span className="text-base font-semibold tracking-tight">
                  {APP_NAME}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <NavLink
                href={quizItem.href}
                label={quizItem.label}
                icon={quizItem.icon}
                isActive={isNavActive(pathname, quizItem.href, quizItem.match)}
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Training</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {trainingNav.map((item) => (
                <NavLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  icon={item.icon}
                  isActive={isNavActive(pathname, item.href)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Playground</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {playgroundNav.map((item) => (
                <NavLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  icon={item.icon}
                  isActive={isNavActive(pathname, item.href)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
