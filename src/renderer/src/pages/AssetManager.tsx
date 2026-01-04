import { useState, useCallback, useMemo, type CSSProperties } from 'react';
import { AssetCard, type Asset } from '../components/AssetCard';
import { AssetDropZone } from '../components/AssetDropZone';

type AssetTypeFilter = 'all' | Asset['type'];

const styles: Record<string, CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    padding: '32px',
    backgroundColor: '#1e1e2e',
  },
  header: {
    marginBottom: '24px',
  },
  title: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#cdd6f4',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#a6adc8',
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  importButton: {
    padding: '10px 20px',
    backgroundColor: '#89b4fa',
    border: 'none',
    borderRadius: '8px',
    color: '#1e1e2e',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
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
  filterButtonActive: {
    backgroundColor: '#89b4fa',
    borderColor: '#89b4fa',
    color: '#1e1e2e',
  },
  dropZoneWrapper: {
    marginBottom: '32px',
  },
  assetGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    gap: '16px',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '64px 32px',
    backgroundColor: '#313244',
    borderRadius: '12px',
    border: '1px dashed #45475a',
  },
  emptyIcon: {
    fontSize: '48px',
    color: '#6c7086',
    marginBottom: '16px',
  },
  emptyTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#cdd6f4',
    marginBottom: '8px',
  },
  emptyDescription: {
    fontSize: '14px',
    color: '#a6adc8',
    textAlign: 'center',
    maxWidth: '320px',
  },
};

const filterOptions: { value: AssetTypeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'image', label: 'Images' },
  { value: 'audio', label: 'Audio' },
  { value: 'sprite', label: 'Sprites' },
  { value: 'other', label: 'Other' },
];

// Mock data for demonstration
const mockAssets: Asset[] = [
  { id: '1', name: 'player_ship.png', type: 'sprite' },
  { id: '2', name: 'enemy_basic.png', type: 'sprite' },
  { id: '3', name: 'background_space.jpg', type: 'image' },
  { id: '4', name: 'explosion.wav', type: 'audio' },
  { id: '5', name: 'laser_shoot.mp3', type: 'audio' },
  { id: '6', name: 'bullet_pattern.json', type: 'other' },
];

export function AssetManager() {
  const [assets, setAssets] = useState<Asset[]>(mockAssets);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<AssetTypeFilter>('all');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const handleImportClick = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files.length > 0) {
        handleFilesDropped(Array.from(target.files));
      }
    };
    input.click();
  }, []);

  const handleFilesDropped = useCallback((files: File[]) => {
    const newAssets: Asset[] = files.map((file, index) => {
      let type: Asset['type'] = 'other';
      if (file.type.startsWith('image/')) {
        type = 'image';
      } else if (file.type.startsWith('audio/')) {
        type = 'audio';
      }

      return {
        id: `new-${Date.now()}-${index}`,
        name: file.name,
        type,
      };
    });

    setAssets((prev) => [...prev, ...newAssets]);
  }, []);

  const handleAssetClick = useCallback((asset: Asset) => {
    console.log('Asset clicked:', asset);
    // TODO: Open asset details or editor
  }, []);

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchesSearch = asset.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesFilter =
        activeFilter === 'all' || asset.type === activeFilter;
      return matchesSearch && matchesFilter;
    });
  }, [assets, searchQuery, activeFilter]);

  return (
    <div data-testid="asset-manager" style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Asset Manager</h1>
        <p style={styles.subtitle}>Manage your project assets</p>
      </header>

      <div style={styles.toolbar}>
        <button
          type="button"
          data-testid="asset-import-button"
          style={styles.importButton}
          onClick={handleImportClick}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#74a8f7';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#89b4fa';
          }}
        >
          <span>+</span>
          Import Assets
        </button>

        <div style={styles.searchContainer}>
          <input
            type="text"
            data-testid="asset-search-input"
            placeholder="Search assets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            style={{
              ...styles.searchInput,
              borderColor: isSearchFocused ? '#89b4fa' : '#45475a',
            }}
          />
        </div>

        <div style={styles.filterContainer}>
          {filterOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              data-testid={`asset-filter-${option.value}`}
              style={{
                ...styles.filterButton,
                ...(activeFilter === option.value
                  ? styles.filterButtonActive
                  : {}),
              }}
              onClick={() => setActiveFilter(option.value)}
              onMouseEnter={(e) => {
                if (activeFilter !== option.value) {
                  e.currentTarget.style.backgroundColor = '#45475a';
                }
              }}
              onMouseLeave={(e) => {
                if (activeFilter !== option.value) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.dropZoneWrapper}>
        <AssetDropZone onFilesDropped={handleFilesDropped} />
      </div>

      {filteredAssets.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>&#128194;</div>
          <h3 style={styles.emptyTitle}>No assets found</h3>
          <p style={styles.emptyDescription}>
            {searchQuery || activeFilter !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'Import some assets to get started.'}
          </p>
        </div>
      ) : (
        <div data-testid="asset-grid" style={styles.assetGrid}>
          {filteredAssets.map((asset) => (
            <AssetCard key={asset.id} asset={asset} onClick={handleAssetClick} />
          ))}
        </div>
      )}
    </div>
  );
}

export default AssetManager;
