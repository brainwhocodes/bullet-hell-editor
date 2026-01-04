import { useState, type CSSProperties } from 'react';
import { SymmetryTypeSelect } from './SymmetryTypeSelect';
import type { SymmetryType, SymmetryConfig, MirrorAxis } from '../../types/symmetry';

export interface SymmetryConfigPanelProps {
  config: SymmetryConfig | null;
  onConfigChange: (config: Partial<SymmetryConfig>) => void;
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
  typeSpecificSection: {
    backgroundColor: '#1e1e2e',
    borderRadius: '6px',
    padding: '12px',
    marginTop: '4px',
  },
  select: {
    width: '100%',
    padding: '8px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '6px',
    color: '#cdd6f4',
    fontSize: '13px',
    outline: 'none',
    cursor: 'pointer',
    transition: 'border-color 0.15s ease',
    boxSizing: 'border-box',
  },
  selectFocus: {
    borderColor: '#89b4fa',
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

interface SelectInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
  testId?: string;
}

function SelectInput({
  label,
  value,
  onChange,
  options,
  disabled = false,
  testId,
}: SelectInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div style={styles.inputGroup}>
      <label style={styles.label}>{label}</label>
      <select
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        disabled={disabled}
        style={{
          ...styles.select,
          ...(isFocused ? styles.selectFocus : {}),
          ...(disabled ? styles.inputDisabled : {}),
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function SymmetryConfigPanel({
  config,
  onConfigChange,
  disabled = false,
}: SymmetryConfigPanelProps) {
  if (!config) {
    return (
      <div style={styles.container} data-testid="symmetry-config-panel">
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>&#8859;</div>
          <div style={styles.emptyText}>Select a pattern to configure symmetry</div>
        </div>
      </div>
    );
  }

  const handleTypeChange = (type: SymmetryType) => {
    onConfigChange({ type });
  };

  const renderTypeSpecificConfig = () => {
    switch (config.type) {
      case 'none':
        return null;

      case 'rotational':
        return (
          <div style={styles.typeSpecificSection} data-testid="symmetry-rotational-config">
            <div style={styles.sectionTitle}>Rotational Settings</div>
            <SliderInput
              label="Count"
              value={config.count}
              onChange={(value) => onConfigChange({ count: Math.round(value) })}
              disabled={disabled}
              min={2}
              max={16}
              step={1}
              testId="symmetry-count-input"
            />
            <NumberInput
              label="Angle Offset (degrees)"
              value={config.angleOffset}
              onChange={(value) => onConfigChange({ angleOffset: value })}
              disabled={disabled}
              min={0}
              max={360}
              step={1}
              testId="symmetry-angle-input"
            />
          </div>
        );

      case 'mirror':
        return (
          <div style={styles.typeSpecificSection} data-testid="symmetry-mirror-config">
            <div style={styles.sectionTitle}>Mirror Settings</div>
            <SelectInput
              label="Mirror Axis"
              value={config.mirrorAxis}
              onChange={(value) => onConfigChange({ mirrorAxis: value as MirrorAxis })}
              options={[
                { value: 'horizontal', label: 'Horizontal' },
                { value: 'vertical', label: 'Vertical' },
                { value: 'both', label: 'Both' },
              ]}
              disabled={disabled}
              testId="symmetry-mirror-axis-select"
            />
          </div>
        );

      case 'point':
        return (
          <div style={styles.typeSpecificSection} data-testid="symmetry-point-config">
            <div style={styles.sectionTitle}>Point Settings</div>
            <div style={styles.row}>
              <div style={styles.halfWidth}>
                <NumberInput
                  label="Center X"
                  value={config.centerX}
                  onChange={(value) => onConfigChange({ centerX: value })}
                  disabled={disabled}
                  step={1}
                  testId="symmetry-center-x-input"
                />
              </div>
              <div style={styles.halfWidth}>
                <NumberInput
                  label="Center Y"
                  value={config.centerY}
                  onChange={(value) => onConfigChange({ centerY: value })}
                  disabled={disabled}
                  step={1}
                  testId="symmetry-center-y-input"
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div style={styles.container} data-testid="symmetry-config-panel">
      <div style={styles.configContainer}>
        {/* Symmetry Type Selection */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Symmetry Type</div>
          <SymmetryTypeSelect
            value={config.type}
            onChange={handleTypeChange}
            disabled={disabled}
          />
        </div>

        {config.type !== 'none' && (
          <>
            <div style={styles.divider} />

            {/* Type-Specific Configuration */}
            {renderTypeSpecificConfig()}
          </>
        )}
      </div>
    </div>
  );
}

export default SymmetryConfigPanel;
