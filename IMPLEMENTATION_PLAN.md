# Implementation Plan: Editor Improvements

## Overview
This plan outlines improvements to the Timeline/Level editors and Game Preview, broken into atomic commits with tests.

---

## Phase 1: Timeline-Level Editor Integration (5 commits)

### Commit 1.1: Add Unified Level-Timeline View
**Goal:** Create a combined editor view that shows level configuration alongside its timeline

**Changes:**
- Create `LevelTimelineEditor.tsx` - unified editor component
- Add tab in Level Editor to show embedded timeline
- Wire up level's timelineId to auto-load timeline

**Tests:**
- E2E: Navigate to level, see timeline section
- E2E: Create level, assign timeline, verify timeline displays
- Unit: Level-timeline binding functions
- Make sure there are no console errors, warnings, or exceptions
- Make sure the timeline editor is responsive and performs well
- Make sure that you are not deleting any existing functionality
- Make sure that you creating integration tests that cover all functionality

---

## IMPORTANT STEPS
- You are resusing components in all editor views
- You are naming variables and functions descriptively, not adding numbers to the end of them
- You are sharing code between files and components
- You are using the same data models in all editor views
- You are using the same services in all editor views
- You are using the same styles and classes in all editor views

### Commit 1.2: Timeline Events Create Real Entities
**Goal:** Ensure timeline spawn events properly create enemies with correct data

**Changes:**
- Validate spawn event data structure
- Add enemy selector in spawn event properties
- Wire TimelineExecutor to spawn real enemies from timeline events

**Tests:**
- E2E: Add spawn track, add spawn event, configure enemy, run preview
- E2E: Verify enemy appears at correct time in preview
- Unit: TimelineExecutor.executeSpawnEvent()

---

### Commit 1.3: Add Event Property Editors
**Goal:** Type-specific property panels for timeline events

**Changes:**
- Create `SpawnEventPanel.tsx` - enemy/position/count config
- Create `PatternEventPanel.tsx` - pattern selection
- Create `AudioEventPanel.tsx` - audio selection
- Create `VfxEventPanel.tsx` - VFX selection
- Wire panels to event selection in TimelineEditor

**Tests:**
- E2E: Select spawn event, see spawn properties
- E2E: Change enemy in spawn event, verify data saves
- Unit: Event data validation

---

### Commit 1.4: Timeline Preview in Level Config
**Goal:** Mini timeline visualization in level config panel

**Changes:**
- Create `TimelinePreviewStrip.tsx` - compact timeline view
- Show event markers on strip
- Add "Edit Timeline" button to open full editor

**Tests:**
- E2E: Create level with timeline, see preview strip
- E2E: Click edit, navigate to timeline editor
- Unit: TimelinePreviewStrip rendering

---

### Commit 1.5: Cascade Updates & Data Integrity
**Goal:** Maintain data integrity when timelines/levels change

**Changes:**
- Add cascade: delete timeline → clear timelineId from levels
- Add cascade: delete level → no orphan checks needed
- Add validation service for timeline-level integrity
- Show warning when timeline has no associated levels

**Tests:**
- E2E: Delete timeline, verify levels updated
- E2E: Rename timeline, verify display updates
- Unit: ValidationService.checkTimelineLevelIntegrity()

---

## Phase 2: Game Preview Integration (5 commits)

### Commit 2.1: Integrate Player Entity Fully
**Goal:** Player from PlayerEditor works in preview with all features

**Changes:**
- Load player config from PlayerService in GamePreview
- Wire player weapons to actually fire
- Wire player abilities (bomb, shield, etc.)
- Show player stats in debug panel

**Tests:**
- E2E: Configure player in PlayerEditor, run preview, verify config applies
- E2E: Fire weapon, see bullets
- E2E: Use ability, see effect
- Unit: EntityRuntime.createPlayerFromConfig()

---

### Commit 2.2: Integrate Enemy Entities Fully
**Goal:** Enemies from EnemyEditor work in preview with patterns

**Changes:**
- Load enemy configs from EnemyService in GamePreview
- Spawn enemies with correct health/speed/patterns
- Enemy patterns trigger correctly
- Enemy death spawns VFX and adds score

**Tests:**
- E2E: Configure enemy in EnemyEditor, spawn in preview
- E2E: Enemy fires pattern, bullets appear
- E2E: Kill enemy, see explosion, score increases
- Unit: EntityRuntime.createEnemyFromConfig()

---

### Commit 2.3: Integrate Boss Entities Fully
**Goal:** Bosses from BossEditor work with phases in preview

**Changes:**
- Load boss configs from BossService in GamePreview
- Boss phase transitions work (health thresholds)
- Per-phase patterns trigger correctly
- Boss defeat ends level

**Tests:**
- E2E: Configure boss in BossEditor, spawn in preview
- E2E: Damage boss, see phase transition
- E2E: Defeat boss, level ends
- Unit: EntityRuntime.createBossFromConfig()

