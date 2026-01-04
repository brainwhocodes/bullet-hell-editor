import { useState, type CSSProperties } from 'react';

export interface HistoryCommand {
  id: string;
  name: string;
  timestamp?: number;
}

interface HistoryPanelProps {
  commands: HistoryCommand[];
  currentIndex: number;
  onJumpTo?: (index: number) => void;
  title?: string;
}

const styles: Record<string, CSSProperties> = {
  panel: {
    backgroundColor: '#181825',
    borderLeft: '1px solid #313244',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    width: '240px',
    overflow: 'hidden',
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
  commandItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 16px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
    borderLeftWidth: '3px',
    borderLeftStyle: 'solid',
    borderLeftColor: 'transparent',
    gap: '8px',
  },
  commandItemHover: {
    backgroundColor: '#313244',
  },
  commandItemCurrent: {
    backgroundColor: '#1e1e2e',
    borderLeftColor: '#89b4fa',
  },
  commandItemFuture: {
    opacity: 0.5,
  },
  commandIndicator: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#45475a',
    flexShrink: 0,
  },
  commandIndicatorCurrent: {
    backgroundColor: '#89b4fa',
  },
  commandIndicatorPast: {
    backgroundColor: '#a6e3a1',
  },
  commandName: {
    fontSize: '13px',
    color: '#a6adc8',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    flex: 1,
  },
  commandNameCurrent: {
    color: '#cdd6f4',
    fontWeight: 500,
  },
  commandIndex: {
    fontSize: '11px',
    color: '#6c7086',
    flexShrink: 0,
  },
};

export function HistoryPanel({
  commands,
  currentIndex,
  onJumpTo,
  title = 'History',
}: HistoryPanelProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const handleJumpTo = (index: number) => {
    if (onJumpTo) {
      onJumpTo(index);
    }
  };

  return (
    <div data-testid="history-panel" style={styles.panel}>
      <div style={styles.header}>
        <h2 style={styles.headerTitle}>{title}</h2>
      </div>

      <div style={styles.content}>
        {commands.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#128203;</div>
            <div style={styles.emptyText}>No commands in history</div>
          </div>
        ) : (
          commands.map((command, index) => {
            const isCurrent = index === currentIndex;
            const isPast = index < currentIndex;
            const isFuture = index > currentIndex;
            const isHovered = index === hoveredIndex;

            return (
              <div
                key={command.id}
                data-testid={`history-item-${index}`}
                style={{
                  ...styles.commandItem,
                  ...(isHovered && !isCurrent ? styles.commandItemHover : {}),
                  ...(isCurrent ? styles.commandItemCurrent : {}),
                  ...(isFuture ? styles.commandItemFuture : {}),
                }}
                onClick={() => handleJumpTo(index)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleJumpTo(index);
                  }
                }}
              >
                <span
                  style={{
                    ...styles.commandIndicator,
                    ...(isCurrent ? styles.commandIndicatorCurrent : {}),
                    ...(isPast ? styles.commandIndicatorPast : {}),
                  }}
                />
                <span
                  style={{
                    ...styles.commandName,
                    ...(isCurrent ? styles.commandNameCurrent : {}),
                  }}
                >
                  {command.name}
                </span>
                <span style={styles.commandIndex}>#{index + 1}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default HistoryPanel;
