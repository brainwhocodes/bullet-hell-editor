import { useState, type CSSProperties } from 'react';
import { MotionTypeSelect, type MotionType } from './MotionTypeSelect';
import { SpeedCurveSelect, type SpeedCurve } from './SpeedCurveSelect';

export interface MotionConfig {
  type: MotionType;
  speedCurve: SpeedCurve;
  initialSpeed: number;
  finalSpeed: number;
  acceleration: number;
  rotationSpeed: number;
  inheritAngle: boolean;
  // Type-specific configs
  curvature?: number;
  homingStrength?: number;
  waveAmplitude?: number;
  waveFrequency?: number;
  expansionRate?: number;
}

export interface MotionConfigPanelProps {
  config: MotionConfig | null;
  onConfigChange: (config: Partial<MotionConfig>) => void;
  disabled?: boolean;
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    padding: '16px',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  sectionTitle: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#6c7086',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '4px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  label: {
    fontSize: '12px',
    color: '#a6adc8',
    fontWeight: 500,
  },
  input: {
    width: '100%',
    padding: '8px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '6px',
    color: '#cdd6f4',
    fontSize: '13px',
    outline: 'none',
    transition: 'border-color 0.15s ease',
    boxSizing: 'border-box',
  },
  inputFocus: {
    borderColor: '#89b4fa',
  },
  inputDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
  row: {
    display: 'flex',
    gap: '12px',
  },
  halfWidth: {
    flex: 1,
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
  configContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  divider: {
    height: '1px',
    backgroundColor: '#313244',
    margin: '4px 0',
  },
  sliderContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  sliderRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  slider: {
    flex: 1,
    height: '4px',
    WebkitAppearance: 'none',
    appearance: 'none',
    backgroundColor: '#45475a',
    borderRadius: '2px',
    outline: 'none',
    cursor: 'pointer',
  },
  sliderValue: {
    minWidth: '40px',
    fontSize: '12px',
    color: '#a6adc8',
    textAlign: 'right',
  },
  toggleContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 0',
  },
  toggleLabel: {
    fontSize: '12px',
    color: '#a6adc8',
    fontWeight: 500,
  },
  toggle: {
    position: 'relative',
    width: '36px',
    height: '20px',
    backgroundColor: '#45475a',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    border: 'none',
    outline: 'none',
    padding: 0,
  },
  toggleActive: {
    backgroundColor: '#89b4fa',
  },
  toggleKnob: {
    position: 'absolute',
    top: '2px',
    left: '2px',
    width: '16px',
    height: '16px',
    backgroundColor: '#cdd6f4',
    borderRadius: '50%',
    transition: 'transform 0.2s ease',
  },
  toggleKnobActive: {
    transform: 'translateX(16px)',
  },
  typeSpecificSection: {
    backgroundColor: '#1e1e2e',
    borderRadius: '6px',
    padding: '12px',
    marginTop: '4px',
  },
};

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
  testId?: string;
}

function NumberInput({
  label,
  value,
  onChange,
  disabled = false,
  min,
  max,
  step = 1,
  testId,
}: NumberInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div style={styles.inputGroup}>
      <label style={styles.label}>{label}</label>
      <input
        type="number"
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        style={{
          ...styles.input,
          ...(isFocused ? styles.inputFocus : {}),
          ...(disabled ? styles.inputDisabled : {}),
        }}
      />
    </div>
  );
}

interface SliderInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  min: number;
  max: number;
  step?: number;
  testId?: string;
  unit?: string;
}

function SliderInput({
  label,
  value,
  onChange,
  disabled = false,
  min,
  max,
  step = 1,
  testId,
  unit = '',
}: SliderInputProps) {
  return (
    <div style={styles.sliderContainer}>
      <label style={styles.label}>{label}</label>
      <div style={styles.sliderRow}>
        <input
          type="range"
          data-testid={testId}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          style={{
            ...styles.slider,
            ...(disabled ? styles.inputDisabled : {}),
          }}
        />
        <span style={styles.sliderValue}>
          {value.toFixed(step < 1 ? 1 : 0)}{unit}
        </span>
      </div>
    </div>
  );
}

interface ToggleInputProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  testId?: string;
}

function ToggleInput({
  label,
  value,
  onChange,
  disabled = false,
  testId,
}: ToggleInputProps) {
  return (
    <div style={styles.toggleContainer}>
      <span style={styles.toggleLabel}>{label}</span>
      <button
        type="button"
        data-testid={testId}
        onClick={() => !disabled && onChange(!value)}
        disabled={disabled}
        style={{
          ...styles.toggle,
          ...(value ? styles.toggleActive : {}),
          ...(disabled ? styles.inputDisabled : {}),
        }}
        aria-pressed={value}
      >
        <span
          style={{
            ...styles.toggleKnob,
            ...(value ? styles.toggleKnobActive : {}),
          }}
        />
      </button>
    </div>
  );
}