---

### Commit 2.4: Level Playthrough Mode
**Goal:** Play through entire level from start to finish

**Changes:**
- Add "Play Level" button that starts from beginning
- Waves progress automatically based on triggers
- Timeline events fire at correct times
- Level completion detection (all waves + boss)
- Show level progress UI

**Tests:**
- E2E: Create level with waves, play through
- E2E: Waves complete in order
- E2E: Timeline events fire during playthrough
- E2E: Level completes when conditions met

---

### Commit 2.5: Debug & Testing Tools
**Goal:** Developer tools for testing levels

**Changes:**
- Add timeline scrubber to jump to any time
- Add wave skip buttons
- Add entity spawn buttons (specific enemies/bosses)
- Add collision visualization toggle
- Add pattern visualization toggle
- Show active timeline events in debug panel

**Tests:**
- E2E: Use timeline scrubber, verify game state
- E2E: Skip wave, verify progression
- E2E: Toggle debug overlays

---

## Phase 3: Quality & Polish (3 commits)

### Commit 3.1: Undo/Redo for Timeline
**Goal:** Command history for timeline editing

**Changes:**
- Extend CommandHistory for timeline operations
- Track add/remove/update for tracks, events, keyframes
- Wire Ctrl+Z/Ctrl+Y keyboard shortcuts

**Tests:**
- E2E: Make changes, undo, verify reverted
- E2E: Redo, verify reapplied
- Unit: TimelineCommand classes

---

### Commit 3.2: Data Export/Import
**Goal:** Export levels and timelines for backup/sharing

**Changes:**
- Add export button (JSON download)
- Add import button (JSON upload + validation)
- Include referenced assets (patterns, enemies, etc.)

**Tests:**
- E2E: Export level, verify JSON structure
- E2E: Import level, verify data loaded
- Unit: ExportService, ImportService

---

### Commit 3.3: Performance Optimization
**Goal:** Smooth editing with many entities

**Changes:**
- Virtualize long lists (tracks, events)
- Debounce rapid updates
- Memoize expensive computations
- Canvas optimization for many entities

**Tests:**
- E2E: Create 100 events, verify smooth scrolling
- E2E: Preview with 50 enemies, verify 60fps

---

## Testing Strategy

### E2E Tests (Playwright)
- All tests create real data through UI interactions
- No mocking of services
- Verify data persists in localStorage
- Clean up test data after each test

### Unit Tests (Vitest)
- Service functions
- Data transformations
- Validation logic
- Runtime calculations

### Test File Structure
```
tests/
├── e2e/
│   ├── level-timeline-integration.spec.ts  (Phase 1)
│   ├── preview-player.spec.ts              (Phase 2)
│   ├── preview-enemy.spec.ts               (Phase 2)
│   ├── preview-boss.spec.ts                (Phase 2)
│   ├── preview-level-playthrough.spec.ts   (Phase 2)
│   └── timeline-undo-redo.spec.ts          (Phase 3)
├── unit/
│   ├── TimelineService.test.ts
│   ├── LevelService.test.ts
│   ├── TimelineExecutor.test.ts
│   ├── EntityRuntime.test.ts
│   └── ValidationService.test.ts
└── integration/
    └── (existing tests)
```

---

## Implementation Order

1. **Commit 1.1** - Unified view (foundation)
2. **Commit 1.2** - Timeline events work (core functionality)
3. **Commit 2.1** - Player integration (playable)
4. **Commit 2.2** - Enemy integration (gameplay)
5. **Commit 2.3** - Boss integration (complete entities)
6. **Commit 1.3** - Event property editors (polish)
7. **Commit 2.4** - Level playthrough (full game loop)
8. **Commit 1.4** - Timeline preview strip (UX)
9. **Commit 2.5** - Debug tools (development)
10. **Commit 1.5** - Data integrity (reliability)
11. **Commit 3.1** - Undo/redo (productivity)
12. **Commit 3.2** - Export/import (utility)
13. **Commit 3.3** - Performance (scale)

---

## Current Status

- [x] Commit 1.1: Unified Level-Timeline View
- [x] Commit 1.2: Timeline Events Create Real Entities
- [ ] Commit 1.3: Event Property Editors
- [ ] Commit 1.4: Timeline Preview in Level Config
- [ ] Commit 1.5: Cascade Updates & Data Integrity
- [x] Commit 2.1: Player Integration
- [ ] Commit 2.2: Enemy Integration
- [ ] Commit 2.3: Boss Integration
- [ ] Commit 2.4: Level Playthrough Mode
- [ ] Commit 2.5: Debug & Testing Tools
- [ ] Commit 3.1: Undo/Redo
- [ ] Commit 3.2: Export/Import
- [ ] Commit 3.3: Performance
