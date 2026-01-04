import { useState, useCallback, useMemo, useEffect, type CSSProperties } from 'react';
import { AssetCard, type Asset } from '../components/AssetCard';
import { AssetDropZone } from '../components/AssetDropZone';
import { AssetFilters, type AssetTypeFilter } from '../components/AssetFilters';
import { TagInput } from '../components/TagInput';
import assetService, { type Asset as ServiceAsset, AssetType } from '../services/AssetService';

interface AssetWithTags extends Asset {
  tags: string[];
}

export interface AssetManagerProps {
  projectId: string;
}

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
    alignItems: 'flex-start',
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
  filtersWrapper: {
    flex: 1,
  },
  dropZoneWrapper: {
    marginBottom: '32px',
  },
  contentLayout: {
    display: 'flex',
    gap: '24px',
  },
  mainContent: {
    flex: 1,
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
  sidePanel: {
    width: '280px',
    flexShrink: 0,
  },
  sidePanelCard: {
    backgroundColor: '#313244',
    borderRadius: '12px',
    padding: '16px',
  },
  sidePanelTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#cdd6f4',
    marginBottom: '12px',
  },
  selectedAssetInfo: {
    marginBottom: '16px',
    paddingBottom: '16px',
    borderBottom: '1px solid #45475a',
  },
  selectedAssetName: {
    fontSize: '16px',
    fontWeight: 500,
    color: '#cdd6f4',
    marginBottom: '4px',
  },
  selectedAssetType: {
    fontSize: '12px',
    color: '#a6adc8',
    textTransform: 'uppercase',
  },
  noSelectionText: {
    fontSize: '13px',
    color: '#6c7086',
    textAlign: 'center',
    padding: '24px 0',
  },
};

/**
 * Converts a ServiceAsset type to the AssetWithTags format expected by the UI.
 */
function convertServiceAsset(asset: ServiceAsset): AssetWithTags {
  // Map service asset type to component asset type
  let uiType: Asset['type'] = 'other';
  if (asset.type === AssetType.Sprite) {
    uiType = 'sprite';
  } else if (asset.type === AssetType.Audio) {
    uiType = 'audio';
  }

  return {
    id: asset.id,
    name: asset.name,
    type: uiType,
    tags: asset.tags || [],
  };
}

export function AssetManager({ projectId }: AssetManagerProps) {
  const [assets, setAssets] = useState<AssetWithTags[]>([]);

  // Load assets from service on mount
  useEffect(() => {
    const loadAssets = async () => {
      const loadedAssets = await assetService.getAssets(projectId);
      setAssets(loadedAssets.map(convertServiceAsset));
    };
    loadAssets();
  }, [projectId]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTypeFilter, setActiveTypeFilter] = useState<AssetTypeFilter>('all');
  const [selectedTagFilters, setSelectedTagFilters] = useState<string[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  const selectedAsset = useMemo(() => {
    return assets.find((a) => a.id === selectedAssetId) || null;
  }, [assets, selectedAssetId]);

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    assets.forEach((asset) => {
      asset.tags.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [assets]);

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
    const newAssets: AssetWithTags[] = files.map((file, index) => {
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
        tags: [],
      };
    });

    setAssets((prev) => [...prev, ...newAssets]);
  }, []);

  const handleAssetClick = useCallback((asset: Asset) => {
    setSelectedAssetId(asset.id);
  }, []);

  const handleTagAdd = useCallback(
    (tag: string) => {
      if (!selectedAssetId) return;
      setAssets((prev) =>
        prev.map((asset) =>
          asset.id === selectedAssetId && !asset.tags.includes(tag)
            ? { ...asset, tags: [...asset.tags, tag] }
            : asset
        )
      );
    },
    [selectedAssetId]
  );

  const handleTagRemove = useCallback(
    (tag: string) => {
      if (!selectedAssetId) return;
      setAssets((prev) =>
        prev.map((asset) =>
          asset.id === selectedAssetId
            ? { ...asset, tags: asset.tags.filter((t) => t !== tag) }
            : asset
        )
      );
    },
    [selectedAssetId]
  );

  const handleTypeFilterChange = useCallback((type: AssetTypeFilter) => {
    setActiveTypeFilter(type);
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleTagFilterChange = useCallback((tags: string[]) => {
    setSelectedTagFilters(tags);
  }, []);

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchesSearch = asset.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesTypeFilter =
        activeTypeFilter === 'all' || asset.type === activeTypeFilter;
      const matchesTagFilter =
        selectedTagFilters.length === 0 ||
        selectedTagFilters.some((tag) => asset.tags.includes(tag));
      return matchesSearch && matchesTypeFilter && matchesTagFilter;
    });
  }, [assets, searchQuery, activeTypeFilter, selectedTagFilters]);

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

        <div style={styles.filtersWrapper}>
          <AssetFilters
            activeTypeFilter={activeTypeFilter}
            onTypeFilterChange={handleTypeFilterChange}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            availableTags={availableTags}
            selectedTags={selectedTagFilters}
            onTagFilterChange={handleTagFilterChange}
          />
        </div>
      </div>

      <div style={styles.dropZoneWrapper}>
        <AssetDropZone onFilesDropped={handleFilesDropped} />
      </div>

      <div style={styles.contentLayout}>
        <div style={styles.mainContent}>
          {filteredAssets.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>&#128194;</div>
              <h3 style={styles.emptyTitle}>No assets found</h3>
              <p style={styles.emptyDescription}>
                {searchQuery || activeTypeFilter !== 'all' || selectedTagFilters.length > 0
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

        <div style={styles.sidePanel}>
          <div style={styles.sidePanelCard}>
            <h3 style={styles.sidePanelTitle}>Asset Tags</h3>
            {selectedAsset ? (
              <>
                <div style={styles.selectedAssetInfo}>
                  <div style={styles.selectedAssetName}>{selectedAsset.name}</div>
                  <div style={styles.selectedAssetType}>{selectedAsset.type}</div>
                </div>
                <TagInput
                  tags={selectedAsset.tags}
                  onTagAdd={handleTagAdd}
                  onTagRemove={handleTagRemove}
                  placeholder="Add tag..."
                />
              </>
            ) : (
              <div style={styles.noSelectionText}>
                Select an asset to manage its tags
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AssetManager;
