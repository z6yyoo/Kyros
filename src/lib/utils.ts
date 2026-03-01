import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

export function formatVolume(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`
  return `$${value.toFixed(0)}`
}

export function timeAgo(date: string | number): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export function getPlatformColor(platform: string): string {
  switch (platform) {
    case 'polymarket': return '#3b82f6'  // blue
    case 'kalshi': return '#a855f7'      // purple
    case 'opinion': return '#eab308'     // yellow
    default: return '#6b7280'
  }
}

export function getPlatformName(platform: string): string {
  switch (platform) {
    case 'polymarket': return 'Polymarket'
    case 'kalshi': return 'Kalshi'
    case 'opinion': return 'Opinion'
    default: return platform
  }
}
