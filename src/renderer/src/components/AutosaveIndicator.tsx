import { useState, type CSSProperties } from 'react';

export type AutosaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

export interface AutosaveIndicatorProps {
  status: AutosaveStatus;
  lastSaveTime?: Date;
}

const colors = {
  green: '#a6e3a1',
  yellow: '#f9e2af',
  red: '#f38ba8',
  text: '#cdd6f4',
  subtleText: '#a6adc8',
};

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    color: colors.subtleText,
    cursor: 'default',
    position: 'relative',
  },
  indicator: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  savedIndicator: {
    backgroundColor: colors.green,
  },
  savingIndicator: {
    backgroundColor: colors.subtleText,
  },
  unsavedIndicator: {
    backgroundColor: colors.yellow,
  },
  errorIndicator: {
    backgroundColor: colors.red,
  },
  spinner: {
    width: '10px',
    height: '10px',
    border: `2px solid ${colors.subtleText}`,
    borderTopColor: 'transparent',
    borderRadius: '50%',
    animation: 'autosave-spin 0.8s linear infinite',
  },
  checkmark: {
    color: colors.green,
    fontSize: '12px',
    fontWeight: 'bold',
  },
  tooltip: {
    position: 'absolute',
    bottom: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#313244',
    color: colors.text,
    padding: '6px 10px',
    borderRadius: '4px',
    fontSize: '11px',
    whiteSpace: 'nowrap',
    marginBottom: '4px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
    zIndex: 1000,
  },
  tooltipArrow: {
    position: 'absolute',
    top: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    width: 0,
    height: 0,
    borderLeft: '5px solid transparent',
    borderRight: '5px solid transparent',
    borderTop: '5px solid #313244',
  },
};

const keyframesStyle = `
  @keyframes autosave-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

function formatLastSaveTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);

  if (diffSeconds < 10) {
    return 'Just now';
  } else if (diffSeconds < 60) {
    return `${diffSeconds} seconds ago`;
  } else if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  } else {
    return date.toLocaleString();
  }
}

function getStatusLabel(status: AutosaveStatus): string {
  switch (status) {
    case 'saved':
      return 'Saved';
    case 'saving':
      return 'Saving...';
    case 'unsaved':
      return 'Unsaved';
    case 'error':
      return 'Save failed';
  }
}

function getTooltipText(status: AutosaveStatus, lastSaveTime?: Date): string {
  switch (status) {
    case 'saved':
      return lastSaveTime ? `Last saved: ${formatLastSaveTime(lastSaveTime)}` : 'All changes saved';
    case 'saving':
      return 'Saving changes...';
    case 'unsaved':
      return lastSaveTime
        ? `Unsaved changes. Last saved: ${formatLastSaveTime(lastSaveTime)}`
        : 'You have unsaved changes';
    case 'error':
      return lastSaveTime
        ? `Save failed. Last successful save: ${formatLastSaveTime(lastSaveTime)}`
        : 'Failed to save changes';
  }
}

export function AutosaveIndicator({ status, lastSaveTime }: AutosaveIndicatorProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const renderIndicator = () => {
    switch (status) {
      case 'saved':
        return <span style={styles.checkmark}>&#10003;</span>;
      case 'saving':
        return <span style={styles.spinner} />;
      case 'unsaved':
        return (
          <span
            style={{
              ...styles.indicator,
              ...styles.unsavedIndicator,
            }}
          />
        );
      case 'error':
        return (
          <span
            style={{
              ...styles.indicator,
              ...styles.errorIndicator,
            }}
          />
        );
    }
  };

  return (
    <>
      <style>{keyframesStyle}</style>
      <div
        data-testid="autosave-indicator"
        style={styles.container}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {renderIndicator()}
        <span>{getStatusLabel(status)}</span>
        {showTooltip && (
          <div style={styles.tooltip as CSSProperties}>
            {getTooltipText(status, lastSaveTime)}
            <div style={styles.tooltipArrow as CSSProperties} />
          </div>
        )}
      </div>
    </>
  );
}

export default AutosaveIndicator;
