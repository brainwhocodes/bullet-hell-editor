import { useState, useRef, useEffect, type CSSProperties } from 'react';

export type MotionType = 'linear' | 'curved' | 'homing' | 'wave' | 'spiral';

export interface MotionTypeSelectProps {
  value: MotionType;
  onChange: (type: MotionType) => void;
  disabled?: boolean;
}

interface MotionTypeOption {
  value: MotionType;
  label: string;
  description: string;
  icon: string;
}

const motionTypeOptions: MotionTypeOption[] = [
  {
    value: 'linear',
    label: 'Linear',
    description: 'Bullets travel in a straight line at constant direction',
    icon: '\u2192',
  },
  {
    value: 'curved',
    label: 'Curved',
    description: 'Bullets follow a curved arc path',
    icon: '\u21B7',
  },
  {
    value: 'homing',
    label: 'Homing',
    description: 'Bullets track and follow the player',
    icon: '\u2295',
  },
  {
    value: 'wave',
    label: 'Wave',
    description: 'Bullets oscillate in a wave pattern',
    icon: '\u223F',
  },
  {
    value: 'spiral',
    label: 'Spiral',
    description: 'Bullets spiral outward from their path',
    icon: '\u2941',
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
  optionIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    backgroundColor: '#45475a',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#f9e2af',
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

export function MotionTypeSelect({
  value,
  onChange,
  disabled = false,
}: MotionTypeSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredOptionIndex, setHoveredOptionIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = motionTypeOptions.find((opt) => opt.value === value);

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
            return Math.min(prev + 1, motionTypeOptions.length - 1);
          });
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHoveredOptionIndex((prev) => {
            if (prev === null) return motionTypeOptions.length - 1;
            return Math.max(prev - 1, 0);
          });
          break;
        case 'Enter':
          if (hoveredOptionIndex !== null) {
            const option = motionTypeOptions[hoveredOptionIndex];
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

  const handleOptionClick = (optionValue: MotionType) => {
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
        data-testid="motion-type-select"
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
              <span style={styles.optionIcon}>{selectedOption.icon}</span>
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
        <div style={styles.dropdown} role="listbox" aria-label="Motion type options">
          {motionTypeOptions.map((option, index) => (
            <div
              key={option.value}
              data-testid={`motion-type-option-${option.value}`}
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
              <span style={styles.optionIcon}>{option.icon}</span>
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

export default MotionTypeSelect;
