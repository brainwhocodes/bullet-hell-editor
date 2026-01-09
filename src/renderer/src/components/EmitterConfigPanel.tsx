import { useState, type CSSProperties } from 'react';
import type { EmitterConfig, EmitterType } from '../services/PatternService';
import { EmitterTypeSelect } from './EmitterTypeSelect';
import { RadialEmitterConfig } from './emitters/RadialEmitterConfig';
import { ArcEmitterConfig } from './emitters/ArcEmitterConfig';
import { AimedEmitterConfig } from './emitters/AimedEmitterConfig';
import { SpiralEmitterConfig } from './emitters/SpiralEmitterConfig';
import { RingEmitterConfig } from './emitters/RingEmitterConfig';

interface EmitterConfigPanelProps {
  emitterConfig: EmitterConfig | null;
  onConfigChange: (config: Partial<EmitterConfig>) => void;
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
  subPanelContainer: {
    marginTop: '8px',
    marginLeft: '-16px',
    marginRight: '-16px',
    borderTop: '1px solid #313244',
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

export function EmitterConfigPanel({
  emitterConfig,
  onConfigChange,
  disabled = false,
}: EmitterConfigPanelProps) {
  if (!emitterConfig) {
    return (
      <div style={styles.container}>
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>&#9881;</div>
          <div style={styles.emptyText}>Select an emitter to configure its properties</div>
        </div>
      </div>
    );
  }

  const handleTypeChange = (type: EmitterType) => {
    onConfigChange({ type });
  };

  const renderTypeSpecificConfig = () => {
    switch (emitterConfig.type) {
      case 'radial':
        return (
          <RadialEmitterConfig
            config={{
              type: 'radial',
              bulletCount: emitterConfig.bulletCount,
              spreadAngle: emitterConfig.spreadAngle,
              fireRate: emitterConfig.fireRate,
              startAngle: (emitterConfig as EmitterConfig & { startAngle?: number }).startAngle || 0,
              bulletSpeed: emitterConfig.bulletSpeed,
            }}
            onConfigChange={(config) =>
              onConfigChange({
                bulletCount: config.bulletCount,
                spreadAngle: config.spreadAngle,
                fireRate: config.fireRate,
                bulletSpeed: config.bulletSpeed,
                startAngle: config.startAngle,
              })
            }
          />
        );
      case 'arc':
        return (
          <ArcEmitterConfig
            config={{
              type: 'arc',
              bulletCount: emitterConfig.bulletCount,
              startAngle: (emitterConfig as EmitterConfig & { startAngle?: number }).startAngle || 0,
              endAngle: (emitterConfig as EmitterConfig & { endAngle?: number }).endAngle || 180,
              fireRate: emitterConfig.fireRate,
              bulletSpeed: emitterConfig.bulletSpeed,
            }}
            onConfigChange={(config) =>
              onConfigChange({
                bulletCount: config.bulletCount,
                fireRate: config.fireRate,
                bulletSpeed: config.bulletSpeed,
                startAngle: config.startAngle,
                endAngle: config.endAngle,
              })
            }
          />
        );
      case 'aimed':
        return (
          <AimedEmitterConfig
            config={{
              type: 'aimed',
              bulletCount: emitterConfig.bulletCount,
              fireRate: emitterConfig.fireRate,
              aimAtPlayer:
                (emitterConfig as EmitterConfig & { aimAtPlayer?: boolean }).aimAtPlayer ?? true,
              bulletSpeed: emitterConfig.bulletSpeed,
            }}
            onConfigChange={(config) =>
              onConfigChange({
                bulletCount: config.bulletCount,
                fireRate: config.fireRate,
                bulletSpeed: config.bulletSpeed,
                aimAtPlayer: config.aimAtPlayer,
              })
            }
          />
        );
      case 'spiral':
        return (
          <SpiralEmitterConfig
            config={{
              type: 'spiral',
              bulletCount: emitterConfig.bulletCount,
              rotationSpeed:
                (emitterConfig as EmitterConfig & { rotationSpeed?: number }).rotationSpeed || 90,
              fireRate: emitterConfig.fireRate,
              bulletSpeed: emitterConfig.bulletSpeed,
            }}
            onConfigChange={(config) =>
              onConfigChange({
                bulletCount: config.bulletCount,
                fireRate: config.fireRate,
                bulletSpeed: config.bulletSpeed,
                rotationSpeed: config.rotationSpeed,
              })
            }
          />
        );
      case 'ring':
        return (
          <RingEmitterConfig
            config={{
              type: 'ring',
              bulletCount: emitterConfig.bulletCount,
              radius: (emitterConfig as EmitterConfig & { radius?: number }).radius || 50,
              fireRate: emitterConfig.fireRate,
              bulletSpeed: emitterConfig.bulletSpeed,
            }}
            onConfigChange={(config) =>
              onConfigChange({
                bulletCount: config.bulletCount,
                fireRate: config.fireRate,
                bulletSpeed: config.bulletSpeed,
                radius: config.radius,
              })
            }
          />
        );
      default:
        return null;
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.configContainer}>
        <EmitterTypeSelect value={emitterConfig.type} onChange={handleTypeChange} disabled={disabled} />

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Motion</div>

          <NumberInput
            label="Bullet Speed"
            value={emitterConfig.bulletSpeed}
            onChange={(value) => onConfigChange({ bulletSpeed: Math.max(0, value) })}
            disabled={disabled}
            min={0}
            max={1000}
            step={10}
            testId="emitter-bullet-speed-input"
          />
        </div>

        <div style={styles.subPanelContainer}>{renderTypeSpecificConfig()}</div>
      </div>
    </div>
  );
}

export default EmitterConfigPanel;
