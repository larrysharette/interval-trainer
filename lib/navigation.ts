import type { LucideIcon } from "lucide-react"
import {
  ArrowUpDown,
  AudioLines,
  Ear,
  Mic,
  Music2,
  Piano,
  SlidersHorizontal,
  Zap,
} from "lucide-react"

import { APP_NAME } from "@/lib/brand"

export type NavItem = {
  href: string
  label: string
  icon: LucideIcon
}

export type NavMatch = "exact" | "prefix"

export type PrimaryNavItem = NavItem & {
  match: NavMatch
  prefix?: string
}

export const primaryNav: PrimaryNavItem[] = [
  { href: "/", label: "Quick Quiz", icon: Zap, match: "exact" },
  {
    href: "/training/ear",
    label: "Training",
    icon: Ear,
    match: "prefix",
    prefix: "/training",
  },
  {
    href: "/playground/notes",
    label: "Playground",
    icon: Piano,
    match: "prefix",
    prefix: "/playground",
  },
]

export const trainingNav: NavItem[] = [
  { href: "/training/ear", label: "Ear", icon: Ear },
  { href: "/training/interval", label: "Interval", icon: ArrowUpDown },
  { href: "/training/pitch", label: "Pitch", icon: Mic },
]

export const playgroundNav: NavItem[] = [
  { href: "/playground/notes", label: "Notes", icon: Music2 },
  { href: "/playground/interval", label: "Intervals", icon: ArrowUpDown },
  { href: "/playground/tuner", label: "Tuner", icon: SlidersHorizontal },
]

export type PageMeta = {
  title: string
  description?: string
}

export const pageMeta: Record<string, PageMeta> = {
  "/": {
    title: "Quick Quiz",
    description:
      "25 rounds mixing ear training, interval training, and pitch training.",
  },
  "/training/ear": {
    title: "Ear Training",
    description:
      "Identify the note you hear. The note grid is ordered from your chosen root.",
  },
  "/training/interval": {
    title: "Interval Training",
    description:
      "Identify the interval between two notes played from your chosen root.",
  },
  "/training/pitch": {
    title: "Pitch Training",
    description: "Sing the target note and hold it steady to score.",
  },
  "/playground/notes": {
    title: "Note Playground",
    description:
      "Explore notes freely. Pick a note, hear it, and try singing it back.",
  },
  "/playground/interval": {
    title: "Interval Playground",
    description: "Explore intervals freely from your chosen root note.",
  },
  "/playground/tuner": {
    title: "Tuner",
    description:
      "Real-time pitch detection with optional target note comparison.",
  },
}

export function isNavActive(
  pathname: string,
  href: string,
  match: NavMatch = "exact",
  prefix?: string
): boolean {
  if (match === "exact") {
    return pathname === href
  }

  return pathname.startsWith(prefix ?? href)
}

export function getPageMeta(pathname: string): PageMeta {
  return pageMeta[pathname] ?? { title: APP_NAME }
}

export const brandIcon = AudioLines
