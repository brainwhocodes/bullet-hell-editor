import { useState, type CSSProperties } from 'react';

export interface PreviewControlsProps {
  isPlaying: boolean;
  elapsedTime: number;
  bulletCount: number;
  speedMultiplier: number;
  onPlayPause: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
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
  red: '#f38ba8',
};

const speedOptions = [0.25, 0.5, 1, 2];

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 12px',
    backgroundColor: colors.surface0,
    borderRadius: '6px',
    fontSize: '13px',
    color: colors.text,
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
    width: '32px',
    height: '28px',
    backgroundColor: colors.surface1,
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    padding: 0,
    fontSize: '14px',
    transition: 'all 0.15s ease',
  },
  playButton: {
    color: colors.green,
  },
  pauseButton: {
    color: colors.yellow,
  },
  resetButton: {
    color: colors.red,
  },
  buttonHover: {
    backgroundColor: colors.blue,
    color: colors.base,
  },
  separator: {
    width: '1px',
    height: '20px',
    backgroundColor: colors.surface1,
  },
  displayGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  displayItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  label: {
    color: colors.subtext,
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  value: {
    color: colors.text,
    fontFamily: 'monospace',
    fontSize: '13px',
    minWidth: '48px',
  },
  selectContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  select: {
    backgroundColor: colors.surface1,
    border: 'none',
    borderRadius: '4px',
    color: colors.text,
    padding: '4px 8px',
    fontSize: '12px',
    cursor: 'pointer',
    outline: 'none',
  },
};

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(2);
  return mins > 0 ? `${mins}:${secs.padStart(5, '0')}` : `${secs}s`;
}

export function PreviewControls({
  isPlaying,
  elapsedTime,
  bulletCount,
  speedMultiplier,
  onPlayPause,
  onReset,
  onSpeedChange,
}: PreviewControlsProps) {
  const [hoveredButton, setHoveredButton] = useState<'play' | 'reset' | null>(null);

  const handleSpeedChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newSpeed = parseFloat(event.target.value);
    onSpeedChange(newSpeed);
  };

  return (
    <div data-testid="preview-controls" style={styles.container}>
      <div style={styles.buttonGroup}>
        <button
          type="button"
          data-testid="preview-play-button"
          style={{
            ...styles.button,
            ...(isPlaying ? styles.pauseButton : styles.playButton),
            ...(hoveredButton === 'play' ? styles.buttonHover : {}),
          }}
          onClick={onPlayPause}
          onMouseEnter={() => setHoveredButton('play')}
          onMouseLeave={() => setHoveredButton(null)}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '\u2759\u2759' : '\u25B6'}
        </button>
        <button
          type="button"
          data-testid="preview-reset-button"
          style={{
            ...styles.button,
            ...styles.resetButton,
            ...(hoveredButton === 'reset' ? styles.buttonHover : {}),
          }}
          onClick={onReset}
          onMouseEnter={() => setHoveredButton('reset')}
          onMouseLeave={() => setHoveredButton(null)}
          aria-label="Reset"
          title="Reset"
        >
          &#8634;
        </button>
      </div>

      <div style={styles.separator} />

      <div style={styles.displayGroup}>
        <div style={styles.displayItem}>
          <span style={styles.label}>Time</span>
          <span data-testid="preview-time-display" style={styles.value}>
            {formatTime(elapsedTime)}
          </span>
        </div>

        <div style={styles.displayItem}>
          <span style={styles.label}>Bullets</span>
          <span data-testid="preview-bullet-count" style={styles.value}>
            {bulletCount.toLocaleString()}
          </span>
        </div>
      </div>

      <div style={styles.separator} />

      <div style={styles.selectContainer}>
        <span style={styles.label}>Speed</span>
        <select
          data-testid="preview-speed-select"
          style={styles.select}
          value={speedMultiplier}
          onChange={handleSpeedChange}
        >
          {speedOptions.map((speed) => (
            <option key={speed} value={speed}>
              {speed}x
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default PreviewControls;
