import { useState, useCallback, useEffect, type CSSProperties } from 'react';
import { PatternList, type Pattern } from '../components/PatternList';
import { PatternCanvas } from '../components/PatternCanvas';
import { EmitterConfigPanel } from '../components/EmitterConfigPanel';
import { MotionConfigPanel } from '../components/motion/MotionConfigPanel';
import { SymmetryConfigPanel } from '../components/symmetry';
import type { EmitterConfig, PatternData } from '../services/PatternService';
import type { MotionConfig } from '../types/motion';
import { createDefaultMotionConfig } from '../types/motion';
import type { SymmetryConfig } from '../types/symmetry';
import { createDefaultSymmetryConfig } from '../types/symmetry';

// Extended pattern type with emitter data
interface PatternWithData extends Pattern {
  data?: PatternData;
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    height: '100%',
    width: '100%',
    backgroundColor: '#1e1e2e',
    overflow: 'hidden',
  },
  leftPanel: {
    width: '260px',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  centerArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    padding: '16px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '16px',
    flexShrink: 0,
  },
  nameInputContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1,
    maxWidth: '400px',
  },
  nameLabel: {
    fontSize: '13px',
    fontWeight: 500,
    color: '#a6adc8',
    flexShrink: 0,
  },
  nameInput: {
    flex: 1,
    padding: '8px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '6px',
    color: '#cdd6f4',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.15s ease',
  },
  nameInputFocus: {
    borderColor: '#89b4fa',
  },
  canvasContainer: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
    backgroundColor: '#181825',
    borderRadius: '8px',
    border: '1px solid #313244',
  },
  rightPanel: {
    width: '300px',
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#181825',
    borderLeft: '1px solid #313244',
    overflow: 'hidden',
  },
  rightPanelHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid #313244',
  },
  rightPanelTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#cdd6f4',
    margin: 0,
  },
  emitterList: {
    flex: 0,
    maxHeight: '200px',
    overflowY: 'auto',
    borderBottom: '1px solid #313244',
  },
  emitterListHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    backgroundColor: '#1e1e2e',
    borderBottom: '1px solid #313244',
  },
  emitterListTitle: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#6c7086',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  addEmitterButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    backgroundColor: '#89b4fa',
    border: 'none',
    borderRadius: '4px',
    color: '#1e1e2e',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  addEmitterButtonHover: {
    backgroundColor: '#74a8f7',
  },
  emitterItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
    borderLeftWidth: '3px',
    borderLeftStyle: 'solid',
    borderLeftColor: 'transparent',
  },
  emitterItemHover: {
    backgroundColor: '#313244',
  },
  emitterItemSelected: {
    backgroundColor: '#313244',
    borderLeftColor: '#89b4fa',
  },
  emitterItemName: {
    fontSize: '13px',
    color: '#a6adc8',
  },
  emitterItemNameSelected: {
    color: '#cdd6f4',
    fontWeight: 500,
  },
  emitterItemType: {
    fontSize: '11px',
    color: '#6c7086',
    textTransform: 'capitalize',
  },
  deleteEmitterButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: '#6c7086',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  deleteEmitterButtonHover: {
    backgroundColor: '#f38ba8',
    color: '#1e1e2e',
  },
  emitterConfigArea: {
    flex: 1,
    overflowY: 'auto',
  },
  tabContainer: {
    display: 'flex',
    borderBottom: '1px solid #313244',
    backgroundColor: '#1e1e2e',
  },
  tab: {
    flex: 1,
    padding: '10px 16px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#6c7086',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    borderBottom: '2px solid transparent',
  },
  tabActive: {
    color: '#cdd6f4',
    borderBottomColor: '#89b4fa',
    backgroundColor: '#181825',
  },
  tabHover: {
    color: '#a6adc8',
    backgroundColor: '#252536',
  },
  emptyEmitterList: {
    padding: '16px',
    textAlign: 'center',
    color: '#6c7086',
    fontSize: '12px',
  },
  noPatternSelected: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '32px 16px',
    textAlign: 'center',
  },
  noPatternIcon: {
    fontSize: '32px',
    color: '#45475a',
    marginBottom: '12px',
  },
  noPatternText: {
    fontSize: '13px',
    color: '#6c7086',
  },
};

