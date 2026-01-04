# Bullet Hell Game Editor - Commit Plan

## Overview
This document breaks down the PRD into incremental commits. Each commit must:
- Pass all unit, integration, and e2e tests before merging
- Include proper HTML IDs for test selection (`data-testid` attributes)
- Use real UI interactions for test data creation (no mocking data)
- Build on previous commits incrementally

---

## Phase 1: Foundation

### Commit 1.1: Electron App Scaffold
**Scope:**
- Initialize Electron + Vite + React/TypeScript project
- Basic window management (min/max/close)
- Application menu structure
- IPC bridge setup

**Files:**
- `package.json`, `electron/main.ts`, `electron/preload.ts`
- `src/App.tsx`, `src/main.tsx`
- `electron-builder.config.js`

**Tests:**
- Unit: IPC bridge functions
- Integration: Window lifecycle
- E2E: App launches and shows main window

---

### Commit 1.2: SQLite + Kysely Database Setup
**Scope:**
- SQLite database initialization
- Kysely configuration and migrations system
- Database connection management
- Base schema for projects table

**Schema:**
```sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

**Files:**
- `src/database/connection.ts`
- `src/database/migrations/001_initial.ts`
- `src/database/schema.ts`
- `src/database/kysely.ts`

**Tests:**
- Unit: Migration runner, connection management
- Integration: Database CRUD operations
- E2E: Database persists across app restarts

---

### Commit 1.3: Project Management - Create & Open
**Scope:**
- Home screen with project list
- "New Project" dialog with name and location picker
- Project creation writes to filesystem + database
- Project open/load functionality
- Recent projects list

**UI Elements (with test IDs):**
- `data-testid="home-screen"`
- `data-testid="new-project-button"`
- `data-testid="project-name-input"`
- `data-testid="project-location-input"`
- `data-testid="create-project-submit"`
- `data-testid="project-list"`
- `data-testid="project-item-{id}"`

**Files:**
- `src/pages/Home.tsx`
- `src/components/NewProjectDialog.tsx`
- `src/services/ProjectService.ts`
- `src/database/repositories/ProjectRepository.ts`

**Tests:**
- Unit: ProjectService methods
- Integration: Project creation flow (UI → DB → filesystem)
- E2E: Create project, close app, reopen, see project in list

---

### Commit 1.4: Project Workspace Shell
**Scope:**
- Main editor workspace layout (sidebar, panels, viewport)
- Tab system for open editors
- Project context provider
- Navigation between editors
- Project settings page

**UI Elements:**
- `data-testid="workspace"`
- `data-testid="sidebar"`
- `data-testid="sidebar-nav-{section}"`
- `data-testid="editor-tabs"`
- `data-testid="editor-tab-{id}"`
- `data-testid="viewport"`
- `data-testid="properties-panel"`

**Files:**
- `src/pages/Workspace.tsx`
- `src/components/Sidebar.tsx`
- `src/components/EditorTabs.tsx`
- `src/components/PropertiesPanel.tsx`
- `src/context/ProjectContext.tsx`

**Tests:**
- Unit: Tab management, navigation state
- Integration: Navigate between sections
- E2E: Open project → see workspace → navigate sections

---

## Phase 2: Asset Management & Core Data

### Commit 2.1: Asset Manager - Import & Storage
**Scope:**
- Asset database schema (sprites, audio, shaders)
- File import dialog (drag-drop + file picker)
- Asset storage in project folder structure
- Asset metadata extraction

**Schema:**
```sql
CREATE TABLE assets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- sprite, audio, shader
  path TEXT NOT NULL,
  metadata TEXT, -- JSON
  tags TEXT, -- JSON array
  created_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

**UI Elements:**
- `data-testid="asset-manager"`
- `data-testid="asset-import-button"`
- `data-testid="asset-drop-zone"`
- `data-testid="asset-grid"`
- `data-testid="asset-item-{id}"`
- `data-testid="asset-search-input"`

**Tests:**
- Unit: Metadata extraction, file type detection
- Integration: Import file → stored in DB and filesystem
- E2E: Import sprite, search for it, see in grid

---

### Commit 2.2: Asset Manager - Tagging & Search
**Scope:**
- Tag creation and assignment
- Full-text search across assets
- Filter by type, tags
- Asset preview panel
- Usage graph (where is asset used)

**UI Elements:**
- `data-testid="asset-tag-input"`
- `data-testid="asset-tag-{name}"`
- `data-testid="asset-filter-type-{type}"`
- `data-testid="asset-preview-panel"`
- `data-testid="asset-usage-list"`

**Tests:**
- Unit: Search algorithm, tag matching
- Integration: Tag asset → find via search
- E2E: Import assets, tag them, filter by tags

---

### Commit 2.3: Undo/Redo System
**Scope:**
- Command pattern implementation
- Undo/redo stack per editor
- Keyboard shortcuts (Cmd/Ctrl+Z, Cmd/Ctrl+Shift+Z)
- Visual indicator of undo state

