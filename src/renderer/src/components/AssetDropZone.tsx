import { useState, useCallback, type CSSProperties, type DragEvent } from 'react';

interface AssetDropZoneProps {
  onFilesDropped: (files: File[]) => void;
}

const styles: Record<string, CSSProperties> = {
  dropZone: {
    border: '2px dashed #45475a',
    borderRadius: '12px',
    padding: '48px 32px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#313244',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  },
  dropZoneActive: {
    borderColor: '#89b4fa',
    backgroundColor: 'rgba(137, 180, 250, 0.1)',
  },
  icon: {
    fontSize: '48px',
    color: '#6c7086',
    marginBottom: '16px',
  },
  iconActive: {
    color: '#89b4fa',
  },
  title: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#cdd6f4',
    marginBottom: '8px',
  },
  description: {
    fontSize: '14px',
    color: '#a6adc8',
    textAlign: 'center',
  },
  highlight: {
    color: '#89b4fa',
    fontWeight: 500,
  },
};

export function AssetDropZone({ onFilesDropped }: AssetDropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDragEnter = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragActive(false);

      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        onFilesDropped(files);
      }
    },
    [onFilesDropped]
  );

  const handleClick = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files.length > 0) {
        onFilesDropped(Array.from(target.files));
      }
    };
    input.click();
  }, [onFilesDropped]);

  return (
    <div
      data-testid="asset-drop-zone"
      style={{
        ...styles.dropZone,
        ...(isDragActive ? styles.dropZoneActive : {}),
      }}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleClick();
        }
      }}
    >
      <div
        style={{
          ...styles.icon,
          ...(isDragActive ? styles.iconActive : {}),
        }}
      >
        &#128194;
      </div>
      <div style={styles.title}>
        {isDragActive ? 'Drop files here' : 'Drag and drop files'}
      </div>
      <div style={styles.description}>
        or <span style={styles.highlight}>click to browse</span>
      </div>
    </div>
  );
}

export default AssetDropZone;
