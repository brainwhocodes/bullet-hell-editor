import { useState, type CSSProperties, type KeyboardEvent } from 'react';

export interface AssetDetails {
  id: string;
  name: string;
  type: 'image' | 'audio' | 'sprite' | 'other';
  path: string;
  size: number;
  createdDate: string;
  thumbnailUrl?: string;
  tags: string[];
}

export interface AssetUsage {
  id: string;
  name: string;
  type: string;
}

interface AssetPreviewPanelProps {
  asset: AssetDetails | null;
  usages?: AssetUsage[];
  onClose: () => void;
  onTagsChange?: (tags: string[]) => void;
}

const styles: Record<string, CSSProperties> = {
  panel: {
    backgroundColor: '#1e1e2e',
    borderLeft: '1px solid #313244',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    width: '320px',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid #313244',
    flexShrink: 0,
  },
  headerTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#cdd6f4',
    margin: 0,
  },
  closeButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    color: '#a6adc8',
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'all 0.15s ease',
  },
  closeButtonHover: {
    backgroundColor: '#313244',
    color: '#cdd6f4',
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px',
  },
  previewArea: {
    width: '100%',
    aspectRatio: '1',
    backgroundColor: '#313244',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  previewIcon: {
    fontSize: '64px',
    color: '#45475a',
  },
  section: {
    marginBottom: '20px',
  },
  sectionTitle: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#a6adc8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '12px',
  },
  metadataGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  metadataRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  metadataLabel: {
    fontSize: '12px',
    color: '#a6adc8',
    flexShrink: 0,
  },
  metadataValue: {
    fontSize: '12px',
    color: '#cdd6f4',
    textAlign: 'right',
    wordBreak: 'break-all',
    marginLeft: '12px',
  },
  tagsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '8px',
  },
  tag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 10px',
    backgroundColor: '#313244',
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
    transition: 'all 0.15s ease',
  },
  tagRemoveButtonHover: {
    backgroundColor: '#45475a',
    color: '#cdd6f4',
  },
  tagInput: {
    width: '100%',
    padding: '8px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '4px',
    color: '#cdd6f4',
    fontSize: '12px',
    outline: 'none',
    transition: 'border-color 0.15s ease',
  },
  tagInputFocus: {
    borderColor: '#89b4fa',
  },
  usageList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  usageItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 12px',
    backgroundColor: '#313244',
    borderRadius: '6px',
  },
  usageIcon: {
    fontSize: '16px',
    color: '#89b4fa',
  },
  usageInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  usageName: {
    fontSize: '12px',
    fontWeight: 500,
    color: '#cdd6f4',
  },
  usageType: {
    fontSize: '10px',
    color: '#a6adc8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  emptyUsage: {
    padding: '16px',
    textAlign: 'center',
    color: '#a6adc8',
    fontSize: '12px',
    backgroundColor: '#313244',
    borderRadius: '6px',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '32px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '48px',
    color: '#45475a',
    marginBottom: '16px',
  },
  emptyText: {
    fontSize: '14px',
    color: '#a6adc8',
  },
};

