import { useState, useRef, useEffect, type CSSProperties } from 'react';

export type SpeedCurve = 'constant' | 'accelerating' | 'decelerating' | 'ease-in' | 'ease-out' | 'ease-in-out';

export interface SpeedCurveSelectProps {
  value: SpeedCurve;
  onChange: (curve: SpeedCurve) => void;
  disabled?: boolean;
}

interface SpeedCurveOption {
  value: SpeedCurve;
  label: string;
  description: string;
  curveIndicator: string;
}

const speedCurveOptions: SpeedCurveOption[] = [
  {
    value: 'constant',
    label: 'Constant',
    description: 'Maintains the same speed throughout',
    curveIndicator: '\u2500\u2500\u2500',
  },
  {
    value: 'accelerating',
    label: 'Accelerating',
    description: 'Starts slow and speeds up linearly',
    curveIndicator: '\u2571\u2571\u2571',
  },
  {
    value: 'decelerating',
    label: 'Decelerating',
    description: 'Starts fast and slows down linearly',
    curveIndicator: '\u2572\u2572\u2572',
  },
  {
    value: 'ease-in',
    label: 'Ease In',
    description: 'Starts slowly with gradual acceleration',
    curveIndicator: '\u256D\u2500\u2500',
  },
  {
    value: 'ease-out',
    label: 'Ease Out',
    description: 'Starts fast with gradual deceleration',
    curveIndicator: '\u2500\u2500\u256E',
  },
  {
    value: 'ease-in-out',
    label: 'Ease In/Out',
    description: 'Smooth start and end with faster middle',
    curveIndicator: '\u256D\u2500\u256E',
  },
];

const styles: Record<string, CSSProperties> = {
  container: {
    position: 'relative',
    width: '100%',
  },
  selectButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '8px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '6px',
    color: '#cdd6f4',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    outline: 'none',
  },
  selectButtonHover: {
    borderColor: '#585b70',
  },
  selectButtonFocused: {
    borderColor: '#89b4fa',
  },
  selectButtonOpen: {
    borderColor: '#89b4fa',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  selectButtonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  selectedOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  curveIndicator: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '32px',
    height: '20px',
    backgroundColor: '#45475a',
    borderRadius: '4px',
    fontSize: '10px',
    fontWeight: 600,
    color: '#cba6f7',
    fontFamily: 'monospace',
    letterSpacing: '-1px',
  },
  optionLabel: {
    fontWeight: 500,
  },
  chevron: {
    fontSize: '10px',
    color: '#6c7086',
    transition: 'transform 0.2s ease',
  },
  chevronOpen: {
    transform: 'rotate(180deg)',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#313244',
    border: '1px solid #89b4fa',
    borderTop: 'none',
    borderBottomLeftRadius: '6px',
    borderBottomRightRadius: '6px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
    zIndex: 100,
    overflow: 'hidden',
  },
  dropdownOption: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '10px 12px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  dropdownOptionHover: {
    backgroundColor: '#45475a',
  },
  dropdownOptionSelected: {
    backgroundColor: '#45475a',
  },
  optionContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    flex: 1,
  },
  optionDescription: {
    fontSize: '11px',
    color: '#6c7086',
    lineHeight: 1.3,
  },
  checkmark: {
    fontSize: '12px',
    color: '#a6e3a1',
    marginLeft: 'auto',
    alignSelf: 'center',
  },
};

export function SpeedCurveSelect({
  value,
  onChange,
  disabled = false,
}: SpeedCurveSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredOptionIndex, setHoveredOptionIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = speedCurveOptions.find((opt) => opt.value === value);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          setIsOpen(false);
          break;
        case 'ArrowDown':
          e.preventDefault();
          setHoveredOptionIndex((prev) => {
            if (prev === null) return 0;
            return Math.min(prev + 1, speedCurveOptions.length - 1);
          });
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHoveredOptionIndex((prev) => {
            if (prev === null) return speedCurveOptions.length - 1;
            return Math.max(prev - 1, 0);
          });
          break;
        case 'Enter':
          if (hoveredOptionIndex !== null) {
            const option = speedCurveOptions[hoveredOptionIndex];
            if (option) {
              onChange(option.value);
              setIsOpen(false);
            }
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, hoveredOptionIndex, onChange]);

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      setHoveredOptionIndex(null);
    }
  };

  const handleOptionClick = (optionValue: SpeedCurve) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const getButtonStyle = (): CSSProperties => {
    let style = { ...styles.selectButton };
    if (disabled) {
      style = { ...style, ...styles.selectButtonDisabled };
    } else if (isOpen) {
      style = { ...style, ...styles.selectButtonOpen };
    } else if (isHovered) {
      style = { ...style, ...styles.selectButtonHover };
    }
    return style;
  };

  return (
    <div ref={containerRef} style={styles.container}>
      <button
        type="button"
        data-testid="speed-curve-select"
        style={getButtonStyle()}
        onClick={handleToggle}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span style={styles.selectedOption}>
          {selectedOption && (
            <>
              <span style={styles.curveIndicator}>{selectedOption.curveIndicator}</span>
              <span style={styles.optionLabel}>{selectedOption.label}</span>
            </>
          )}
        </span>
        <span
          style={{
            ...styles.chevron,
            ...(isOpen ? styles.chevronOpen : {}),
          }}
        >
          &#9660;
        </span>
      </button>

      {isOpen && (
        <div style={styles.dropdown} role="listbox" aria-label="Speed curve options">
          {speedCurveOptions.map((option, index) => (
            <div
              key={option.value}
              data-testid={`speed-curve-option-${option.value}`}
              style={{
                ...styles.dropdownOption,
                ...(hoveredOptionIndex === index ? styles.dropdownOptionHover : {}),
                ...(value === option.value ? styles.dropdownOptionSelected : {}),
              }}
              onClick={() => handleOptionClick(option.value)}
              onMouseEnter={() => setHoveredOptionIndex(index)}
              onMouseLeave={() => setHoveredOptionIndex(null)}
              role="option"
              aria-selected={value === option.value}
            >
              <span style={styles.curveIndicator}>{option.curveIndicator}</span>
              <div style={styles.optionContent}>
                <span style={styles.optionLabel}>{option.label}</span>
                <span style={styles.optionDescription}>{option.description}</span>
              </div>
              {value === option.value && <span style={styles.checkmark}>&#10003;</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SpeedCurveSelect;
