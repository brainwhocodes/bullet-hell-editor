import { useState, useRef, type CSSProperties, type ChangeEvent } from 'react';

export interface PatternToolbarProps {
  patternName: string;
  patternId: string | null;
  onPatternNameChange: (name: string) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onDuplicate: () => void;
  disabled?: boolean;
}

const colors = {
  base: '#1e1e2e',
  surface0: '#313244',
  surface1: '#45475a',
  text: '#cdd6f4',
  subtext: '#a6adc8',
  blue: '#89b4fa',
  green: '#a6e3a1',
  yellow: '#f9e2af',
  mauve: '#cba6f7',
};

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 12px',
    backgroundColor: colors.base,
    borderRadius: '6px',
    border: `1px solid ${colors.surface0}`,
  },
  nameContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1,
    minWidth: 0,
  },
  nameLabel: {
    color: colors.subtext,
    fontSize: '12px',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  nameInput: {
    flex: 1,
    minWidth: '120px',
    maxWidth: '200px',
    padding: '4px 8px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '13px',
    outline: 'none',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
  },
  nameInputFocused: {
    borderColor: colors.blue,
    boxShadow: `0 0 0 2px ${colors.blue}33`,
  },
  nameInputDisabled: {
    backgroundColor: colors.base,
    color: colors.subtext,
    cursor: 'not-allowed',
  },
  buttonGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.surface1}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    whiteSpace: 'nowrap',
  },
  buttonDisabled: {
    backgroundColor: colors.base,
    color: colors.subtext,
    cursor: 'not-allowed',
    opacity: 0.6,
  },
  exportButton: {
    borderColor: colors.green,
  },
  exportButtonHover: {
    backgroundColor: colors.green,
    color: colors.base,
    borderColor: colors.green,
  },
  importButton: {
    borderColor: colors.yellow,
  },
  importButtonHover: {
    backgroundColor: colors.yellow,
    color: colors.base,
    borderColor: colors.yellow,
  },
  duplicateButton: {
    borderColor: colors.mauve,
  },
  duplicateButtonHover: {
    backgroundColor: colors.mauve,
    color: colors.base,
    borderColor: colors.mauve,
  },
  hiddenInput: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: 0,
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: 0,
  },
  importLabel: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    padding: '6px 10px',
    backgroundColor: colors.surface0,
    border: `1px solid ${colors.yellow}`,
    borderRadius: '4px',
    color: colors.text,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    whiteSpace: 'nowrap',
  },
  importLabelDisabled: {
    backgroundColor: colors.base,
    color: colors.subtext,
    cursor: 'not-allowed',
    opacity: 0.6,
    borderColor: colors.surface1,
  },
  icon: {
    fontSize: '14px',
    lineHeight: 1,
  },
};

export function PatternToolbar({
  patternName,
  patternId,
  onPatternNameChange,
  onExport,
  onImport,
  onDuplicate,
  disabled = false,
}: PatternToolbarProps) {
  const [isNameFocused, setIsNameFocused] = useState(false);
  const [hoveredButton, setHoveredButton] = useState<'export' | 'import' | 'duplicate' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    onPatternNameChange(e.target.value);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file);
      // Reset the input so the same file can be selected again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const isDisabled = disabled || patternId === null;

  return (
    <div data-testid="pattern-toolbar" style={styles.container}>
      <div style={styles.nameContainer}>
        <span style={styles.nameLabel}>Pattern:</span>
        <input
          type="text"
          data-testid="pattern-name-input"
          value={patternName}
          onChange={handleNameChange}
          onFocus={() => setIsNameFocused(true)}
          onBlur={() => setIsNameFocused(false)}
          disabled={isDisabled}
          placeholder="Untitled Pattern"
          style={{
            ...styles.nameInput,
            ...(isNameFocused && !isDisabled ? styles.nameInputFocused : {}),
            ...(isDisabled ? styles.nameInputDisabled : {}),
          }}
        />
      </div>

      <div style={styles.buttonGroup}>
        <button
          type="button"
          data-testid="pattern-export-button"
          onClick={onExport}
          onMouseEnter={() => setHoveredButton('export')}
          onMouseLeave={() => setHoveredButton(null)}
          disabled={isDisabled}
          title="Export pattern as JSON file"
          style={{
            ...styles.button,
            ...styles.exportButton,
            ...(hoveredButton === 'export' && !isDisabled ? styles.exportButtonHover : {}),
            ...(isDisabled ? styles.buttonDisabled : {}),
          }}
        >
          <span style={styles.icon}>&#8595;</span>
          Export
        </button>

        <label
          data-testid="pattern-import-button"
          onMouseEnter={() => setHoveredButton('import')}
          onMouseLeave={() => setHoveredButton(null)}
          title="Import pattern from JSON file"
          style={{
            ...styles.importLabel,
            ...(hoveredButton === 'import' && !disabled ? styles.importButtonHover : {}),
            ...(disabled ? styles.importLabelDisabled : {}),
          }}
        >
          <span style={styles.icon}>&#8593;</span>
          Import
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            disabled={disabled}
            style={styles.hiddenInput as CSSProperties}
          />
        </label>

        <button
          type="button"
          data-testid="pattern-duplicate-button"
          onClick={onDuplicate}
          onMouseEnter={() => setHoveredButton('duplicate')}
          onMouseLeave={() => setHoveredButton(null)}
          disabled={isDisabled}
          title="Duplicate this pattern"
          style={{
            ...styles.button,
            ...styles.duplicateButton,
            ...(hoveredButton === 'duplicate' && !isDisabled ? styles.duplicateButtonHover : {}),
            ...(isDisabled ? styles.buttonDisabled : {}),
          }}
        >
          <span style={styles.icon}>&#10697;</span>
          Duplicate
        </button>
      </div>
    </div>
  );
}

export default PatternToolbar;
