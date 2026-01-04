import { useState, type CSSProperties } from 'react';

export interface AimedEmitterConfigData {
  type: 'aimed';
  bulletCount: number;
  fireRate: number;
  aimAtPlayer: boolean;
  bulletSpeed: number;
}

interface AimedEmitterConfigProps {
  config: AimedEmitterConfigData;
  onConfigChange: (config: AimedEmitterConfigData) => void;
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '12px 16px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  label: {
    fontSize: '12px',
    color: '#a6adc8',
  },
  input: {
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
  inputFocus: {
    borderColor: '#89b4fa',
  },
  checkboxField: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  checkbox: {
    width: '16px',
    height: '16px',
    accentColor: '#89b4fa',
  },
};

export function AimedEmitterConfig({ config, onConfigChange }: AimedEmitterConfigProps) {
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleChange = (field: keyof AimedEmitterConfigData, value: number | boolean) => {
    onConfigChange({
      ...config,
      [field]: value,
    });
  };

  return (
    <div data-testid="emitter-aimed-config" style={styles.container}>
      <div style={styles.field}>
        <label style={styles.label}>Bullet Count</label>
        <input
          data-testid="emitter-bullet-count-input"
          type="number"
          min={1}
          max={100}
          value={config.bulletCount}
          onChange={(e) => handleChange('bulletCount', parseInt(e.target.value, 10) || 1)}
          onFocus={() => setFocusedField('bulletCount')}
          onBlur={() => setFocusedField(null)}
          style={{
            ...styles.input,
            ...(focusedField === 'bulletCount' ? styles.inputFocus : {}),
          }}
        />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Fire Rate (shots/sec)</label>
        <input
          data-testid="emitter-rate-input"
          type="number"
          min={0.1}
          max={60}
          step={0.1}
          value={config.fireRate}
          onChange={(e) => handleChange('fireRate', parseFloat(e.target.value) || 0.1)}
          onFocus={() => setFocusedField('fireRate')}
          onBlur={() => setFocusedField(null)}
          style={{
            ...styles.input,
            ...(focusedField === 'fireRate' ? styles.inputFocus : {}),
          }}
        />
      </div>

      <div style={styles.checkboxField}>
        <input
          data-testid="emitter-aim-at-player-toggle"
          type="checkbox"
          checked={config.aimAtPlayer}
          onChange={(e) => handleChange('aimAtPlayer', e.target.checked)}
          style={styles.checkbox}
        />
        <label style={styles.label}>Aim at Player</label>
      </div>
    </div>
  );
}

export default AimedEmitterConfig;