// Generate a unique ID
function generateId(): string {
  return `pattern-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Generate emitter ID
function generateEmitterId(): string {
  return `emitter-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Create default emitter config
function createDefaultEmitter(): EmitterConfig {
  return {
    id: generateEmitterId(),
    type: 'radial',
    bulletCount: 8,
    spreadAngle: 360,
    fireRate: 2,
    bulletSpeed: 200,
    startAngle: 0,
    endAngle: 360,
    rotationSpeed: 90,
    aimAtPlayer: true,
    motion: createDefaultMotionConfig(),
    symmetry: createDefaultSymmetryConfig(),
  };
}

// Create default pattern data
function createDefaultPatternData(): PatternData {
  return {
    emitters: [],
    duration: 0,
    looping: false,
  };
}

// Initial sample patterns
const initialPatterns: PatternWithData[] = [
  {
    id: 'spiral-1',
    name: 'Spiral Pattern',
    data: {
      emitters: [
        {
          id: 'emitter-spiral-1',
          type: 'spiral',
          bulletCount: 12,
          spreadAngle: 360,
          fireRate: 5,
          bulletSpeed: 150,
          startAngle: 0,
          endAngle: 360,
          rotationSpeed: 120,
          aimAtPlayer: false,
          motion: createDefaultMotionConfig(),
          symmetry: createDefaultSymmetryConfig(),
        },
      ],
      duration: 0,
      looping: true,
    },
  },
  {
    id: 'circular-1',
    name: 'Circular Burst',
    data: {
      emitters: [
        {
          id: 'emitter-circular-1',
          type: 'radial',
          bulletCount: 16,
          spreadAngle: 360,
          fireRate: 2,
          bulletSpeed: 200,
          startAngle: 0,
          endAngle: 360,
          rotationSpeed: 0,
          aimAtPlayer: false,
          motion: createDefaultMotionConfig(),
          symmetry: createDefaultSymmetryConfig(),
        },
      ],
      duration: 0,
      looping: false,
    },
  },
  {
    id: 'aimed-1',
    name: 'Aimed Shot',
    data: {
      emitters: [
        {
          id: 'emitter-aimed-1',
          type: 'aimed',
          bulletCount: 3,
          spreadAngle: 30,
          fireRate: 4,
          bulletSpeed: 300,
          startAngle: 0,
          endAngle: 360,
          rotationSpeed: 0,
          aimAtPlayer: true,
          motion: createDefaultMotionConfig(),
          symmetry: createDefaultSymmetryConfig(),
        },
      ],
      duration: 0,
      looping: true,
    },
  },
];

export function PatternEditor() {
  const [patterns, setPatterns] = useState<PatternWithData[]>(initialPatterns);
  const [selectedPatternId, setSelectedPatternId] = useState<string | null>(
    initialPatterns[0]?.id ?? null
  );
  const [selectedEmitterIndex, setSelectedEmitterIndex] = useState<number | null>(null);
  const [nameInputFocused, setNameInputFocused] = useState(false);
  const [hoveredEmitterIndex, setHoveredEmitterIndex] = useState<number | null>(null);
  const [isAddEmitterHovered, setIsAddEmitterHovered] = useState(false);
  const [hoveredDeleteIndex, setHoveredDeleteIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'emitter' | 'motion' | 'symmetry'>('emitter');
  const [hoveredTab, setHoveredTab] = useState<'emitter' | 'motion' | 'symmetry' | null>(null);

  const selectedPattern = patterns.find((p) => p.id === selectedPatternId) ?? null;
  const patternData = selectedPattern?.data ?? createDefaultPatternData();
  const selectedEmitter =
    selectedEmitterIndex !== null ? patternData.emitters[selectedEmitterIndex] ?? null : null;

  // Auto-select first emitter on initial load if pattern has emitters and none is selected
  useEffect(() => {
    if (selectedPatternId && selectedEmitterIndex === null) {
      const pattern = patterns.find((p) => p.id === selectedPatternId);
      const emitters = pattern?.data?.emitters ?? [];
      if (emitters.length > 0) {
        setSelectedEmitterIndex(0);
      }
    }
  }, [selectedPatternId, selectedEmitterIndex, patterns]);

  const handlePatternSelect = useCallback((pattern: Pattern) => {
    setSelectedPatternId(pattern.id);
    // Auto-select the first emitter if the pattern has emitters
    const patternWithData = patterns.find((p) => p.id === pattern.id);
    const emitters = patternWithData?.data?.emitters ?? [];
    if (emitters.length > 0) {
      setSelectedEmitterIndex(0);
    } else {
      setSelectedEmitterIndex(null);
    }
  }, [patterns]);

  const handlePatternCreate = useCallback(() => {
    // Create a new pattern with a default emitter so user can immediately configure
    const defaultEmitter = createDefaultEmitter();
    const newPattern: PatternWithData = {
      id: generateId(),
      name: `New Pattern ${patterns.length + 1}`,
      data: {
        emitters: [defaultEmitter],
        duration: 0,
        looping: true,
      },
    };
    setPatterns((prev) => [...prev, newPattern]);
    setSelectedPatternId(newPattern.id);
    setSelectedEmitterIndex(0); // Auto-select the default emitter
  }, [patterns.length]);

  const handlePatternDelete = useCallback(
    (patternId: string) => {
      setPatterns((prev) => {
        const newPatterns = prev.filter((p) => p.id !== patternId);
        // If deleting the selected pattern, select another one
        if (selectedPatternId === patternId) {
          const index = prev.findIndex((p) => p.id === patternId);
          const newSelectedIndex = Math.max(0, index - 1);
          setSelectedPatternId(newPatterns[newSelectedIndex]?.id ?? null);
          setSelectedEmitterIndex(null);
        }
        return newPatterns;
      });
    },
    [selectedPatternId]
  );

  const handlePatternRename = useCallback((patternId: string, newName: string) => {
    setPatterns((prev) =>
      prev.map((p) => (p.id === patternId ? { ...p, name: newName } : p))
    );
  }, []);

  const handleNameInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newName = e.target.value;
      if (selectedPatternId) {
        handlePatternRename(selectedPatternId, newName);
      }
    },
    [selectedPatternId, handlePatternRename]
  );

  const handleAddEmitter = useCallback(() => {
    if (!selectedPatternId) return;

    const newEmitter = createDefaultEmitter();
    setPatterns((prev) =>
      prev.map((p) => {
        if (p.id !== selectedPatternId) return p;
        const currentData = p.data ?? createDefaultPatternData();
        return {
          ...p,
          data: {
            ...currentData,
            emitters: [...currentData.emitters, newEmitter],
          },
        };
      })
    );

    // Select the new emitter
    const currentEmitters = selectedPattern?.data?.emitters ?? [];
    setSelectedEmitterIndex(currentEmitters.length);
  }, [selectedPatternId, selectedPattern?.data?.emitters]);

  const handleDeleteEmitter = useCallback(
    (index: number, e: React.MouseEvent) => {
      e.stopPropagation();
      if (!selectedPatternId) return;

      setPatterns((prev) =>
        prev.map((p) => {
          if (p.id !== selectedPatternId) return p;
          const currentData = p.data ?? createDefaultPatternData();
          return {
            ...p,
            data: {
              ...currentData,
              emitters: currentData.emitters.filter((_, i) => i !== index),
            },
          };
        })
      );

      // Update selected emitter index
      if (selectedEmitterIndex === index) {
        setSelectedEmitterIndex(null);
      } else if (selectedEmitterIndex !== null && selectedEmitterIndex > index) {
        setSelectedEmitterIndex(selectedEmitterIndex - 1);
      }
    },
    [selectedPatternId, selectedEmitterIndex]
  );

  const handleEmitterUpdate = useCallback(
    (updates: Partial<EmitterConfig>) => {
      if (!selectedPatternId || selectedEmitterIndex === null) return;

      setPatterns((prev) =>
        prev.map((p) => {
          if (p.id !== selectedPatternId) return p;
          const currentData = p.data ?? createDefaultPatternData();
          return {
            ...p,
            data: {
              ...currentData,
              emitters: currentData.emitters.map((emitter, i) =>
                i === selectedEmitterIndex ? { ...emitter, ...updates } : emitter
              ),
            },
          };
        })
      );
    },
    [selectedPatternId, selectedEmitterIndex]
  );

  const handleMotionUpdate = useCallback(
    (updates: Partial<MotionConfig>) => {
      if (!selectedPatternId || selectedEmitterIndex === null) return;

      setPatterns((prev) =>
        prev.map((p) => {
          if (p.id !== selectedPatternId) return p;
          const currentData = p.data ?? createDefaultPatternData();
          return {
            ...p,
            data: {
              ...currentData,
              emitters: currentData.emitters.map((emitter, i) => {
                if (i !== selectedEmitterIndex) return emitter;
                const currentMotion = emitter.motion ?? createDefaultMotionConfig();
                return {
                  ...emitter,
                  motion: { ...currentMotion, ...updates },
                };
              }),
            },
          };
        })
      );
    },
    [selectedPatternId, selectedEmitterIndex]
  );

  const handleSymmetryUpdate = useCallback(
    (updates: Partial<SymmetryConfig>) => {
      if (!selectedPatternId || selectedEmitterIndex === null) return;

      setPatterns((prev) =>
        prev.map((p) => {
          if (p.id !== selectedPatternId) return p;
          const currentData = p.data ?? createDefaultPatternData();
          return {
            ...p,
            data: {
              ...currentData,
              emitters: currentData.emitters.map((emitter, i) => {
                if (i !== selectedEmitterIndex) return emitter;
                const currentSymmetry = emitter.symmetry ?? createDefaultSymmetryConfig();
                return {
                  ...emitter,
                  symmetry: { ...currentSymmetry, ...updates },
                };
              }),
            },
          };
        })
      );
    },
    [selectedPatternId, selectedEmitterIndex]
  );

  // Convert motion config to the MotionConfigPanel format
  const getMotionConfigForPanel = useCallback(() => {
    if (!selectedEmitter?.motion) return null;
    const m = selectedEmitter.motion;
    return {
      type: m.type as 'linear' | 'curved' | 'homing' | 'wave' | 'spiral',
      speedCurve: (m.speedCurve === 'easeIn' ? 'ease-in' :
                   m.speedCurve === 'easeOut' ? 'ease-out' :
                   m.speedCurve === 'easeInOut' ? 'ease-in-out' :
                   m.speedCurve) as 'constant' | 'accelerating' | 'decelerating' | 'ease-in' | 'ease-out' | 'ease-in-out',
      initialSpeed: m.initialSpeed,
      finalSpeed: m.finalSpeed,
      acceleration: m.acceleration,
      rotationSpeed: m.rotationSpeed,
      inheritAngle: m.inheritAngle,
      curvature: m.curvature,
      homingStrength: m.homingStrength * 100, // Convert 0-1 to 0-100
      waveAmplitude: m.waveAmplitude,
      waveFrequency: m.waveFrequency,
      expansionRate: m.spiralExpansion,
    };
  }, [selectedEmitter?.motion]);

  // Handle motion panel updates and convert back to MotionConfig format
  const handleMotionPanelUpdate = useCallback(
    (updates: Record<string, unknown>) => {
      const motionUpdates: Partial<MotionConfig> = {};

      if ('type' in updates) motionUpdates.type = updates.type as MotionConfig['type'];
      if ('speedCurve' in updates) {
        const curve = updates.speedCurve as string;
        motionUpdates.speedCurve = (curve === 'ease-in' ? 'easeIn' :
                                     curve === 'ease-out' ? 'easeOut' :
                                     curve === 'ease-in-out' ? 'easeInOut' :
                                     curve) as MotionConfig['speedCurve'];
      }
      if ('initialSpeed' in updates) motionUpdates.initialSpeed = updates.initialSpeed as number;
      if ('finalSpeed' in updates) motionUpdates.finalSpeed = updates.finalSpeed as number;
      if ('acceleration' in updates) motionUpdates.acceleration = updates.acceleration as number;
      if ('rotationSpeed' in updates) motionUpdates.rotationSpeed = updates.rotationSpeed as number;
      if ('inheritAngle' in updates) motionUpdates.inheritAngle = updates.inheritAngle as boolean;
      if ('curvature' in updates) motionUpdates.curvature = updates.curvature as number;
      if ('homingStrength' in updates) motionUpdates.homingStrength = (updates.homingStrength as number) / 100; // Convert 0-100 to 0-1
      if ('waveAmplitude' in updates) motionUpdates.waveAmplitude = updates.waveAmplitude as number;
      if ('waveFrequency' in updates) motionUpdates.waveFrequency = updates.waveFrequency as number;
      if ('expansionRate' in updates) motionUpdates.spiralExpansion = updates.expansionRate as number;

      handleMotionUpdate(motionUpdates);
    },
    [handleMotionUpdate]
  );

  return (
    <div data-testid="pattern-editor" style={styles.container}>
      <div style={styles.leftPanel}>
        <PatternList
          patterns={patterns}
          selectedPatternId={selectedPatternId ?? undefined}
          onPatternSelect={handlePatternSelect}
          onPatternCreate={handlePatternCreate}
          onPatternDelete={handlePatternDelete}
          onPatternRename={handlePatternRename}
        />
      </div>

      <div style={styles.centerArea}>
        <div style={styles.header}>
          <div style={styles.nameInputContainer}>
            <label style={styles.nameLabel}>Name:</label>
            <input
              type="text"
              data-testid="pattern-name-input"
              value={selectedPattern?.name ?? ''}
              onChange={handleNameInputChange}
              disabled={!selectedPattern}
              placeholder={selectedPattern ? 'Enter pattern name' : 'No pattern selected'}
              style={{
                ...styles.nameInput,
                ...(nameInputFocused ? styles.nameInputFocus : {}),
                cursor: selectedPattern ? 'text' : 'not-allowed',
                opacity: selectedPattern ? 1 : 0.6,
              }}
              onFocus={() => setNameInputFocused(true)}
              onBlur={() => setNameInputFocused(false)}
            />
          </div>
        </div>

        <div style={styles.canvasContainer}>
          <PatternCanvas
            patternName={selectedPattern?.name}
            patternId={selectedPattern?.id}
            patternData={patternData}
          />
        </div>
      </div>

      <div style={styles.rightPanel} data-testid="emitter-config-panel">
        <div style={styles.rightPanelHeader}>
          <h3 style={styles.rightPanelTitle}>Emitter Configuration</h3>
        </div>

        {selectedPattern ? (
          <>
            <div style={styles.emitterList} data-testid="emitter-list">
              <div style={styles.emitterListHeader}>
                <span style={styles.emitterListTitle}>Emitters</span>
                <button
                  type="button"
                  data-testid="add-emitter-button"
                  style={{
                    ...styles.addEmitterButton,
                    ...(isAddEmitterHovered ? styles.addEmitterButtonHover : {}),
                  }}
                  onClick={handleAddEmitter}
                  onMouseEnter={() => setIsAddEmitterHovered(true)}
                  onMouseLeave={() => setIsAddEmitterHovered(false)}
                  aria-label="Add emitter"
                >
                  +
                </button>
              </div>

              {patternData.emitters.length === 0 ? (
                <div style={styles.emptyEmitterList}>
                  No emitters. Click + to add one.
                </div>
              ) : (
                patternData.emitters.map((emitter, index) => {
                  const isSelected = selectedEmitterIndex === index;
                  const isHovered = hoveredEmitterIndex === index;

                  return (
                    <div
                      key={`emitter-${index}`}
                      data-testid={`emitter-item-${index}`}
                      style={{
                        ...styles.emitterItem,
                        ...(isHovered && !isSelected ? styles.emitterItemHover : {}),
                        ...(isSelected ? styles.emitterItemSelected : {}),
                      }}
                      onClick={() => setSelectedEmitterIndex(index)}
                      onMouseEnter={() => setHoveredEmitterIndex(index)}
                      onMouseLeave={() => setHoveredEmitterIndex(null)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          setSelectedEmitterIndex(index);
                        }
                      }}
                    >
                      <div>
                        <div
                          style={{
                            ...styles.emitterItemName,
                            ...(isSelected ? styles.emitterItemNameSelected : {}),
                          }}
                        >
                          Emitter {index + 1}
                        </div>
                        <div style={styles.emitterItemType}>{emitter.type}</div>
                      </div>

                      {(isHovered || isSelected) && (
                        <button
                          type="button"
                          data-testid={`delete-emitter-${index}`}
                          style={{
                            ...styles.deleteEmitterButton,
                            ...(hoveredDeleteIndex === index
                              ? styles.deleteEmitterButtonHover
                              : {}),
                          }}
                          onClick={(e) => handleDeleteEmitter(index, e)}
                          onMouseEnter={() => setHoveredDeleteIndex(index)}
                          onMouseLeave={() => setHoveredDeleteIndex(null)}
                          aria-label={`Delete emitter ${index + 1}`}
                        >
                          &#128465;
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {selectedEmitter && (
              <div style={styles.tabContainer}>
                <button
                  type="button"
                  data-testid="emitter-tab"
                  style={{
                    ...styles.tab,
                    ...(activeTab === 'emitter' ? styles.tabActive : {}),
                    ...(hoveredTab === 'emitter' && activeTab !== 'emitter' ? styles.tabHover : {}),
                  }}
                  onClick={() => setActiveTab('emitter')}
                  onMouseEnter={() => setHoveredTab('emitter')}
                  onMouseLeave={() => setHoveredTab(null)}
                >
                  Emitter
                </button>
                <button
                  type="button"
                  data-testid="motion-tab"
                  style={{
                    ...styles.tab,
                    ...(activeTab === 'motion' ? styles.tabActive : {}),
                    ...(hoveredTab === 'motion' && activeTab !== 'motion' ? styles.tabHover : {}),
                  }}
                  onClick={() => setActiveTab('motion')}
                  onMouseEnter={() => setHoveredTab('motion')}
                  onMouseLeave={() => setHoveredTab(null)}
                >
                  Motion
                </button>
                <button
                  type="button"
                  data-testid="symmetry-tab"
                  style={{
                    ...styles.tab,
                    ...(activeTab === 'symmetry' ? styles.tabActive : {}),
                    ...(hoveredTab === 'symmetry' && activeTab !== 'symmetry' ? styles.tabHover : {}),
                  }}
                  onClick={() => setActiveTab('symmetry')}
                  onMouseEnter={() => setHoveredTab('symmetry')}
                  onMouseLeave={() => setHoveredTab(null)}
                >
                  Symmetry
                </button>
              </div>
            )}

            <div style={styles.emitterConfigArea}>
              {activeTab === 'emitter' && (
                <EmitterConfigPanel
                  emitterConfig={selectedEmitter}
                  onConfigChange={handleEmitterUpdate}
                  disabled={!selectedEmitter}
                />
              )}
              {activeTab === 'motion' && (
                <MotionConfigPanel
                  config={getMotionConfigForPanel()}
                  onConfigChange={handleMotionPanelUpdate}
                  disabled={!selectedEmitter}
                />
              )}
              {activeTab === 'symmetry' && (
                <SymmetryConfigPanel
                  config={selectedEmitter?.symmetry ?? null}
                  onConfigChange={handleSymmetryUpdate}
                  disabled={!selectedEmitter}
                />
              )}
            </div>
          </>
        ) : (
          <div style={styles.noPatternSelected}>
            <div style={styles.noPatternIcon}>&#9678;</div>
            <div style={styles.noPatternText}>
              Select a pattern to configure its emitters
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PatternEditor;
