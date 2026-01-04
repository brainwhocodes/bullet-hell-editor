import { useState, useRef, useEffect, type CSSProperties } from 'react';

export interface PropertyItem {
  key: string;
  label: string;
  value: string | number | boolean;
  type: 'text' | 'number' | 'boolean' | 'color' | 'select';
  options?: string[];
}

export interface PropertyGroup {
  id: string;
  label: string;
  properties: PropertyItem[];
}

interface PropertiesPanelProps {
  title?: string;
  groups?: PropertyGroup[];
  selectedItem?: {
    type: string;
    name: string;
  };
  onPropertyChange?: (key: string, value: string | number | boolean) => void;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
}

const styles: Record<string, CSSProperties> = {
  panel: {
    backgroundColor: '#181825',
    borderLeft: '1px solid #313244',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  resizeHandle: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '4px',
    cursor: 'ew-resize',
    backgroundColor: 'transparent',
    transition: 'background-color 0.15s ease',
    zIndex: 10,
  },
  resizeHandleHover: {
    backgroundColor: '#89b4fa',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid #313244',
    flexShrink: 0,
  },
  headerTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#cdd6f4',
    margin: 0,
  },
  collapseButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: '#6c7086',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  collapseButtonHover: {
    backgroundColor: '#313244',
    color: '#cdd6f4',
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px 0',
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
  selectedInfo: {
    padding: '12px 16px',
    borderBottom: '1px solid #313244',
    backgroundColor: '#1e1e2e',
  },
  selectedType: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#6c7086',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '4px',
  },
  selectedName: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#cdd6f4',
  },
  group: {
    marginBottom: '8px',
  },
  groupHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  groupLabel: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#6c7086',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  groupToggle: {
    fontSize: '10px',
    color: '#6c7086',
    transition: 'transform 0.2s ease',
  },
  groupToggleCollapsed: {
    transform: 'rotate(-90deg)',
  },
  groupContent: {
    padding: '0 16px 8px',
  },
  property: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginBottom: '12px',
  },
  propertyLabel: {
    fontSize: '12px',
    color: '#a6adc8',
  },
  propertyInput: {
    width: '100%',
    padding: '6px 10px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '13px',
    outline: 'none',
    transition: 'border-color 0.15s ease',
  },
  propertyInputFocus: {
    borderColor: '#89b4fa',
  },
  propertyCheckbox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  checkbox: {
    width: '16px',
    height: '16px',
    accentColor: '#89b4fa',
  },
  collapsedPanel: {
    width: '40px',
    backgroundColor: '#181825',
    borderLeft: '1px solid #313244',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: '12px',
  },
  expandButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: '#6c7086',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    writingMode: 'vertical-rl',
    textOrientation: 'mixed',
  },
  expandButtonHover: {
    backgroundColor: '#313244',
    color: '#cdd6f4',
  },
};

