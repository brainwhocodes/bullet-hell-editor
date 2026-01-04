import { useState, type CSSProperties } from 'react';
import { EditorType } from '../context/ProjectContext';

interface NavItem {
  id: string;
  label: string;
  testId: string;
  editorType?: EditorType;
}

interface NavSection {
  id: string;
  label: string;
  items: NavItem[];
}

interface SidebarProps {
  activeItem?: string;
  onItemClick?: (itemId: string, editorType?: EditorType) => void;
}

const navSections: NavSection[] = [
  {
    id: 'game',
    label: 'Game',
    items: [
      { id: 'levels', label: 'Levels', testId: 'sidebar-nav-levels', editorType: EditorType.Level },
      { id: 'enemies', label: 'Enemies', testId: 'sidebar-nav-enemies', editorType: EditorType.Enemy },
      { id: 'patterns', label: 'Patterns', testId: 'sidebar-nav-patterns', editorType: EditorType.Pattern },
      { id: 'bosses', label: 'Bosses', testId: 'sidebar-nav-bosses', editorType: EditorType.Boss },
      { id: 'player', label: 'Player', testId: 'sidebar-nav-player', editorType: EditorType.Player },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    items: [
      { id: 'vfx', label: 'VFX', testId: 'sidebar-nav-vfx', editorType: EditorType.Vfx },
      { id: 'audio', label: 'Audio', testId: 'sidebar-nav-audio', editorType: EditorType.Audio },
      { id: 'assets', label: 'Assets', testId: 'sidebar-nav-assets', editorType: EditorType.Asset },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: [
      { id: 'timeline', label: 'Timeline', testId: 'sidebar-nav-timeline', editorType: EditorType.Timeline },
      { id: 'scripts', label: 'Scripts', testId: 'sidebar-nav-scripts', editorType: EditorType.Script },
      { id: 'preview', label: 'Preview', testId: 'sidebar-nav-preview', editorType: EditorType.Preview },
      { id: 'settings', label: 'Settings', testId: 'sidebar-nav-settings', editorType: EditorType.Settings },
    ],
  },
];

const styles: Record<string, CSSProperties> = {
  sidebar: {
    width: '240px',
    backgroundColor: '#181825',
    borderRight: '1px solid #313244',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
  },
  header: {
    padding: '16px',
    borderBottom: '1px solid #313244',
  },
  logo: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#cdd6f4',
    margin: 0,
  },
  nav: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px 0',
  },
  section: {
    marginBottom: '8px',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  sectionLabel: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#6c7086',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  sectionToggle: {
    fontSize: '10px',
    color: '#6c7086',
    transition: 'transform 0.2s ease',
  },
  sectionToggleCollapsed: {
    transform: 'rotate(-90deg)',
  },
  sectionItems: {
    overflow: 'hidden',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 16px 8px 24px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
    borderLeftWidth: '3px',
    borderLeftStyle: 'solid',
    borderLeftColor: 'transparent',
  },
  navItemHover: {
    backgroundColor: '#313244',
  },
  navItemActive: {
    backgroundColor: '#313244',
    borderLeftColor: '#89b4fa',
  },
  navItemLabel: {
    fontSize: '13px',
    color: '#a6adc8',
  },
  navItemLabelActive: {
    color: '#cdd6f4',
    fontWeight: 500,
  },
};

export function Sidebar({ activeItem, onItemClick }: SidebarProps) {
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const handleItemClick = (itemId: string, editorType?: EditorType) => {
    onItemClick?.(itemId, editorType);
  };

  return (
    <aside data-testid="sidebar" style={styles.sidebar}>
      <div style={styles.header}>
        <h1 style={styles.logo}>Bullet Editor</h1>
      </div>

      <nav style={styles.nav}>
        {navSections.map((section) => {
          const isCollapsed = collapsedSections.has(section.id);

          return (
            <div key={section.id} style={styles.section}>
              <div
                style={styles.sectionHeader}
                onClick={() => toggleSection(section.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    toggleSection(section.id);
                  }
                }}
              >
                <span style={styles.sectionLabel}>{section.label}</span>
                <span
                  style={{
                    ...styles.sectionToggle,
                    ...(isCollapsed ? styles.sectionToggleCollapsed : {}),
                  }}
                >
                  &#9660;
                </span>
              </div>

              {!isCollapsed && (
                <div style={styles.sectionItems}>
                  {section.items.map((item) => {
                    const isActive = activeItem === item.id;
                    const isHovered = hoveredItem === item.id;

                    return (
                      <div
                        key={item.id}
                        data-testid={item.testId}
                        style={{
                          ...styles.navItem,
                          ...(isHovered ? styles.navItemHover : {}),
                          ...(isActive ? styles.navItemActive : {}),
                        }}
                        onClick={() => handleItemClick(item.id, item.editorType)}
                        onMouseEnter={() => setHoveredItem(item.id)}
                        onMouseLeave={() => setHoveredItem(null)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            handleItemClick(item.id, item.editorType);
                          }
                        }}
                      >
                        <span
                          style={{
                            ...styles.navItemLabel,
                            ...(isActive ? styles.navItemLabelActive : {}),
                          }}
                        >
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
