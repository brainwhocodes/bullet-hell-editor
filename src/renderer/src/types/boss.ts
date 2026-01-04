/**
 * Boss type definitions for the bullet hell editor.
 *
 * Defines interfaces for boss configuration, phases, and attack sequences.
 * Bosses are complex enemies with multiple phases and attack patterns.
 *
 * @module types/boss
 */

import type { HitboxConfig, MovementConfig, PatternAssignment } from './enemy'
import { createDefaultHitboxConfig, createDefaultMovementConfig } from './enemy'

/**
 * Phase transition trigger types.
 */
export type PhaseTransitionTrigger = 'health' | 'time' | 'manual'

/**
 * Boss difficulty tier.
 */
export type BossTier = 'miniboss' | 'boss' | 'superboss' | 'finalboss'

/**
 * Configuration for a single boss phase.
 */
export interface BossPhaseConfig {
  /** Unique identifier for this phase */
  id: string
  /** Display name for the phase */
  name: string
  /** Phase number (1-indexed) */
  phaseNumber: number
  /** Health percentage when this phase starts (100 = full health) */
  healthThreshold: number
  /** Duration of this phase in seconds (0 = until health threshold) */
  duration: number
  /** Movement configuration during this phase */
  movement: MovementConfig
  /** Attack patterns active during this phase */
  patterns: PatternAssignment[]
  /** Whether boss is invulnerable during this phase */
  invulnerable: boolean
  /** Transition to next phase trigger */
  transitionTrigger: PhaseTransitionTrigger
  /** Visual effect on phase transition */
  transitionEffect: 'none' | 'flash' | 'shake' | 'explosion'
}

/**
 * Creates a default boss phase configuration.
 */
export function createDefaultBossPhaseConfig(id: string, phaseNumber: number): BossPhaseConfig {
  return {
    id,
    name: `Phase ${phaseNumber}`,
    phaseNumber,
    healthThreshold: phaseNumber === 1 ? 100 : Math.max(0, 100 - (phaseNumber - 1) * 25),
    duration: 0,
    movement: createDefaultMovementConfig(),
    patterns: [],
    invulnerable: false,
    transitionTrigger: 'health',
    transitionEffect: 'flash',
  }
}

/**
 * Complete boss configuration.
 */
export interface BossConfig {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Boss tier/difficulty */
  tier: BossTier
  /** Total maximum health */
  totalHealth: number
  /** Points awarded when defeated */
  scoreValue: number
  /** Sprite asset ID reference */
  spriteId: string | null
  /** Hitbox configuration */
  hitbox: HitboxConfig
  /** Array of phase configurations */
  phases: BossPhaseConfig[]
  /** Whether boss has a health bar UI */
  showHealthBar: boolean
  /** Health bar color (hex) */
  healthBarColor: string
  /** Intro sequence duration in seconds (0 = no intro) */
  introDuration: number
  /** Defeat animation duration in seconds */
  defeatDuration: number
  /** Color tint for preview (hex) */
  previewColor: string
}

/**
 * Creates a default boss configuration.
 */
export function createDefaultBossConfig(id: string): BossConfig {
  return {
    id,
    name: 'New Boss',
    tier: 'boss',
    totalHealth: 10000,
    scoreValue: 50000,
    spriteId: null,
    hitbox: createDefaultHitboxConfig(),
    phases: [createDefaultBossPhaseConfig(`${id}-phase-1`, 1)],
    showHealthBar: true,
    healthBarColor: '#f38ba8',
    introDuration: 2,
    defeatDuration: 3,
    previewColor: '#f38ba8',
  }
}

/**
 * Boss entity as stored in the database.
 */
export interface Boss {
  /** Unique identifier */
  id: string
  /** Project this boss belongs to */
  projectId: string
  /** Display name */
  name: string
  /** Full configuration data */
  config: BossConfig
  /** Creation timestamp */
  createdAt: number
  /** Last update timestamp */
  updatedAt: number
}

/**
 * Validation result for boss configuration.
 */
export interface BossValidationResult {
  /** Whether configuration is valid */
  valid: boolean
  /** List of validation errors */
  errors: string[]
  /** List of validation warnings */
  warnings: string[]
}
