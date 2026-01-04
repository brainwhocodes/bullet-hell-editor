import { useState, useRef, useEffect, type CSSProperties } from 'react';

export interface Pattern {
  id: string;
  name: string;
}

interface PatternListProps {
  patterns: Pattern[];
  selectedPatternId?: string;
  onPatternSelect?: (pattern: Pattern) => void;
  onPatternCreate?: () => void;
  onPatternDelete?: (patternId: string) => void;
  onPatternRename?: (patternId: string, newName: string) => void;
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: '#181825',
    borderRight: '1px solid #313244',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid #313244',
  },
  headerTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#cdd6f4',
    margin: 0,
  },
  createButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    backgroundColor: '#89b4fa',
    border: 'none',
    borderRadius: '6px',
    color: '#1e1e2e',
    fontSize: '18px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  createButtonHover: {
    backgroundColor: '#74a8f7',
  },
  list: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px 0',
  },
  patternItem: {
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
  patternItemHover: {
    backgroundColor: '#313244',
  },
  patternItemSelected: {
    backgroundColor: '#313244',
    borderLeftColor: '#89b4fa',
  },
  patternName: {
    fontSize: '13px',
    color: '#a6adc8',
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  patternNameSelected: {
    color: '#cdd6f4',
    fontWeight: 500,
  },
  patternNameInput: {
    flex: 1,
    padding: '4px 8px',
    backgroundColor: '#313244',
    border: '1px solid #89b4fa',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '13px',
    outline: 'none',
  },
  actionsContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginLeft: '8px',
  },
  actionButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: '#6c7086',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    padding: 0,
  },
  actionButtonHover: {
    backgroundColor: '#45475a',
    color: '#cdd6f4',
  },
  deleteButtonHover: {
    backgroundColor: '#f38ba8',
    color: '#1e1e2e',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 16px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '32px',
    color: '#45475a',
    marginBottom: '12px',
  },
  emptyText: {
    fontSize: '13px',
    color: '#6c7086',
  },
};

export function PatternList({
  patterns,
  selectedPatternId,
  onPatternSelect,
  onPatternCreate,
  onPatternDelete,
  onPatternRename,
}: PatternListProps) {
  const [hoveredPatternId, setHoveredPatternId] = useState<string | null>(null);
  const [hoveredActionId, setHoveredActionId] = useState<string | null>(null);
  const [isCreateHovered, setIsCreateHovered] = useState(false);
  const [editingPatternId, setEditingPatternId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingPatternId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingPatternId]);

  const handlePatternClick = (pattern: Pattern) => {
    if (editingPatternId !== pattern.id) {
      onPatternSelect?.(pattern);
    }
  };

  const handleRenameStart = (pattern: Pattern, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPatternId(pattern.id);
    setEditingName(pattern.name);
  };

  const handleRenameSubmit = () => {
    if (editingPatternId && editingName.trim()) {
      onPatternRename?.(editingPatternId, editingName.trim());
    }
    setEditingPatternId(null);
    setEditingName('');
  };

  const handleRenameCancel = () => {
    setEditingPatternId(null);
    setEditingName('');
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRenameSubmit();
    } else if (e.key === 'Escape') {
      handleRenameCancel();
    }
  };

  const handleDeleteClick = (patternId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onPatternDelete?.(patternId);
  };

  return (
    <div data-testid="pattern-list" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.headerTitle}>Patterns</h3>
        <button
          type="button"
          data-testid="pattern-create-button"
          style={{
            ...styles.createButton,
            ...(isCreateHovered ? styles.createButtonHover : {}),
          }}
          onClick={onPatternCreate}
          onMouseEnter={() => setIsCreateHovered(true)}
          onMouseLeave={() => setIsCreateHovered(false)}
          aria-label="Create new pattern"
        >
          +
        </button>
      </div>

      <div style={styles.list}>
        {patterns.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#9678;</div>
            <div style={styles.emptyText}>
              No patterns yet. Click + to create one.
            </div>
          </div>
        ) : (
          patterns.map((pattern) => {
            const isSelected = pattern.id === selectedPatternId;
            const isHovered = pattern.id === hoveredPatternId;
            const isEditing = pattern.id === editingPatternId;

            return (
              <div
                key={pattern.id}
                data-testid={`pattern-item-${pattern.id}`}
                style={{
                  ...styles.patternItem,
                  ...(isHovered && !isSelected ? styles.patternItemHover : {}),
                  ...(isSelected ? styles.patternItemSelected : {}),
                }}
                onClick={() => handlePatternClick(pattern)}
                onMouseEnter={() => setHoveredPatternId(pattern.id)}
                onMouseLeave={() => setHoveredPatternId(null)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handlePatternClick(pattern);
                  }
                }}
              >
                {isEditing ? (
                  <input
                    ref={inputRef}
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={handleRenameSubmit}
                    onKeyDown={handleRenameKeyDown}
                    style={styles.patternNameInput}
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span
                    style={{
                      ...styles.patternName,
                      ...(isSelected ? styles.patternNameSelected : {}),
                    }}
                  >
                    {pattern.name}
                  </span>
                )}

                {(isHovered || isSelected) && !isEditing && (
                  <div style={styles.actionsContainer}>
                    <button
                      type="button"
                      style={{
                        ...styles.actionButton,
                        ...(hoveredActionId === `rename-${pattern.id}`
                          ? styles.actionButtonHover
                          : {}),
                      }}
                      onClick={(e) => handleRenameStart(pattern, e)}
                      onMouseEnter={() => setHoveredActionId(`rename-${pattern.id}`)}
                      onMouseLeave={() => setHoveredActionId(null)}
                      aria-label={`Rename ${pattern.name}`}
                    >
                      &#9998;
                    </button>
                    <button
                      type="button"
                      style={{
                        ...styles.actionButton,
                        ...(hoveredActionId === `delete-${pattern.id}`
                          ? styles.deleteButtonHover
                          : {}),
                      }}
                      onClick={(e) => handleDeleteClick(pattern.id, e)}
                      onMouseEnter={() => setHoveredActionId(`delete-${pattern.id}`)}
                      onMouseLeave={() => setHoveredActionId(null)}
                      aria-label={`Delete ${pattern.name}`}
                    >
                      &#128465;
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default PatternList;
