/**
 * Centralized color theme for the Bullet Hell Editor.
 *
 * Uses the Catppuccin Mocha color palette for consistent styling
 * across all components.
 *
 * @see https://catppuccin.com/palette
 * @module theme/colors
 */

/**
 * Catppuccin Mocha color palette.
 *
 * Base colors for backgrounds:
 * - `crust` - Darkest background (modals, overlays)
 * - `mantle` - Secondary background (sidebars, panels)
 * - `base` - Primary background
 * - `surface0` - Elevated surface (cards, buttons)
 * - `surface1` - Higher elevation (hover states)
 * - `surface2` - Highest elevation
 *
 * Text colors:
 * - `text` - Primary text
 * - `subtext1` - Secondary text
 * - `subtext0` - Tertiary text
 * - `overlay2` - Quaternary text / disabled
 * - `overlay1` - Placeholder text
 * - `overlay0` - Most subtle text
 *
 * Accent colors:
 * - `blue` - Primary accent, links, selections
 * - `green` - Success states, positive values
 * - `red` - Error states, destructive actions, health
 * - `yellow` - Warnings, attention
 * - `mauve` - Special highlights
 * - `peach` - Secondary accent
 * - `teal` - Tertiary accent
 * - `sky` - Info states
 * - `pink` - Decorative
 * - `flamingo` - Decorative
 * - `rosewater` - Decorative
 * - `lavender` - Decorative
 * - `sapphire` - Decorative
 * - `maroon` - Decorative
 */
export const colors = {
  // Base colors (darkest to lightest)
  crust: '#11111b',
  mantle: '#181825',
  base: '#1e1e2e',
  surface0: '#313244',
  surface1: '#45475a',
  surface2: '#585b70',

  // Text colors (lightest to darkest)
  text: '#cdd6f4',
  subtext1: '#bac2de',
  subtext0: '#a6adc8',
  overlay2: '#9399b2',
  overlay1: '#7f849c',
  overlay0: '#6c7086',

  // Accent colors
  blue: '#89b4fa',
  green: '#a6e3a1',
  red: '#f38ba8',
  yellow: '#f9e2af',
  mauve: '#cba6f7',
  peach: '#fab387',
  teal: '#94e2d5',
  sky: '#89dceb',
  pink: '#f5c2e7',
  flamingo: '#f2cdcd',
  rosewater: '#f5e0dc',
  lavender: '#b4befe',
  sapphire: '#74c7ec',
  maroon: '#eba0ac',
} as const

/**
 * Semantic color aliases for common use cases.
 * Maps meaningful names to palette colors.
 */
export const semanticColors = {
  // Backgrounds
  bgPrimary: colors.base,
  bgSecondary: colors.mantle,
  bgTertiary: colors.crust,
  bgElevated: colors.surface0,
  bgHover: colors.surface1,
  bgActive: colors.surface2,

  // Text
  textPrimary: colors.text,
  textSecondary: colors.subtext0,
  textMuted: colors.overlay0,
  textDisabled: colors.overlay1,

  // Borders
  border: colors.surface0,
  borderHover: colors.surface1,
  borderFocus: colors.blue,

  // States
  primary: colors.blue,
  success: colors.green,
  error: colors.red,
  warning: colors.yellow,
  info: colors.sky,

  // Interactive
  link: colors.blue,
  linkHover: colors.sapphire,
  selection: colors.blue,
  focus: colors.blue,
} as const

/**
 * Color type for TypeScript inference.
 */
export type ColorKey = keyof typeof colors
export type SemanticColorKey = keyof typeof semanticColors

/**
 * Helper function to get a color with optional opacity.
 *
 * @param color - Hex color value
 * @param opacity - Opacity value from 0 to 1
 * @returns RGBA color string
 *
 * @example
 * ```ts
 * withOpacity(colors.blue, 0.5) // 'rgba(137, 180, 250, 0.5)'
 * ```
 */
export function withOpacity(color: string, opacity: number): string {
  const hex = color.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}

/**
 * Default export for convenient importing.
 */
export default colors