**Files:**
- `src/systems/CommandHistory.ts`
- `src/systems/commands/BaseCommand.ts`
- `src/hooks/useCommandHistory.ts`

**UI Elements:**
- `data-testid="undo-button"`
- `data-testid="redo-button"`
- `data-testid="history-panel"`

**Tests:**
- Unit: Command stack operations
- Integration: Execute command → undo → redo
- E2E: Make changes, undo multiple times, redo

---

### Commit 2.4: Autosave & Crash Recovery
**Scope:**
- Periodic autosave (configurable interval)
- Crash recovery detection on startup
- Recovery dialog with options
- Dirty state tracking

**Files:**
- `src/systems/AutosaveService.ts`
- `src/systems/CrashRecovery.ts`
- `src/components/RecoveryDialog.tsx`

**UI Elements:**
- `data-testid="autosave-indicator"`
- `data-testid="recovery-dialog"`
- `data-testid="recovery-restore-button"`
- `data-testid="recovery-discard-button"`

**Tests:**
- Unit: Autosave timing, dirty detection
- Integration: Make changes → autosave triggers
- E2E: Simulate crash → recovery on restart

---

## Phase 3: Bullet Pattern Editor

### Commit 3.1: Pattern Editor - Base Structure
**Scope:**
- Pattern database schema
- Pattern list view
- Create/rename/delete patterns
- Pattern editor canvas (empty)

