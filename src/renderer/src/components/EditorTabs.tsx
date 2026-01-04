import { useState, useRef, useEffect, type CSSProperties } from 'react';

export interface EditorTab {
  id: string;
  title: string;
  type: string;
  isDirty?: boolean;
}

interface EditorTabsProps {
  tabs: EditorTab[];
  activeTabId?: string;
  onTabClick?: (tabId: string) => void;
  onTabClose?: (tabId: string) => void;
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#181825',
    borderBottom: '1px solid #313244',
    height: '40px',
    overflow: 'hidden',
  },
  tabsWrapper: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  tabsScrollContainer: {
    display: 'flex',
    overflowX: 'auto',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
  },
  tab: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '0 16px',
    height: '40px',
    cursor: 'pointer',
    borderRight: '1px solid #313244',
    backgroundColor: 'transparent',
    transition: 'background-color 0.15s ease',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  tabHover: {
    backgroundColor: '#1e1e2e',
  },
  tabActive: {
    backgroundColor: '#1e1e2e',
    borderBottom: '2px solid #89b4fa',
    marginBottom: '-1px',
  },
  tabTitle: {
    fontSize: '13px',
    color: '#a6adc8',
  },
  tabTitleActive: {
    color: '#cdd6f4',
  },
  tabDirtyIndicator: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#f9e2af',
  },
  closeButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '16px',
    height: '16px',
    borderRadius: '4px',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#6c7086',
    fontSize: '14px',
    cursor: 'pointer',
    padding: 0,
    transition: 'all 0.15s ease',
  },
  closeButtonHover: {
    backgroundColor: '#45475a',
    color: '#cdd6f4',
  },
  overflowButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '40px',
    backgroundColor: 'transparent',
    border: 'none',
    borderLeft: '1px solid #313244',
    color: '#6c7086',
    cursor: 'pointer',
    flexShrink: 0,
  },
  overflowButtonHover: {
    backgroundColor: '#1e1e2e',
    color: '#cdd6f4',
  },
  emptyState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    color: '#6c7086',
    fontSize: '13px',
  },
};

export function EditorTabs({ tabs, activeTabId, onTabClick, onTabClose }: EditorTabsProps) {
  const [hoveredTabId, setHoveredTabId] = useState<string | null>(null);
  const [hoveredCloseId, setHoveredCloseId] = useState<string | null>(null);
  const [showOverflow, setShowOverflow] = useState(false);
  const [isOverflowHovered, setIsOverflowHovered] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkOverflow = () => {
      const container = scrollContainerRef.current;
      if (container) {
        setShowOverflow(container.scrollWidth > container.clientWidth);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [tabs]);

  const handleTabClick = (tabId: string) => {
    onTabClick?.(tabId);
  };

  const handleCloseClick = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    onTabClose?.(tabId);
  };

  const scrollToEnd = () => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTo({ left: container.scrollWidth, behavior: 'smooth' });
    }
  };

  if (tabs.length === 0) {
    return (
      <div data-testid="editor-tabs" style={styles.container}>
        <div style={styles.emptyState}>No open editors</div>
      </div>
    );
  }

  return (
    <div data-testid="editor-tabs" style={styles.container}>
      <div style={styles.tabsWrapper}>
        <div
          ref={scrollContainerRef}
          style={{
            ...styles.tabsScrollContainer,
            // Hide scrollbar in webkit browsers
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            const isHovered = tab.id === hoveredTabId;

            return (
              <div
                key={tab.id}
                data-testid={`editor-tab-${tab.id}`}
                style={{
                  ...styles.tab,
                  ...(isHovered && !isActive ? styles.tabHover : {}),
                  ...(isActive ? styles.tabActive : {}),
                }}
                onClick={() => handleTabClick(tab.id)}
                onMouseEnter={() => setHoveredTabId(tab.id)}
                onMouseLeave={() => setHoveredTabId(null)}
                role="tab"
                tabIndex={0}
                aria-selected={isActive}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleTabClick(tab.id);
                  }
                }}
              >
                <span
                  style={{
                    ...styles.tabTitle,
                    ...(isActive ? styles.tabTitleActive : {}),
                  }}
                >
                  {tab.title}
                </span>

                {tab.isDirty && <span style={styles.tabDirtyIndicator} />}

                <button
                  type="button"
                  style={{
                    ...styles.closeButton,
                    ...(hoveredCloseId === tab.id ? styles.closeButtonHover : {}),
                  }}
                  onClick={(e) => handleCloseClick(e, tab.id)}
                  onMouseEnter={() => setHoveredCloseId(tab.id)}
                  onMouseLeave={() => setHoveredCloseId(null)}
                  aria-label={`Close ${tab.title}`}
                >
                  &#10005;
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {showOverflow && (
        <button
          type="button"
          style={{
            ...styles.overflowButton,
            ...(isOverflowHovered ? styles.overflowButtonHover : {}),
          }}
          onClick={scrollToEnd}
          onMouseEnter={() => setIsOverflowHovered(true)}
          onMouseLeave={() => setIsOverflowHovered(false)}
          aria-label="More tabs"
        >
          &#8230;
        </button>
      )}
    </div>
  );
}

export default EditorTabs;