export function PropertiesPanel({
  title = 'Properties',
  groups = [],
  selectedItem,
  onPropertyChange,
  defaultWidth = 280,
  minWidth = 200,
  maxWidth = 400,
}: PropertiesPanelProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [width, setWidth] = useState(defaultWidth);
  const [isResizing, setIsResizing] = useState(false);
  const [isResizeHovered, setIsResizeHovered] = useState(false);
  const [isCollapseHovered, setIsCollapseHovered] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const [focusedInput, setFocusedInput] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const panelRect = panelRef.current?.getBoundingClientRect();
      if (!panelRect) return;

      const newWidth = panelRect.right - e.clientX;
      setWidth(Math.min(maxWidth, Math.max(minWidth, newWidth)));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, minWidth, maxWidth]);

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  const handlePropertyChange = (key: string, value: string | number | boolean) => {
    onPropertyChange?.(key, value);
  };

  if (isCollapsed) {
    return (
      <div data-testid="properties-panel" style={styles.collapsedPanel}>
        <button
          type="button"
          style={{
            ...styles.expandButton,
            ...(isCollapseHovered ? styles.expandButtonHover : {}),
          }}
          onClick={() => setIsCollapsed(false)}
          onMouseEnter={() => setIsCollapseHovered(true)}
          onMouseLeave={() => setIsCollapseHovered(false)}
          aria-label="Expand properties panel"
        >
          Properties
        </button>
      </div>
    );
  }

  return (
    <div
      ref={panelRef}
      data-testid="properties-panel"
      style={{ ...styles.panel, width: `${width}px` }}
    >
      <div
        style={{
          ...styles.resizeHandle,
          ...(isResizeHovered || isResizing ? styles.resizeHandleHover : {}),
        }}
        onMouseDown={() => setIsResizing(true)}
        onMouseEnter={() => setIsResizeHovered(true)}
        onMouseLeave={() => setIsResizeHovered(false)}
      />

      <div style={styles.header}>
        <h2 style={styles.headerTitle}>{title}</h2>
        <button
          type="button"
          style={{
            ...styles.collapseButton,
            ...(isCollapseHovered ? styles.collapseButtonHover : {}),
          }}
          onClick={() => setIsCollapsed(true)}
          onMouseEnter={() => setIsCollapseHovered(true)}
          onMouseLeave={() => setIsCollapseHovered(false)}
          aria-label="Collapse properties panel"
        >
          &#10095;
        </button>
      </div>

      {selectedItem && (
        <div style={styles.selectedInfo}>
          <div style={styles.selectedType}>{selectedItem.type}</div>
          <div style={styles.selectedName}>{selectedItem.name}</div>
        </div>
      )}

      <div style={styles.content}>
        {!selectedItem && groups.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#9776;</div>
            <div style={styles.emptyText}>Select an item to view its properties</div>
          </div>
        ) : (
          groups.map((group) => {
            const isGroupCollapsed = collapsedGroups.has(group.id);

            return (
              <div key={group.id} style={styles.group}>
                <div
                  style={styles.groupHeader}
                  onClick={() => toggleGroup(group.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      toggleGroup(group.id);
                    }
                  }}
                >
                  <span style={styles.groupLabel}>{group.label}</span>
                  <span
                    style={{
                      ...styles.groupToggle,
                      ...(isGroupCollapsed ? styles.groupToggleCollapsed : {}),
                    }}
                  >
                    &#9660;
                  </span>
                </div>

                {!isGroupCollapsed && (
                  <div style={styles.groupContent}>
                    {group.properties.map((prop) => (
                      <div key={prop.key} style={styles.property}>
                        {prop.type === 'boolean' ? (
                          <label style={styles.propertyCheckbox}>
                            <input
                              type="checkbox"
                              style={styles.checkbox}
                              checked={prop.value as boolean}
                              onChange={(e) =>
                                handlePropertyChange(prop.key, e.target.checked)
                              }
                            />
                            <span style={styles.propertyLabel}>{prop.label}</span>
                          </label>
                        ) : (
                          <>
                            <label style={styles.propertyLabel}>{prop.label}</label>
                            {prop.type === 'select' && prop.options ? (
                              <select
                                style={{
                                  ...styles.propertyInput,
                                  ...(focusedInput === prop.key
                                    ? styles.propertyInputFocus
                                    : {}),
                                }}
                                value={prop.value as string}
                                onChange={(e) =>
                                  handlePropertyChange(prop.key, e.target.value)
                                }
                                onFocus={() => setFocusedInput(prop.key)}
                                onBlur={() => setFocusedInput(null)}
                              >
                                {prop.options.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type={
                                  prop.type === 'number'
                                    ? 'number'
                                    : prop.type === 'color'
                                      ? 'color'
                                      : 'text'
                                }
                                style={{
                                  ...styles.propertyInput,
                                  ...(focusedInput === prop.key
                                    ? styles.propertyInputFocus
                                    : {}),
                                  ...(prop.type === 'color'
                                    ? { padding: '2px', height: '32px' }
                                    : {}),
                                }}
                                value={prop.value as string | number}
                                onChange={(e) =>
                                  handlePropertyChange(
                                    prop.key,
                                    prop.type === 'number'
                                      ? parseFloat(e.target.value)
                                      : e.target.value
                                  )
                                }
                                onFocus={() => setFocusedInput(prop.key)}
                                onBlur={() => setFocusedInput(null)}
                              />
                            )}
                          </>
                        )}
                      </div>
                    ))}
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

export default PropertiesPanel;
