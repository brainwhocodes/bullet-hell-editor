import { useState, useEffect, useCallback, useRef, type CSSProperties } from 'react';
import type { Asset } from './AssetCard';

export type AssetTypeFilter = 'all' | 'sprite' | 'audio' | 'shader' | 'image' | 'other';

export interface AssetFiltersProps {
  activeTypeFilter: AssetTypeFilter;
  onTypeFilterChange: (type: AssetTypeFilter) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  availableTags: string[];
  selectedTags: string[];
  onTagFilterChange: (tags: string[]) => void;
  debounceMs?: number;
}

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap',
  },
  searchContainer: {
    flex: 1,
    minWidth: '200px',
    maxWidth: '400px',
  },
  searchInput: {
    width: '100%',
    padding: '10px 16px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '8px',
    color: '#cdd6f4',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s ease',
  },
  searchInputFocused: {
    borderColor: '#89b4fa',
  },
  filterContainer: {
    display: 'flex',
    gap: '8px',
  },
  filterButton: {
    padding: '8px 16px',
    backgroundColor: 'transparent',
    border: '1px solid #45475a',
    borderRadius: '6px',
    color: '#a6adc8',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  filterButtonHover: {
    backgroundColor: '#45475a',
  },
  filterButtonActive: {
    backgroundColor: '#89b4fa',
    borderColor: '#89b4fa',
    color: '#1e1e2e',
  },
  tagFilterContainer: {
    position: 'relative',
  },
  tagFilterButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '6px',
    color: '#cdd6f4',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  tagFilterButtonActive: {
    borderColor: '#89b4fa',
  },
  tagBadge: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '18px',
    height: '18px',
    padding: '0 6px',
    backgroundColor: '#89b4fa',
    borderRadius: '9px',
    fontSize: '10px',
    fontWeight: 600,
    color: '#1e1e2e',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    marginTop: '4px',
    minWidth: '200px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
    zIndex: 100,
    overflow: 'hidden',
  },
  dropdownHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    borderBottom: '1px solid #45475a',
  },
  dropdownTitle: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#cdd6f4',
  },
  clearButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#89b4fa',
    fontSize: '11px',
    cursor: 'pointer',
    padding: '2px 4px',
    borderRadius: '4px',
    transition: 'background-color 0.15s ease',
  },
  dropdownList: {
    maxHeight: '200px',
    overflowY: 'auto',
    padding: '4px 0',
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 12px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  dropdownItemHover: {
    backgroundColor: '#45475a',
  },
  checkbox: {
    width: '14px',
    height: '14px',
    accentColor: '#89b4fa',
  },
  dropdownItemLabel: {
    fontSize: '13px',
    color: '#cdd6f4',
  },
  emptyDropdown: {
    padding: '16px 12px',
    textAlign: 'center',
    fontSize: '12px',
    color: '#6c7086',
  },
};

const typeFilterOptions: { value: AssetTypeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'sprite', label: 'Sprite' },
  { value: 'audio', label: 'Audio' },
  { value: 'shader', label: 'Shader' },
];

export function AssetFilters({
  activeTypeFilter,
  onTypeFilterChange,
  searchQuery,
  onSearchChange,
  availableTags,
  selectedTags,
  onTagFilterChange,
  debounceMs = 300,
}: AssetFiltersProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const [isTagDropdownOpen, setIsTagDropdownOpen] = useState(false);
  const [hoveredFilterButton, setHoveredFilterButton] = useState<AssetTypeFilter | null>(null);
  const [hoveredTagIndex, setHoveredTagIndex] = useState<number | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync local search query with prop
  useEffect(() => {
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);

  // Debounced search
  useEffect(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      if (localSearchQuery !== searchQuery) {
        onSearchChange(localSearchQuery);
      }
    }, debounceMs);

    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [localSearchQuery, searchQuery, onSearchChange, debounceMs]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsTagDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchQuery(e.target.value);
  }, []);

  const handleTagToggle = useCallback(
    (tag: string) => {
      if (selectedTags.includes(tag)) {
        onTagFilterChange(selectedTags.filter((t) => t !== tag));
      } else {
        onTagFilterChange([...selectedTags, tag]);
      }
    },
    [selectedTags, onTagFilterChange]
  );

  const handleClearTags = useCallback(() => {
    onTagFilterChange([]);
  }, [onTagFilterChange]);

  return (
    <div style={styles.container}>
      <div style={styles.row}>
        <div style={styles.searchContainer}>
          <input
            type="text"
            data-testid="asset-search-input"
            placeholder="Search assets..."
            value={localSearchQuery}
            onChange={handleSearchChange}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            style={{
              ...styles.searchInput,
              ...(isSearchFocused ? styles.searchInputFocused : {}),
            }}
          />
        </div>

        <div style={styles.filterContainer}>
          {typeFilterOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              data-testid={`asset-filter-type-${option.value}`}
              style={{
                ...styles.filterButton,
                ...(activeTypeFilter === option.value
                  ? styles.filterButtonActive
                  : hoveredFilterButton === option.value
                    ? styles.filterButtonHover
                    : {}),
              }}
              onClick={() => onTypeFilterChange(option.value)}
              onMouseEnter={() => setHoveredFilterButton(option.value)}
              onMouseLeave={() => setHoveredFilterButton(null)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div style={styles.tagFilterContainer} ref={dropdownRef}>
          <button
            type="button"
            data-testid="asset-filter-tags"
            style={{
              ...styles.tagFilterButton,
              ...(isTagDropdownOpen || selectedTags.length > 0
                ? styles.tagFilterButtonActive
                : {}),
            }}
            onClick={() => setIsTagDropdownOpen(!isTagDropdownOpen)}
          >
            Tags
            {selectedTags.length > 0 && (
              <span style={styles.tagBadge}>{selectedTags.length}</span>
            )}
          </button>

          {isTagDropdownOpen && (
            <div style={styles.dropdown}>
              <div style={styles.dropdownHeader}>
                <span style={styles.dropdownTitle}>Filter by Tags</span>
                {selectedTags.length > 0 && (
                  <button
                    type="button"
                    style={styles.clearButton}
                    onClick={handleClearTags}
                  >
                    Clear all
                  </button>
                )}
              </div>
              {availableTags.length === 0 ? (
                <div style={styles.emptyDropdown}>No tags available</div>
              ) : (
                <div style={styles.dropdownList}>
                  {availableTags.map((tag, index) => (
                    <div
                      key={tag}
                      data-testid={`asset-filter-tag-${tag}`}
                      style={{
                        ...styles.dropdownItem,
                        ...(hoveredTagIndex === index ? styles.dropdownItemHover : {}),
                      }}
                      onClick={() => handleTagToggle(tag)}
                      onMouseEnter={() => setHoveredTagIndex(index)}
                      onMouseLeave={() => setHoveredTagIndex(null)}
                      role="option"
                      aria-selected={selectedTags.includes(tag)}
                    >
                      <input
                        type="checkbox"
                        style={styles.checkbox}
                        checked={selectedTags.includes(tag)}
                        onChange={() => handleTagToggle(tag)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <span style={styles.dropdownItemLabel}>{tag}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AssetFilters;
