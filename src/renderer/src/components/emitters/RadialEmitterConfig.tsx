import { useState, type CSSProperties } from 'react';

export interface RadialEmitterConfigData {
  type: 'radial';
  bulletCount: number;
  spreadAngle: number;
  fireRate: number;
  startAngle: number;
  bulletSpeed: number;
}

interface RadialEmitterConfigProps {
  config: RadialEmitterConfigData;
  onConfigChange: (config: RadialEmitterConfigData) => void;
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
};

export function RadialEmitterConfig({ config, onConfigChange }: RadialEmitterConfigProps) {
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleChange = (field: keyof RadialEmitterConfigData, value: number) => {
    onConfigChange({
      ...config,
      [field]: value,
    });
  };

  return (
    <div data-testid="emitter-radial-config" style={styles.container}>
      <div style={styles.field}>
        <label style={styles.label}>Bullet Count</label>
        <input
          data-testid="emitter-bullet-count-input"
          type="number"
          min={1}
          max={360}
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
        <label style={styles.label}>Spread Angle (degrees)</label>
        <input
          data-testid="emitter-spread-input"
          type="number"
          min={0}
          max={360}
          value={config.spreadAngle}
          onChange={(e) => handleChange('spreadAngle', parseFloat(e.target.value) || 0)}
          onFocus={() => setFocusedField('spreadAngle')}
          onBlur={() => setFocusedField(null)}
          style={{
            ...styles.input,
            ...(focusedField === 'spreadAngle' ? styles.inputFocus : {}),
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

      <div style={styles.field}>
        <label style={styles.label}>Start Angle (degrees)</label>
        <input
          type="number"
          min={0}
          max={360}
          value={config.startAngle}
          onChange={(e) => handleChange('startAngle', parseFloat(e.target.value) || 0)}
          onFocus={() => setFocusedField('startAngle')}
          onBlur={() => setFocusedField(null)}
          style={{
            ...styles.input,
            ...(focusedField === 'startAngle' ? styles.inputFocus : {}),
          }}
        />
      </div>
    </div>
  );
}

export default RadialEmitterConfig;
