import type { CSSProperties } from 'react';

interface RecoveryDialogProps {
  isOpen: boolean;
  onRestore: () => void;
  onDiscard: () => void;
  lastSaveTime?: number | null;
}

const styles: Record<string, CSSProperties> = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  dialog: {
    backgroundColor: '#1e1e2e',
    borderRadius: '12px',
    padding: '24px',
    width: '100%',
    maxWidth: '420px',
    border: '1px solid #45475a',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
  },
  iconContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '16px',
  },
  icon: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    backgroundColor: '#f9e2af',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
  },
  title: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#cdd6f4',
    marginBottom: '12px',
    textAlign: 'center',
  },
  description: {
    fontSize: '14px',
    color: '#a6adc8',
    marginBottom: '16px',
    textAlign: 'center',
    lineHeight: 1.5,
  },
  timestamp: {
    fontSize: '13px',
    color: '#89b4fa',
    marginBottom: '24px',
    textAlign: 'center',
    padding: '8px 12px',
    backgroundColor: '#313244',
    borderRadius: '6px',
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'center',
    gap: '12px',
  },
  discardButton: {
    padding: '10px 20px',
    backgroundColor: 'transparent',
    border: '1px solid #45475a',
    borderRadius: '6px',
    color: '#a6adc8',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  restoreButton: {
    padding: '10px 20px',
    backgroundColor: '#89b4fa',
    border: 'none',
    borderRadius: '6px',
    color: '#1e1e2e',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
};

function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  const timeStr = date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isToday) {
    return `Today at ${timeStr}`;
  }

  const dateStr = date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });

  return `${dateStr} at ${timeStr}`;
}

export function RecoveryDialog({
  isOpen,
  onRestore,
  onDiscard,
  lastSaveTime,
}: RecoveryDialogProps) {
  if (!isOpen) {
    return null;
  }

  const handleOverlayClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      onDiscard();
    }
  };

  return (
    <div
      style={styles.overlay}
      onClick={handleOverlayClick}
      data-testid="recovery-dialog"
    >
      <div
        style={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="recovery-dialog-title"
      >
        <div style={styles.iconContainer}>
          <div style={styles.icon}>!</div>
        </div>

        <h2 id="recovery-dialog-title" style={styles.title}>
          Recover Unsaved Work?
        </h2>

        <p style={styles.description}>
          It looks like the application closed unexpectedly. Would you like to
          restore your previous session?
        </p>

        {lastSaveTime && (
          <div style={styles.timestamp}>
            Last saved: {formatTimestamp(lastSaveTime)}
          </div>
        )}

        <div style={styles.buttonGroup}>
          <button
            type="button"
            data-testid="recovery-discard-button"
            style={styles.discardButton}
            onClick={onDiscard}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#45475a';
              e.currentTarget.style.color = '#cdd6f4';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#a6adc8';
            }}
          >
            Discard
          </button>
          <button
            type="button"
            data-testid="recovery-restore-button"
            style={styles.restoreButton}
            onClick={onRestore}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#74a8f7';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#89b4fa';
            }}
          >
            Restore
          </button>
        </div>
      </div>
    </div>
  );
}

export default RecoveryDialog;
