import { useState, useCallback, type CSSProperties } from 'react';
import { PatternList, type Pattern } from '../components/PatternList';
import { PatternCanvas } from '../components/PatternCanvas';
import { EmitterConfigPanel } from '../components/EmitterConfigPanel';
import type { EmitterConfig, PatternData } from '../services/PatternService';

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
    borderLeft: '3px solid transparent',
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
    type: 'radial',
    bulletCount: 8,
    spreadAngle: 360,
    fireRate: 2,
    bulletSpeed: 200,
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
        { type: 'spiral', bulletCount: 12, spreadAngle: 360, fireRate: 5, bulletSpeed: 150 },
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
        { type: 'radial', bulletCount: 16, spreadAngle: 360, fireRate: 2, bulletSpeed: 200 },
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
        { type: 'aimed', bulletCount: 3, spreadAngle: 30, fireRate: 4, bulletSpeed: 300 },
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

  const selectedPattern = patterns.find((p) => p.id === selectedPatternId) ?? null;
  const patternData = selectedPattern?.data ?? createDefaultPatternData();
  const selectedEmitter =
    selectedEmitterIndex !== null ? patternData.emitters[selectedEmitterIndex] ?? null : null;

  const handlePatternSelect = useCallback((pattern: Pattern) => {
    setSelectedPatternId(pattern.id);
    setSelectedEmitterIndex(null);
  }, []);

  const handlePatternCreate = useCallback(() => {
    const newPattern: PatternWithData = {
      id: generateId(),
      name: `New Pattern ${patterns.length + 1}`,
      data: createDefaultPatternData(),
    };
    setPatterns((prev) => [...prev, newPattern]);
    setSelectedPatternId(newPattern.id);
    setSelectedEmitterIndex(null);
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

            <div style={styles.emitterConfigArea}>
              <EmitterConfigPanel
                emitterConfig={selectedEmitter}
                onConfigChange={handleEmitterUpdate}
                disabled={!selectedEmitter}
              />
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