**Schema:**
```sql
CREATE TABLE patterns (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON pattern definition
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

**UI Elements:**
- `data-testid="pattern-editor"`
- `data-testid="pattern-list"`
- `data-testid="pattern-item-{id}"`
- `data-testid="pattern-create-button"`
- `data-testid="pattern-name-input"`
- `data-testid="pattern-canvas"`

**Tests:**
- Unit: Pattern CRUD operations
- Integration: Create pattern → appears in list
- E2E: Create, rename, delete pattern

---

### Commit 3.2: Pattern Editor - Emission Primitives
**Scope:**
- Radial emitter configuration
- Arc emitter configuration
- Aimed emitter (toward player)
- Ring emitter
- Spiral emitter
- Property panels for each type

**UI Elements:**
- `data-testid="emitter-type-select"`
- `data-testid="emitter-radial-config"`
- `data-testid="emitter-arc-config"`
- `data-testid="emitter-aimed-config"`
- `data-testid="emitter-bullet-count-input"`
- `data-testid="emitter-spread-input"`
- `data-testid="emitter-rate-input"`

**Tests:**
- Unit: Emitter calculations (angles, positions)
- Integration: Change emitter type → config panel updates
- E2E: Configure radial emitter with 8 bullets

---

### Commit 3.3: Pattern Editor - Motion & Curves
**Scope:**
- Velocity configuration
- Acceleration configuration
- Angular velocity
- Bezier curve editor
- Parametric motion paths

**UI Elements:**
- `data-testid="motion-velocity-x"`
- `data-testid="motion-velocity-y"`
- `data-testid="motion-acceleration-x"`
- `data-testid="motion-acceleration-y"`
- `data-testid="motion-angular-velocity"`
- `data-testid="curve-editor"`
- `data-testid="curve-control-point-{index}"`

**Tests:**
- Unit: Motion calculations, curve interpolation
- Integration: Edit curve → motion preview updates
- E2E: Create pattern with curved bullet paths

---

### Commit 3.4: Pattern Editor - Symmetry & Variance
**Scope:**
- N-way symmetry option
- Mirror axis configuration
- Seeded randomness for variance
- Variance controls (spread, speed, angle)

**UI Elements:**
- `data-testid="symmetry-enabled-toggle"`
- `data-testid="symmetry-count-input"`
- `data-testid="mirror-enabled-toggle"`
- `data-testid="mirror-axis-select"`
- `data-testid="variance-seed-input"`
- `data-testid="variance-spread-input"`
- `data-testid="variance-speed-input"`

**Tests:**
- Unit: Symmetry calculations, seeded RNG
- Integration: Enable symmetry → bullets mirror correctly
- E2E: Create symmetrical 8-way pattern with variance

---

### Commit 3.5: Pattern Editor - Preview Simulation
**Scope:**
- Three.js preview canvas
- Play/pause/reset controls
- Speed control (slow-mo, fast-forward)
- Frame stepping
- Deterministic simulation

**UI Elements:**
- `data-testid="preview-canvas"`
- `data-testid="preview-play-button"`
- `data-testid="preview-pause-button"`
- `data-testid="preview-reset-button"`
- `data-testid="preview-speed-slider"`
- `data-testid="preview-step-button"`
- `data-testid="preview-frame-counter"`

**Tests:**
- Unit: Simulation step calculations
- Integration: Play → bullets move → pause → bullets stop
- E2E: Run simulation, verify deterministic output

---

### Commit 3.6: Pattern Library & Reuse
**Scope:**
- Save pattern to library
- Import from library
- Pattern variants (override-based)
- Pattern search and filtering

**UI Elements:**
- `data-testid="pattern-library-button"`
- `data-testid="pattern-library-panel"`
- `data-testid="pattern-library-item-{id}"`
- `data-testid="pattern-save-to-library"`
- `data-testid="pattern-create-variant"`

**Tests:**
- Unit: Variant override merging
- Integration: Save to library → available in other patterns
- E2E: Create pattern, save to library, create variant

---

## Phase 4: Enemy Editor

### Commit 4.1: Enemy Editor - Base Structure
**Scope:**
- Enemy database schema
- Enemy list view
- Create/rename/delete enemies
- Basic stats panel (HP, speed)

**Schema:**
```sql
CREATE TABLE enemies (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON enemy definition
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

**UI Elements:**
- `data-testid="enemy-editor"`
- `data-testid="enemy-list"`
- `data-testid="enemy-item-{id}"`
- `data-testid="enemy-create-button"`
- `data-testid="enemy-hp-input"`
- `data-testid="enemy-speed-input"`

**Tests:**
- Unit: Enemy CRUD operations
- Integration: Create enemy → configure stats
- E2E: Create enemy with HP and speed

---

### Commit 4.2: Enemy Editor - Hitbox & Movement
**Scope:**
- Hitbox shape editor (circle, rectangle)
- Hitbox size configuration
- Movement path editor (node-based)
- Movement preview

**UI Elements:**
- `data-testid="hitbox-shape-select"`
- `data-testid="hitbox-radius-input"`
- `data-testid="hitbox-width-input"`
- `data-testid="hitbox-height-input"`
- `data-testid="movement-path-editor"`
- `data-testid="movement-node-{index}"`
- `data-testid="movement-preview-button"`

**Tests:**
- Unit: Hitbox calculations, path interpolation
- Integration: Edit path → preview updates
- E2E: Create enemy with circular hitbox and movement path

---

### Commit 4.3: Enemy Editor - Pattern Slots & Phases
**Scope:**
- Pattern slot assignment
- Pattern timing configuration
- Phase system (HP-based triggers)
- Phase-specific patterns

**UI Elements:**
- `data-testid="pattern-slots-panel"`
- `data-testid="pattern-slot-{index}"`
- `data-testid="pattern-slot-add"`
- `data-testid="pattern-slot-pattern-select"`
- `data-testid="phase-list"`
- `data-testid="phase-item-{index}"`
- `data-testid="phase-hp-threshold"`

**Tests:**
- Unit: Phase trigger calculations
- Integration: Assign pattern to slot → appears in preview
- E2E: Create enemy with 2 phases, different patterns each

---

### Commit 4.4: Enemy Editor - Drop Tables
**Scope:**
- Drop table configuration
- Drop probability settings
- Drop item selection (power-ups, points)
- Conditional drops (phase, HP)

**UI Elements:**
- `data-testid="drop-table-panel"`
- `data-testid="drop-table-row-{index}"`
- `data-testid="drop-item-select"`
- `data-testid="drop-probability-input"`
- `data-testid="drop-condition-select"`
- `data-testid="drop-add-button"`

**Tests:**
- Unit: Drop probability calculations
- Integration: Configure drops → preview shows drop
- E2E: Create enemy with conditional drops

---

## Phase 5: Boss Editor

### Commit 5.1: Boss Editor - Base Structure
**Scope:**
- Boss database schema (extends enemy)
- Boss list view
- Create/rename/delete bosses
- Boss-specific properties

**Schema:**
```sql
CREATE TABLE bosses (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON boss definition
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

**UI Elements:**
- `data-testid="boss-editor"`
- `data-testid="boss-list"`
- `data-testid="boss-item-{id}"`
- `data-testid="boss-create-button"`
- `data-testid="boss-name-input"`

**Tests:**
- Unit: Boss CRUD operations
- Integration: Create boss → appears in list
- E2E: Create and configure boss

---

### Commit 5.2: Boss Editor - Phase Timeline
**Scope:**
- Nested phase timeline view
- Phase creation and ordering
- Phase duration/HP threshold triggers
- Phase transitions

**UI Elements:**
- `data-testid="boss-phase-timeline"`
- `data-testid="boss-phase-{index}"`
- `data-testid="boss-phase-add"`
- `data-testid="boss-phase-trigger-type"`
- `data-testid="boss-phase-trigger-value"`
- `data-testid="boss-phase-duration"`

**Tests:**
- Unit: Phase ordering, trigger calculations
- Integration: Add phases → timeline updates
- E2E: Create boss with 3 phases (HP triggers)

---

### Commit 5.3: Boss Editor - Per-Phase Configuration
**Scope:**
- Per-phase pattern assignment
- Per-phase movement configuration
- Per-phase VFX hooks
- Per-phase music stingers
- Per-phase drops

**UI Elements:**
- `data-testid="phase-patterns-panel"`
- `data-testid="phase-movement-panel"`
- `data-testid="phase-vfx-panel"`
- `data-testid="phase-music-panel"`
- `data-testid="phase-drops-panel"`
- `data-testid="phase-config-tab-{name}"`

**Tests:**
- Unit: Phase config merging
- Integration: Configure phase → preview reflects changes
- E2E: Configure all aspects of a boss phase

---

### Commit 5.4: Boss Editor - Phase Loop Preview
**Scope:**
- Full boss fight preview
- Phase transition visualization
- Loopable preview for testing
- HP bar simulation

**UI Elements:**
- `data-testid="boss-preview-canvas"`
- `data-testid="boss-preview-hp-bar"`
- `data-testid="boss-preview-phase-indicator"`
- `data-testid="boss-preview-loop-toggle"`
- `data-testid="boss-preview-skip-phase"`

**Tests:**
- Unit: Phase transition logic
- Integration: Preview cycles through phases correctly
- E2E: Preview boss, see all phases transition

---

## Phase 6: Player Editor

### Commit 6.1: Player Editor - Movement & Hitbox
**Scope:**
- Player database schema
- Movement speed configuration
- Focus mode (slow movement)
- Hitbox configuration

**Schema:**
```sql
CREATE TABLE players (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON player definition
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

**UI Elements:**
- `data-testid="player-editor"`
- `data-testid="player-list"`
- `data-testid="player-speed-input"`
- `data-testid="player-focus-speed-input"`
- `data-testid="player-hitbox-radius"`

**Tests:**
- Unit: Movement calculations
- Integration: Configure speed → preview reflects
- E2E: Create player with focus mode

---

### Commit 6.2: Player Editor - Shot Patterns
**Scope:**
- Primary shot pattern configuration
- Focus shot pattern configuration
- Shot pattern visual editor
- Shot power scaling

**UI Elements:**
- `data-testid="player-shot-primary"`
- `data-testid="player-shot-focus"`
- `data-testid="player-shot-pattern-select"`
- `data-testid="player-shot-power-scale"`
- `data-testid="player-shot-preview"`

**Tests:**
- Unit: Shot pattern calculations
- Integration: Select pattern → preview shows shots
- E2E: Configure primary and focus shot patterns

---

### Commit 6.3: Player Editor - Bombs & Specials
**Scope:**
- Bomb pattern configuration
- Special ability configuration
- Bomb VFX selection
- Invincibility frames

**UI Elements:**
- `data-testid="player-bomb-pattern"`
- `data-testid="player-bomb-vfx"`
- `data-testid="player-bomb-duration"`
- `data-testid="player-iframes-input"`
- `data-testid="player-bomb-preview"`

**Tests:**
- Unit: Bomb timing calculations
- Integration: Configure bomb → preview shows effect
- E2E: Configure bomb with VFX and iframes

---

### Commit 6.4: Player Editor - Lives, Bombs, Grazing
**Scope:**
- Lives configuration
- Starting bomb count
- Grazing rules (distance, points)
- Power scaling configuration

**UI Elements:**
- `data-testid="player-lives-input"`
- `data-testid="player-bombs-input"`
- `data-testid="player-graze-distance"`
- `data-testid="player-graze-points"`
- `data-testid="player-power-levels"`

**Tests:**
- Unit: Grazing calculations, power scaling
- Integration: Configure grazing → reflected in preview
- E2E: Full player configuration with all systems

---

## Phase 7: Power-Up Editor

### Commit 7.1: Power-Up Editor - Base & Modifiers
**Scope:**
- Power-up database schema
- Power-up list view
- Stat modifier configuration
- Duration and stacking rules

**Schema:**
```sql
CREATE TABLE powerups (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON powerup definition
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

**UI Elements:**
- `data-testid="powerup-editor"`
- `data-testid="powerup-list"`
- `data-testid="powerup-create-button"`
- `data-testid="powerup-modifier-{stat}"`
- `data-testid="powerup-duration-input"`
- `data-testid="powerup-stacking-select"`

**Tests:**
- Unit: Modifier calculations, stacking logic
- Integration: Configure power-up → preview shows effect
- E2E: Create power-up with modifiers and duration

---

### Commit 7.2: Power-Up Editor - Visuals & Audio
**Scope:**
- Visual hook configuration
- Audio hook configuration
- Pickup animation
- Active effect visualization

**UI Elements:**
- `data-testid="powerup-visual-select"`
- `data-testid="powerup-audio-select"`
- `data-testid="powerup-pickup-anim"`
- `data-testid="powerup-active-vfx"`
- `data-testid="powerup-preview"`

**Tests:**
- Unit: Hook resolution
- Integration: Assign visual → preview shows
- E2E: Configure power-up with full audio/visual

---

## Phase 8: VFX & Shader Editor

### Commit 8.1: VFX Editor - Base Structure
**Scope:**
- VFX database schema
- VFX list view
- VFX categories (bullets, trails, explosions, telegraphs)
- Basic VFX properties

**Schema:**
```sql
CREATE TABLE vfx (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON VFX definition
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

**UI Elements:**
- `data-testid="vfx-editor"`
- `data-testid="vfx-list"`
- `data-testid="vfx-category-filter"`
- `data-testid="vfx-create-button"`
- `data-testid="vfx-item-{id}"`

**Tests:**
- Unit: VFX CRUD operations
- Integration: Create VFX → appears in list
- E2E: Create VFX in each category

---

### Commit 8.2: VFX Editor - Particle Emitters
**Scope:**
- Particle emitter configuration
- Emission shape, rate, lifetime
- Particle motion (velocity, gravity)
- Color and size over lifetime

**UI Elements:**
- `data-testid="particle-emitter-shape"`
- `data-testid="particle-rate-input"`
- `data-testid="particle-lifetime-input"`
- `data-testid="particle-velocity-input"`
- `data-testid="particle-gravity-input"`
- `data-testid="particle-color-gradient"`
- `data-testid="particle-size-curve"`

**Tests:**
- Unit: Particle simulation calculations
- Integration: Configure emitter → preview shows particles
- E2E: Create explosion particle effect

---

### Commit 8.3: VFX Editor - Layered Stacks
**Scope:**
- VFX stack composition
- Layer ordering
- Layer blend modes
- Stack preview

**UI Elements:**
- `data-testid="vfx-stack-panel"`
- `data-testid="vfx-layer-{index}"`
- `data-testid="vfx-layer-add"`
- `data-testid="vfx-layer-blend-mode"`
- `data-testid="vfx-layer-order-up"`
- `data-testid="vfx-layer-order-down"`

**Tests:**
- Unit: Layer composition, blend calculations
- Integration: Add layers → preview shows composite
- E2E: Create multi-layer VFX stack

---

### Commit 8.4: Shader Editor - Node Graph
**Scope:**
- Node-based shader graph editor
- Basic nodes (color, math, UV)
- Node connections
- Output node

**UI Elements:**
- `data-testid="shader-editor"`
- `data-testid="shader-canvas"`
- `data-testid="shader-node-{id}"`
- `data-testid="shader-node-add-menu"`
- `data-testid="shader-connection-{id}"`
- `data-testid="shader-output-node"`

**Tests:**
- Unit: Node graph evaluation
- Integration: Connect nodes → shader updates
- E2E: Create simple color shader

---

### Commit 8.5: Shader Editor - Advanced Nodes
**Scope:**
- Texture sampling nodes
- Noise generation nodes
- Animation/time nodes
- Custom GLSL node

**UI Elements:**
- `data-testid="shader-node-texture"`
- `data-testid="shader-node-noise"`
- `data-testid="shader-node-time"`
- `data-testid="shader-node-custom-glsl"`
- `data-testid="shader-glsl-input"`

**Tests:**
- Unit: Node type calculations
- Integration: Add noise node → preview shows noise
- E2E: Create animated shader with time node

---

### Commit 8.6: Shader Editor - Compilation & Preview
**Scope:**
- GLSL shader compilation
- Engine-agnostic shader description output
- Real-time preview with bullets
- Error display

**UI Elements:**
- `data-testid="shader-compile-button"`
- `data-testid="shader-preview-canvas"`
- `data-testid="shader-error-panel"`
- `data-testid="shader-export-button"`

**Tests:**
- Unit: GLSL generation, error parsing
- Integration: Compile shader → see in preview
- E2E: Create shader, compile, preview with bullets

---

## Phase 9: Audio & Music Editor

### Commit 9.1: Audio Editor - Music Timeline
**Scope:**
- Audio database schema
- Music track assignment (stage loop, boss intro, etc.)
- Timeline visualization
- Playback controls

**Schema:**
```sql
CREATE TABLE audio_configs (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON audio config
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

**UI Elements:**
- `data-testid="audio-editor"`
- `data-testid="audio-timeline"`
- `data-testid="audio-track-stage-loop"`
- `data-testid="audio-track-boss-intro"`
- `data-testid="audio-track-boss-loop"`
- `data-testid="audio-track-clear-fanfare"`
- `data-testid="audio-playback-controls"`

**Tests:**
- Unit: Audio timeline calculations
- Integration: Assign track → appears in timeline
- E2E: Configure full music timeline

---

### Commit 9.2: Audio Editor - Crossfade & Ducking
**Scope:**
- Crossfade configuration between tracks
- Audio ducking rules
- Phase stinger configuration
- Volume curves

**UI Elements:**
- `data-testid="audio-crossfade-duration"`
- `data-testid="audio-ducking-panel"`
- `data-testid="audio-ducking-amount"`
- `data-testid="audio-stinger-list"`
- `data-testid="audio-stinger-{index}"`
- `data-testid="audio-volume-curve"`

**Tests:**
- Unit: Crossfade calculations, ducking logic
- Integration: Configure crossfade → preview transitions
- E2E: Setup crossfade between stage and boss music

---

### Commit 9.3: Audio Editor - SFX Event Mapping
**Scope:**
- SFX event list
- Event to sound mapping
- Variation configuration
- Priority and overlap rules

**UI Elements:**
- `data-testid="sfx-event-list"`
- `data-testid="sfx-event-{name}"`
- `data-testid="sfx-sound-select"`
- `data-testid="sfx-variation-list"`
- `data-testid="sfx-priority-input"`
- `data-testid="sfx-overlap-mode"`

**Tests:**
- Unit: Event mapping, priority sorting
- Integration: Map event → plays on trigger
- E2E: Configure shoot and explosion SFX

---

## Phase 10: Level Editor

### Commit 10.1: Level Editor - Timeline Base
**Scope:**
- Level database schema
- Multi-track timeline view
- Track types (enemies, events, audio)
- Timeline scrubbing

**Schema:**
```sql
CREATE TABLE levels (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON level definition
  difficulty TEXT DEFAULT 'base',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

**UI Elements:**
- `data-testid="level-editor"`
- `data-testid="level-timeline"`
- `data-testid="level-track-{type}"`
- `data-testid="level-scrubber"`
- `data-testid="level-time-display"`
- `data-testid="level-zoom-controls"`

**Tests:**
- Unit: Timeline calculations
- Integration: Scrub timeline → updates preview
- E2E: Create level with timeline

---

### Commit 10.2: Level Editor - Enemy Spawn Events
**Scope:**
- Enemy spawn event creation
- Spawn position configuration
- Formation spawning
- Spawn timing

**UI Elements:**
- `data-testid="spawn-event-add"`
- `data-testid="spawn-event-{id}"`
- `data-testid="spawn-enemy-select"`
- `data-testid="spawn-position-x"`
- `data-testid="spawn-position-y"`
- `data-testid="spawn-formation-select"`
- `data-testid="spawn-formation-count"`

**Tests:**
- Unit: Formation calculations
- Integration: Add spawn event → appears on timeline
- E2E: Create wave of enemies in formation

---

### Commit 10.3: Level Editor - Boss & Power-Up Events
**Scope:**
- Boss trigger events
- Power-up spawn events
- Event timing configuration
- Event conditions

**UI Elements:**
- `data-testid="boss-event-add"`
- `data-testid="boss-event-{id}"`
- `data-testid="boss-select"`
- `data-testid="powerup-event-add"`
- `data-testid="powerup-event-{id}"`
- `data-testid="powerup-select"`
- `data-testid="event-condition-panel"`

**Tests:**
- Unit: Event condition evaluation
- Integration: Add boss event → appears on timeline
- E2E: Configure boss trigger at timeline point

---

### Commit 10.4: Level Editor - Audio & Camera Events
**Scope:**
- Music change events
- SFX trigger events
- Camera metadata (zoom, shake)
- Event synchronization

**UI Elements:**
- `data-testid="music-event-add"`
- `data-testid="music-event-{id}"`
- `data-testid="music-track-select"`
- `data-testid="camera-event-add"`
- `data-testid="camera-zoom-input"`
- `data-testid="camera-shake-input"`

**Tests:**
- Unit: Event synchronization logic
- Integration: Add music event → audio changes at point
- E2E: Sync music change with boss spawn

---

### Commit 10.5: Level Editor - Difficulty Variants
**Scope:**
- Difficulty toggle in editor
- Diff override system
- Per-difficulty preview
- Difficulty comparison view

**UI Elements:**
- `data-testid="difficulty-select"`
- `data-testid="difficulty-easy"`
- `data-testid="difficulty-normal"`
- `data-testid="difficulty-hard"`
- `data-testid="difficulty-override-panel"`
- `data-testid="difficulty-compare-toggle"`

**Tests:**
- Unit: Override merging logic
- Integration: Toggle difficulty → timeline reflects changes
- E2E: Create level with easy/hard variants

---

## Phase 11: Micro Engine (Preview Runtime)

### Commit 11.1: Micro Engine - Core Simulation
**Scope:**
- Fixed timestep simulation loop
- Entity management
- Collision detection system
- Game state management

**Files:**
- `src/engine/Simulation.ts`
- `src/engine/EntityManager.ts`
- `src/engine/CollisionSystem.ts`
- `src/engine/GameState.ts`

**UI Elements:**
- `data-testid="engine-preview"`
- `data-testid="engine-simulation-time"`

**Tests:**
- Unit: Timestep consistency, collision detection
- Integration: Entities interact correctly
- E2E: Run simulation with bullets and player

---

### Commit 11.2: Micro Engine - Rendering
**Scope:**
- Three.js renderer setup
- Sprite rendering
- VFX rendering
- Shader graph evaluation

**Files:**
- `src/engine/Renderer.ts`
- `src/engine/SpriteRenderer.ts`
- `src/engine/VFXRenderer.ts`
- `src/engine/ShaderEvaluator.ts`

**Tests:**
- Unit: Render queue, sprite batching
- Integration: Entities render correctly
- E2E: Visual preview matches data

---

### Commit 11.3: Micro Engine - Audio Playback
**Scope:**
- Audio context management
- Music playback with crossfade
- SFX playback with pooling
- Volume control

**Files:**
- `src/engine/AudioManager.ts`
- `src/engine/MusicPlayer.ts`
- `src/engine/SFXPlayer.ts`

**Tests:**
- Unit: Audio scheduling, crossfade
- Integration: Music transitions work
- E2E: Audio plays during preview

---

### Commit 11.4: Micro Engine - Input Handling
**Scope:**
- Keyboard input capture
- Gamepad support
- Input buffering
- Focus mode detection

**Files:**
- `src/engine/InputManager.ts`
- `src/engine/GamepadHandler.ts`

**UI Elements:**
- `data-testid="input-overlay"`
- `data-testid="input-indicator-{key}"`

**Tests:**
- Unit: Input buffering, state tracking
- Integration: Input moves player
- E2E: Play preview with keyboard

---

### Commit 11.5: Micro Engine - Timeline Execution
**Scope:**
- Level timeline executor
- Event triggering system
- Boss phase execution
- Difficulty modifier application

**Files:**
- `src/engine/TimelineExecutor.ts`
- `src/engine/EventTrigger.ts`
- `src/engine/BossController.ts`

**Tests:**
- Unit: Event timing accuracy
- Integration: Events trigger at correct times
- E2E: Play through level timeline

---

### Commit 11.6: Debug Overlays
**Scope:**
- Hitbox visualization toggle
- Bullet density heatmaps
- Timeline markers overlay
- Performance counters

**UI Elements:**
- `data-testid="debug-hitboxes-toggle"`
- `data-testid="debug-heatmap-toggle"`
- `data-testid="debug-timeline-toggle"`
- `data-testid="debug-fps-counter"`
- `data-testid="debug-bullet-count"`
- `data-testid="debug-overlay"`

**Tests:**
- Unit: Heatmap calculations
- Integration: Toggle overlay → visible in preview
- E2E: Enable all debug overlays

---

### Commit 11.7: Replay System
**Scope:**
- Input recording system
- Seeded randomness capture
- Replay playback
- Replay file save/load

**Files:**
- `src/engine/ReplayRecorder.ts`
- `src/engine/ReplayPlayer.ts`
- `src/engine/SeededRNG.ts`

**UI Elements:**
- `data-testid="replay-record-button"`
- `data-testid="replay-play-button"`
- `data-testid="replay-save-button"`
- `data-testid="replay-load-button"`
- `data-testid="replay-timeline"`

**Tests:**
- Unit: RNG determinism, input serialization
- Integration: Record and replay matches
- E2E: Record gameplay, save, load, verify deterministic

---

## Phase 12: Export & Build System

### Commit 12.1: Schema Validation
**Scope:**
- JSON schema definitions
- Validation engine
- Error reporting with locations
- Schema versioning

**Files:**
- `src/schemas/*.schema.json`
- `src/validation/SchemaValidator.ts`
- `src/validation/ErrorReporter.ts`

**Tests:**
- Unit: Validation against schemas
- Integration: Invalid data rejected with errors
- E2E: Create invalid data, see validation errors

---

### Commit 12.2: Project Export - Editable
**Scope:**
- Human-readable JSON export
- File organization structure
- Git-friendly formatting
- Export dialog

**UI Elements:**
- `data-testid="export-button"`
- `data-testid="export-editable-option"`
- `data-testid="export-location-input"`
- `data-testid="export-confirm"`

**Tests:**
- Unit: JSON formatting, structure
- Integration: Export creates correct files
- E2E: Export project, verify files

---

### Commit 12.3: Project Export - Compiled
**Scope:**
- Compiled runtime package
- Reference flattening
- Timeline precomputation
- Loading optimization

**UI Elements:**
- `data-testid="export-compiled-option"`
- `data-testid="compile-progress"`
- `data-testid="compile-log"`

**Tests:**
- Unit: Reference flattening, optimization
- Integration: Compiled package is valid
- E2E: Export compiled, verify loadable

---

### Commit 12.4: Safety Checks
**Scope:**
- Missing asset detection
- Circular reference checks
- Difficulty consistency warnings
- Pre-export validation

**UI Elements:**
- `data-testid="validation-panel"`
- `data-testid="validation-issue-{index}"`
- `data-testid="validation-fix-button"`
- `data-testid="validation-ignore-button"`

**Tests:**
- Unit: Detection algorithms
- Integration: Issues detected and reported
- E2E: Create circular ref, see warning

---

## Phase 13: Prefabs & Final Polish

### Commit 13.1: Prefab System
**Scope:**
- Prefab creation from any entity
- Prefab library management
- Override-based variants
- Cross-project sharing

**UI Elements:**
- `data-testid="prefab-create-button"`
- `data-testid="prefab-library"`
- `data-testid="prefab-item-{id}"`
- `data-testid="prefab-apply-button"`
- `data-testid="prefab-override-panel"`

**Tests:**
- Unit: Prefab instantiation, override merging
- Integration: Create prefab → use in another entity
- E2E: Full prefab workflow

---

### Commit 13.2: Keyboard Shortcuts
**Scope:**
- Global keyboard shortcuts
- Editor-specific shortcuts
- Shortcut customization
- Shortcut reference panel

**UI Elements:**
- `data-testid="shortcuts-panel"`
- `data-testid="shortcut-{action}"`
- `data-testid="shortcut-customize-button"`

**Tests:**
- Unit: Shortcut parsing, conflict detection
- Integration: Shortcut triggers action
- E2E: Use shortcuts throughout app

---

### Commit 13.3: Settings & Preferences
**Scope:**
- Application settings
- Editor preferences
- Theme selection (dark/light)
- Autosave configuration

**UI Elements:**
- `data-testid="settings-button"`
- `data-testid="settings-panel"`
- `data-testid="settings-theme-select"`
- `data-testid="settings-autosave-interval"`
- `data-testid="settings-save-button"`

**Tests:**
- Unit: Settings persistence
- Integration: Change setting → app reflects
- E2E: Configure settings, restart, verify persisted

---

### Commit 13.4: Performance Optimization
**Scope:**
- Large project handling
- Lazy loading
- Virtual scrolling for lists
- Memory management

**Tests:**
- Unit: Virtual list calculations
- Integration: Large lists render smoothly
- E2E: Create 1000 entities, app remains responsive

---

### Commit 13.5: Final Integration Testing
**Scope:**
- Full workflow tests
- Cross-editor integration
- Export/import cycle
- Stress testing

**Tests:**
- E2E: Complete project creation workflow
- E2E: All editors interoperate correctly
- E2E: Export, import, verify integrity
- E2E: Performance under load

---

## Summary Statistics

- **Total Commits:** 48
- **Phase 1 (Foundation):** 4 commits
- **Phase 2 (Asset & Core):** 4 commits
- **Phase 3 (Pattern Editor):** 6 commits
- **Phase 4 (Enemy Editor):** 4 commits
- **Phase 5 (Boss Editor):** 4 commits
- **Phase 6 (Player Editor):** 4 commits
- **Phase 7 (Power-Up Editor):** 2 commits
- **Phase 8 (VFX & Shader):** 6 commits
- **Phase 9 (Audio Editor):** 3 commits
- **Phase 10 (Level Editor):** 5 commits
- **Phase 11 (Micro Engine):** 7 commits
- **Phase 12 (Export System):** 4 commits
- **Phase 13 (Polish):** 5 commits

---

## Testing Requirements Per Commit

Each commit MUST include:

1. **Unit Tests** (`*.test.ts`)
   - Test individual functions/classes in isolation
   - Mock external dependencies
   - Cover edge cases

2. **Integration Tests** (`*.integration.test.ts`)
   - Test component interactions
   - Use real database (test instance)
   - Verify data flow

3. **E2E Tests** (`*.e2e.test.ts`)
   - Use Playwright for Electron testing
   - Always start by creating a new project via UI
   - Use `data-testid` attributes for selection
   - Never mock/fake data - use UI to create data
   - Clean up test projects after

### E2E Test Template
```typescript
import { test, expect } from '@playwright/test';
import { createTestProject, cleanupTestProject } from './helpers';

test.describe('Feature Name', () => {
  let projectName: string;

  test.beforeEach(async ({ page }) => {
    // Create project via UI
    projectName = `test-${Date.now()}`;
    await page.goto('/');
    await page.getByTestId('new-project-button').click();
    await page.getByTestId('project-name-input').fill(projectName);
    await page.getByTestId('create-project-submit').click();
    await expect(page.getByTestId('workspace')).toBeVisible();
  });

  test.afterEach(async () => {
    await cleanupTestProject(projectName);
  });

  test('should do something', async ({ page }) => {
    // Test implementation using real UI interactions
  });
});
```

---

## Commit Message Format

```
feat(scope): short description

- Detailed bullet point 1
- Detailed bullet point 2

Tests: unit, integration, e2e
Closes #issue-number
```

Example:
```
feat(pattern-editor): add emission primitive configuration

- Add radial, arc, aimed, ring, spiral emitter types
- Create property panels for each emitter type
- Implement emitter angle and count calculations
- Add data-testid attributes for all UI elements

Tests: unit, integration, e2e
```
