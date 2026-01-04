import { type CSSProperties } from 'react';

export interface PatternCanvasProps {
  patternName?: string;
  patternId?: string;
}

const styles: Record<string, CSSProperties> = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#1e1e2e',
    borderRadius: '8px',
    overflow: 'hidden',
    position: 'relative',
  },
  canvas: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    backgroundImage: `
      linear-gradient(rgba(69, 71, 90, 0.3) 1px, transparent 1px),
      linear-gradient(90deg, rgba(69, 71, 90, 0.3) 1px, transparent 1px)
    `,
    backgroundSize: '20px 20px',
    backgroundPosition: 'center center',
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px',
    textAlign: 'center',
  },
  placeholderIcon: {
    fontSize: '64px',
    color: '#45475a',
    marginBottom: '16px',
  },
  placeholderTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#cdd6f4',
    marginBottom: '8px',
  },
  placeholderDescription: {
    fontSize: '14px',
    color: '#6c7086',
    maxWidth: '320px',
  },
  infoBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    backgroundColor: '#181825',
    borderTop: '1px solid #313244',
  },
  infoLabel: {
    fontSize: '12px',
    color: '#6c7086',
  },
  infoValue: {
    fontSize: '12px',
    color: '#a6adc8',
    fontWeight: 500,
  },
};

export function PatternCanvas({ patternName, patternId }: PatternCanvasProps) {
  return (
    <div data-testid="pattern-canvas" style={styles.container}>
      <div style={styles.canvas}>
        {patternName ? (
          <div style={styles.placeholder}>
            <div style={styles.placeholderIcon}>&#9673;</div>
            <div style={styles.placeholderTitle}>{patternName}</div>
            <div style={styles.placeholderDescription}>
              Pattern visualization will be displayed here. Use the timeline and
              properties panel to configure the bullet pattern.
            </div>
          </div>
        ) : (
          <div style={styles.placeholder}>
            <div style={styles.placeholderIcon}>&#9678;</div>
            <div style={styles.placeholderTitle}>No Pattern Selected</div>
            <div style={styles.placeholderDescription}>
              Select a pattern from the list or create a new one to start editing.
            </div>
          </div>
        )}
      </div>

      {patternId && (
        <div style={styles.infoBar}>
          <div>
            <span style={styles.infoLabel}>Pattern ID: </span>
            <span style={styles.infoValue}>{patternId}</span>
          </div>
          <div>
            <span style={styles.infoLabel}>Status: </span>
            <span style={styles.infoValue}>Ready</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatternCanvas;
