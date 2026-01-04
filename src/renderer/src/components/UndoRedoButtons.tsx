import { useState, type CSSProperties } from 'react';

interface UndoRedoButtonsProps {
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '20px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: '#a6adc8',
    cursor: 'pointer',
    padding: 0,
    fontSize: '14px',
    transition: 'all 0.15s ease',
  },
  buttonHover: {
    backgroundColor: '#313244',
    color: '#cdd6f4',
  },
  buttonDisabled: {
    color: '#45475a',
    cursor: 'not-allowed',
  },
};

export function UndoRedoButtons({
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: UndoRedoButtonsProps) {
  const [hoveredButton, setHoveredButton] = useState<'undo' | 'redo' | null>(null);

  const handleUndo = () => {
    if (canUndo) {
      onUndo();
    }
  };

  const handleRedo = () => {
    if (canRedo) {
      onRedo();
    }
  };

  return (
    <div style={styles.container}>
      <button
        type="button"
        data-testid="undo-button"
        style={{
          ...styles.button,
          ...(hoveredButton === 'undo' && canUndo ? styles.buttonHover : {}),
          ...(!canUndo ? styles.buttonDisabled : {}),
        }}
        onClick={handleUndo}
        onMouseEnter={() => setHoveredButton('undo')}
        onMouseLeave={() => setHoveredButton(null)}
        disabled={!canUndo}
        aria-label="Undo"
        title="Undo"
      >
        &#8630;
      </button>
      <button
        type="button"
        data-testid="redo-button"
        style={{
          ...styles.button,
          ...(hoveredButton === 'redo' && canRedo ? styles.buttonHover : {}),
          ...(!canRedo ? styles.buttonDisabled : {}),
        }}
        onClick={handleRedo}
        onMouseEnter={() => setHoveredButton('redo')}
        onMouseLeave={() => setHoveredButton(null)}
        disabled={!canRedo}
        aria-label="Redo"
        title="Redo"
      >
        &#8631;
      </button>
    </div>
  );
}

export default UndoRedoButtons;
