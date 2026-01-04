import { useState, useCallback, type CSSProperties, type KeyboardEvent } from 'react';

export interface TagInputProps {
  tags: string[];
  onTagAdd: (tag: string) => void;
  onTagRemove: (tag: string) => void;
  placeholder?: string;
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  tagsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    minHeight: '24px',
  },
  tag: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 8px',
    backgroundColor: '#45475a',
    borderRadius: '4px',
    fontSize: '12px',
    color: '#cdd6f4',
  },
  tagRemoveButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '14px',
    height: '14px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '2px',
    color: '#a6adc8',
    cursor: 'pointer',
    fontSize: '10px',
    padding: 0,
    lineHeight: 1,
    transition: 'all 0.15s ease',
  },
  tagRemoveButtonHover: {
    backgroundColor: '#f38ba8',
    color: '#1e1e2e',
  },
  inputContainer: {
    position: 'relative',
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
  },
  inputFocused: {
    borderColor: '#89b4fa',
  },
  hint: {
    fontSize: '11px',
    color: '#6c7086',
    marginTop: '4px',
  },
};

export function TagInput({
  tags,
  onTagAdd,
  onTagRemove,
  placeholder = 'Add a tag...',
}: TagInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [hoveredTag, setHoveredTag] = useState<string | null>(null);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && inputValue.trim()) {
        e.preventDefault();
        const newTag = inputValue.trim().toLowerCase();
        if (!tags.includes(newTag)) {
          onTagAdd(newTag);
        }
        setInputValue('');
      } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
        onTagRemove(tags[tags.length - 1]);
      }
    },
    [inputValue, tags, onTagAdd, onTagRemove]
  );

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  }, []);

  return (
    <div style={styles.container}>
      {tags.length > 0 && (
        <div style={styles.tagsContainer}>
          {tags.map((tag) => (
            <span key={tag} data-testid={`asset-tag-${tag}`} style={styles.tag}>
              {tag}
              <button
                type="button"
                style={{
                  ...styles.tagRemoveButton,
                  ...(hoveredTag === tag ? styles.tagRemoveButtonHover : {}),
                }}
                onClick={() => onTagRemove(tag)}
                onMouseEnter={() => setHoveredTag(tag)}
                onMouseLeave={() => setHoveredTag(null)}
                aria-label={`Remove tag ${tag}`}
              >
                x
              </button>
            </span>
          ))}
        </div>
      )}
      <div style={styles.inputContainer}>
        <input
          type="text"
          data-testid="asset-tag-input"
          style={{
            ...styles.input,
            ...(isFocused ? styles.inputFocused : {}),
          }}
          placeholder={placeholder}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </div>
      <div style={styles.hint}>Press Enter to add a tag</div>
    </div>
  );
}

export default TagInput;