export function MotionConfigPanel({
  config,
  onConfigChange,
  disabled = false,
}: MotionConfigPanelProps) {
  if (!config) {
    return (
      <div style={styles.container} data-testid="motion-config-panel">
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>&#10132;</div>
          <div style={styles.emptyText}>Select a bullet to configure its motion</div>
        </div>
      </div>
    );
  }

  const handleTypeChange = (type: MotionType) => {
    onConfigChange({ type });
  };

  const handleSpeedCurveChange = (speedCurve: SpeedCurve) => {
    onConfigChange({ speedCurve });
  };

  const renderTypeSpecificConfig = () => {
    switch (config.type) {
      case 'linear':
        return (
          <div style={styles.typeSpecificSection} data-testid="motion-linear-config">
            <div style={styles.sectionTitle}>Linear Motion</div>
            <NumberInput
              label="Speed"
              value={config.initialSpeed}
              onChange={(value) => onConfigChange({ initialSpeed: Math.max(0, value) })}
              disabled={disabled}
              min={0}
              max={1000}
              step={10}
              testId="motion-linear-speed"
            />
          </div>
        );

      case 'curved':
        return (
          <div style={styles.typeSpecificSection} data-testid="motion-curved-config">
            <div style={styles.sectionTitle}>Curved Motion</div>
            <SliderInput
              label="Curvature"
              value={config.curvature ?? 0}
              onChange={(value) => onConfigChange({ curvature: value })}
              disabled={disabled}
              min={-100}
              max={100}
              step={1}
              testId="motion-curvature-slider"
            />
          </div>
        );

      case 'homing':
        return (
          <div style={styles.typeSpecificSection} data-testid="motion-homing-config">
            <div style={styles.sectionTitle}>Homing Motion</div>
            <SliderInput
              label="Homing Strength"
              value={config.homingStrength ?? 50}
              onChange={(value) => onConfigChange({ homingStrength: value })}
              disabled={disabled}
              min={0}
              max={100}
              step={1}
              testId="motion-homing-strength-slider"
              unit="%"
            />
          </div>
        );

      case 'wave':
        return (
          <div style={styles.typeSpecificSection} data-testid="motion-wave-config">
            <div style={styles.sectionTitle}>Wave Motion</div>
            <SliderInput
              label="Amplitude"
              value={config.waveAmplitude ?? 20}
              onChange={(value) => onConfigChange({ waveAmplitude: value })}
              disabled={disabled}
              min={0}
              max={100}
              step={1}
              testId="motion-wave-amplitude-slider"
              unit="px"
            />
            <SliderInput
              label="Frequency"
              value={config.waveFrequency ?? 1}
              onChange={(value) => onConfigChange({ waveFrequency: value })}
              disabled={disabled}
              min={0.1}
              max={10}
              step={0.1}
              testId="motion-wave-frequency-slider"
              unit="Hz"
            />
          </div>
        );

      case 'spiral':
        return (
          <div style={styles.typeSpecificSection} data-testid="motion-spiral-config">
            <div style={styles.sectionTitle}>Spiral Motion</div>
            <SliderInput
              label="Expansion Rate"
              value={config.expansionRate ?? 10}
              onChange={(value) => onConfigChange({ expansionRate: value })}
              disabled={disabled}
              min={0}
              max={50}
              step={1}
              testId="motion-expansion-rate-slider"
              unit="px/s"
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div style={styles.container} data-testid="motion-config-panel">
      <div style={styles.configContainer}>
        {/* Motion Type Selection */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Motion Type</div>
          <MotionTypeSelect
            value={config.type}
            onChange={handleTypeChange}
            disabled={disabled}
          />
        </div>

        {/* Speed Curve Selection */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Speed Curve</div>
          <SpeedCurveSelect
            value={config.speedCurve}
            onChange={handleSpeedCurveChange}
            disabled={disabled}
          />
        </div>

        <div style={styles.divider} />

        {/* Speed Settings */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Speed Settings</div>
          <div style={styles.row}>
            <div style={styles.halfWidth}>
              <NumberInput
                label="Initial Speed"
                value={config.initialSpeed}
                onChange={(value) => onConfigChange({ initialSpeed: Math.max(0, value) })}
                disabled={disabled}
                min={0}
                max={1000}
                step={10}
                testId="motion-initial-speed"
              />
            </div>
            <div style={styles.halfWidth}>
              <NumberInput
                label="Final Speed"
                value={config.finalSpeed}
                onChange={(value) => onConfigChange({ finalSpeed: Math.max(0, value) })}
                disabled={disabled}
                min={0}
                max={1000}
                step={10}
                testId="motion-final-speed"
              />
            </div>
          </div>
          <NumberInput
            label="Acceleration"
            value={config.acceleration}
            onChange={(value) => onConfigChange({ acceleration: value })}
            disabled={disabled}
            min={-500}
            max={500}
            step={10}
            testId="motion-acceleration"
          />
        </div>

        <div style={styles.divider} />

        {/* Rotation Controls */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Rotation</div>
          <NumberInput
            label="Rotation Speed (deg/sec)"
            value={config.rotationSpeed}
            onChange={(value) => onConfigChange({ rotationSpeed: value })}
            disabled={disabled}
            min={-720}
            max={720}
            step={10}
            testId="motion-rotation-speed"
          />
          <ToggleInput
            label="Inherit Emitter Angle"
            value={config.inheritAngle}
            onChange={(value) => onConfigChange({ inheritAngle: value })}
            disabled={disabled}
            testId="motion-inherit-angle-toggle"
          />
        </div>

        <div style={styles.divider} />

        {/* Type-Specific Configuration */}
        {renderTypeSpecificConfig()}
      </div>
    </div>
  );
}

export default MotionConfigPanel;
