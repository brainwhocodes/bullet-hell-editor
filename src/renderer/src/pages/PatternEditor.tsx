import { useState, useCallback, type CSSProperties } from 'react';
import { PatternList, type Pattern } from '../components/PatternList';
import { PatternCanvas } from '../components/PatternCanvas';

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
};

// Generate a unique ID
function generateId(): string {
  return `pattern-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Initial sample patterns
const initialPatterns: Pattern[] = [
  { id: 'spiral-1', name: 'Spiral Pattern' },
  { id: 'circular-1', name: 'Circular Burst' },
  { id: 'aimed-1', name: 'Aimed Shot' },
];

export function PatternEditor() {
  const [patterns, setPatterns] = useState<Pattern[]>(initialPatterns);
  const [selectedPatternId, setSelectedPatternId] = useState<string | null>(
    initialPatterns[0]?.id ?? null
  );
  const [nameInputFocused, setNameInputFocused] = useState(false);

  const selectedPattern = patterns.find((p) => p.id === selectedPatternId) ?? null;

  const handlePatternSelect = useCallback((pattern: Pattern) => {
    setSelectedPatternId(pattern.id);
  }, []);

  const handlePatternCreate = useCallback(() => {
    const newPattern: Pattern = {
      id: generateId(),
      name: `New Pattern ${patterns.length + 1}`,
    };
    setPatterns((prev) => [...prev, newPattern]);
    setSelectedPatternId(newPattern.id);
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
    </div>
  );
}

export default PatternEditor;
