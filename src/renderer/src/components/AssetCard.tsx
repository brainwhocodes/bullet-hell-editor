import { useState, type CSSProperties } from 'react';

export interface Asset {
  id: string;
  name: string;
  type: 'image' | 'audio' | 'sprite' | 'other';
  thumbnailUrl?: string;
}

interface AssetCardProps {
  asset: Asset;
  onClick: (asset: Asset) => void;
}

const styles: Record<string, CSSProperties> = {
  card: {
    backgroundColor: '#313244',
    borderRadius: '8px',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: '1px solid transparent',
  },
  cardHover: {
    backgroundColor: '#45475a',
    borderColor: '#89b4fa',
  },
  thumbnail: {
    width: '100%',
    aspectRatio: '1',
    backgroundColor: '#1e1e2e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  placeholderIcon: {
    fontSize: '32px',
    color: '#6c7086',
  },
  info: {
    padding: '12px',
  },
  name: {
    fontSize: '13px',
    fontWeight: 500,
    color: '#cdd6f4',
    marginBottom: '4px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  type: {
    fontSize: '11px',
    color: '#a6adc8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
};

const typeIcons: Record<Asset['type'], string> = {
  image: '\u{1F5BC}',
  audio: '\u{1F3B5}',
  sprite: '\u{1F3AE}',
  other: '\u{1F4C4}',
};

const typeColors: Record<Asset['type'], string> = {
  image: '#a6e3a1',
  audio: '#f9e2af',
  sprite: '#89b4fa',
  other: '#a6adc8',
};

export function AssetCard({ asset, onClick }: AssetCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      data-testid={`asset-item-${asset.id}`}
      style={{
        ...styles.card,
        ...(isHovered ? styles.cardHover : {}),
      }}
      onClick={() => onClick(asset)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick(asset);
        }
      }}
    >
      <div style={styles.thumbnail}>
        {asset.thumbnailUrl ? (
          <img
            src={asset.thumbnailUrl}
            alt={asset.name}
            style={styles.thumbnailImage}
          />
        ) : (
          <span style={styles.placeholderIcon}>{typeIcons[asset.type]}</span>
        )}
      </div>
      <div style={styles.info}>
        <div style={styles.name} title={asset.name}>
          {asset.name}
        </div>
        <div style={{ ...styles.type, color: typeColors[asset.type] }}>
          {asset.type}
        </div>
      </div>
    </div>
  );
}

export default AssetCard;