const typeIcons: Record<AssetDetails['type'], string> = {
  image: '\u{1F5BC}',
  audio: '\u{1F3B5}',
  sprite: '\u{1F3AE}',
  other: '\u{1F4C4}',
};

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AssetPreviewPanel({
  asset,
  usages = [],
  onClose,
  onTagsChange,
}: AssetPreviewPanelProps) {
  const [isCloseHovered, setIsCloseHovered] = useState(false);
  const [tagInputValue, setTagInputValue] = useState('');
  const [isTagInputFocused, setIsTagInputFocused] = useState(false);
  const [hoveredTagRemove, setHoveredTagRemove] = useState<string | null>(null);

  const handleAddTag = () => {
    if (asset && tagInputValue.trim() && onTagsChange) {
      const newTag = tagInputValue.trim();
      if (!asset.tags.includes(newTag)) {
        onTagsChange([...asset.tags, newTag]);
      }
      setTagInputValue('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (asset && onTagsChange) {
      onTagsChange(asset.tags.filter((tag) => tag !== tagToRemove));
    }
  };

  const handleTagInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  if (!asset) {
    return (
      <div data-testid="asset-preview-panel" style={styles.panel}>
        <div style={styles.header}>
          <h2 style={styles.headerTitle}>Asset Preview</h2>
        </div>
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>{'\u{1F4C1}'}</div>
          <div style={styles.emptyText}>Select an asset to view details</div>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="asset-preview-panel" style={styles.panel}>
      <div style={styles.header}>
        <h2 style={styles.headerTitle}>Asset Preview</h2>
        <button
          type="button"
          style={{
            ...styles.closeButton,
            ...(isCloseHovered ? styles.closeButtonHover : {}),
          }}
          onClick={onClose}
          onMouseEnter={() => setIsCloseHovered(true)}
          onMouseLeave={() => setIsCloseHovered(false)}
          aria-label="Close preview"
        >
          {'\u2715'}
        </button>
      </div>

      <div style={styles.content}>
        <div style={styles.previewArea} data-testid="asset-preview-area">
          {asset.thumbnailUrl ? (
            <img
              src={asset.thumbnailUrl}
              alt={asset.name}
              style={styles.previewImage}
            />
          ) : (
            <span style={styles.previewIcon}>{typeIcons[asset.type]}</span>
          )}
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Metadata</div>
          <div style={styles.metadataGrid}>
            <div style={styles.metadataRow}>
              <span style={styles.metadataLabel}>Name</span>
              <span style={styles.metadataValue}>{asset.name}</span>
            </div>
            <div style={styles.metadataRow}>
              <span style={styles.metadataLabel}>Type</span>
              <span style={styles.metadataValue}>{asset.type}</span>
            </div>
            <div style={styles.metadataRow}>
              <span style={styles.metadataLabel}>Path</span>
              <span style={styles.metadataValue}>{asset.path}</span>
            </div>
            <div style={styles.metadataRow}>
              <span style={styles.metadataLabel}>Size</span>
              <span style={styles.metadataValue}>{formatFileSize(asset.size)}</span>
            </div>
            <div style={styles.metadataRow}>
              <span style={styles.metadataLabel}>Created</span>
              <span style={styles.metadataValue}>{formatDate(asset.createdDate)}</span>
            </div>
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Tags</div>
          {asset.tags.length > 0 && (
            <div style={styles.tagsContainer}>
              {asset.tags.map((tag) => (
                <span key={tag} style={styles.tag}>
                  {tag}
                  <button
                    type="button"
                    style={{
                      ...styles.tagRemoveButton,
                      ...(hoveredTagRemove === tag ? styles.tagRemoveButtonHover : {}),
                    }}
                    onClick={() => handleRemoveTag(tag)}
                    onMouseEnter={() => setHoveredTagRemove(tag)}
                    onMouseLeave={() => setHoveredTagRemove(null)}
                    aria-label={`Remove tag ${tag}`}
                  >
                    {'\u2715'}
                  </button>
                </span>
              ))}
            </div>
          )}
          <input
            type="text"
            placeholder="Add a tag and press Enter"
            value={tagInputValue}
            onChange={(e) => setTagInputValue(e.target.value)}
            onKeyDown={handleTagInputKeyDown}
            onFocus={() => setIsTagInputFocused(true)}
            onBlur={() => setIsTagInputFocused(false)}
            style={{
              ...styles.tagInput,
              ...(isTagInputFocused ? styles.tagInputFocus : {}),
            }}
            data-testid="tag-input"
          />
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Usage</div>
          <div style={styles.usageList} data-testid="asset-usage-list">
            {usages.length > 0 ? (
              usages.map((usage) => (
                <div key={usage.id} style={styles.usageItem}>
                  <span style={styles.usageIcon}>{'\u{1F4CD}'}</span>
                  <div style={styles.usageInfo}>
                    <span style={styles.usageName}>{usage.name}</span>
                    <span style={styles.usageType}>{usage.type}</span>
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.emptyUsage}>
                This asset is not used anywhere yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AssetPreviewPanel;
