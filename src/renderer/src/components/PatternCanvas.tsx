import { useRef, useEffect, useState, useCallback, type CSSProperties } from 'react';
import { PreviewEngine, type PreviewState, type Bullet } from '../utils/PreviewEngine';
import { PreviewControls } from './preview';
import type { PatternData } from '../services/PatternService';

export interface PatternCanvasProps {
  patternName?: string;
  patternId?: string;
  patternData?: PatternData;
}

// Catppuccin Mocha colors
const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  crust: '#11111b',
  surface0: '#313244',
  surface1: '#45475a',
  text: '#cdd6f4',
  subtext: '#6c7086',
  mauve: '#cba6f7',
  pink: '#f5c2e7',
  blue: '#89b4fa',
  sapphire: '#74c7ec',
  green: '#a6e3a1',
  yellow: '#f9e2af',
  peach: '#fab387',
  red: '#f38ba8',
};

const styles: Record<string, CSSProperties> = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors.base,
    borderRadius: '8px',
    overflow: 'hidden',
    position: 'relative',
  },
  canvasWrapper: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  canvas: {
    backgroundColor: colors.mantle,
    borderRadius: '4px',
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px',
    textAlign: 'center',
  },
  placeholderIcon: {
    fontSize: '64px',
    color: colors.surface1,
    marginBottom: '16px',
  },
  placeholderTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: colors.text,
    marginBottom: '8px',
  },
  placeholderDescription: {
    fontSize: '14px',
    color: colors.subtext,
    maxWidth: '320px',
  },
  controlsBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 16px',
    backgroundColor: colors.mantle,
    borderTop: `1px solid ${colors.surface0}`,
  },
  infoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  infoLabel: {
    fontSize: '12px',
    color: colors.subtext,
  },
  infoValue: {
    fontSize: '12px',
    color: colors.text,
    fontWeight: 500,
  },
};

// Bullet colors based on emitter index (Catppuccin accent colors)
const bulletColors = [
  colors.mauve,
  colors.pink,
  colors.sapphire,
  colors.green,
  colors.peach,
  colors.yellow,
  colors.blue,
  colors.red,
];

/**
 * Draws the grid pattern on the canvas.
 */
function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const gridSize = 20;
  ctx.strokeStyle = 'rgba(69, 71, 90, 0.3)';
  ctx.lineWidth = 1;

  // Vertical lines
  for (let x = gridSize; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Horizontal lines
  for (let y = gridSize; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

/**
 * Draws a bullet on the canvas.
 */
function drawBullet(
  ctx: CanvasRenderingContext2D,
  bullet: Bullet,
  color: string
) {
  const radius = 4;
  const tailLength = 8;

  // Draw tail (motion trail)
  const angleRad = (bullet.angle * Math.PI) / 180;
  const tailX = bullet.x - Math.cos(angleRad) * tailLength;
  const tailY = bullet.y - Math.sin(angleRad) * tailLength;

  const gradient = ctx.createLinearGradient(tailX, tailY, bullet.x, bullet.y);
  gradient.addColorStop(0, 'transparent');
  gradient.addColorStop(1, color);

  ctx.strokeStyle = gradient;
  ctx.lineWidth = radius * 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(bullet.x, bullet.y);
  ctx.stroke();

  // Draw bullet core
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(bullet.x, bullet.y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Draw bullet glow
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(bullet.x, bullet.y, radius * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

/**
 * Draws the emitter center indicator.
 */
function drawEmitterCenter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
) {
  const size = 12;

  // Draw crosshair
  ctx.strokeStyle = colors.surface1;
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();

  // Draw center circle
  ctx.strokeStyle = colors.blue;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.stroke();
}

/**
 * Draws static bullet preview positions when paused.
 * Shows where bullets will spawn based on emitter configuration.
 */
function drawStaticBulletPreview(
  ctx: CanvasRenderingContext2D,
  patternData: PatternData,
  centerX: number,
  centerY: number
) {
  if (!patternData.emitters || patternData.emitters.length === 0) return;

  const radius = 6; // Slightly larger for visibility
  const previewDistance = 40; // Distance from center to draw preview bullets

  for (let emitterIndex = 0; emitterIndex < patternData.emitters.length; emitterIndex++) {
    const emitter = patternData.emitters[emitterIndex];
    const color = bulletColors[emitterIndex % bulletColors.length];
    const bulletCount = emitter.bulletCount || 1;
    const spreadAngle = emitter.spreadAngle || 360;

    // Calculate bullet positions based on emitter type
    for (let i = 0; i < bulletCount; i++) {
      let angle: number;

      if (spreadAngle >= 360) {
        // Full circle distribution
        angle = (360 / bulletCount) * i;
      } else {
        // Spread within arc
        const startAngle = -spreadAngle / 2;
        const step = bulletCount > 1 ? spreadAngle / (bulletCount - 1) : 0;
        angle = startAngle + step * i;
      }

      const radAngle = (angle * Math.PI) / 180;
      const x = centerX + Math.cos(radAngle) * previewDistance;
      const y = centerY + Math.sin(radAngle) * previewDistance;

      // Draw semi-transparent bullet preview
      ctx.globalAlpha = 0.6;

      // Draw bullet core
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Draw bullet glow
      ctx.shadowColor = color;
      ctx.shadowBlur = 6;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.globalAlpha = 1;
    }
  }

  // Draw a label
  ctx.fillStyle = colors.subtext;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Preview (Press Play)', centerX, centerY + previewDistance + 25);
}

export function PatternCanvas({ patternName, patternId, patternData }: PatternCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PreviewEngine | null>(null);

  const [canvasSize, setCanvasSize] = useState({ width: 600, height: 400 });
  const [previewState, setPreviewState] = useState<PreviewState>({
    bullets: [],
    isPlaying: false,
    elapsedTime: 0,
    bulletCount: 0,
  });
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  // Initialize engine and handle resize
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        // Leave some padding
        const width = Math.max(400, rect.width - 32);
        const height = Math.max(300, rect.height - 32);
        setCanvasSize({ width, height });

        if (engineRef.current) {
          engineRef.current.setCanvasSize(width, height);
        }
      }
    };

    // Initial size calculation
    updateSize();

    // Create engine
    engineRef.current = new PreviewEngine(canvasSize.width, canvasSize.height);
    engineRef.current.onStateChange = setPreviewState;

    // Handle resize
    const resizeObserver = new ResizeObserver(updateSize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
      if (engineRef.current) {
        engineRef.current.pause();
      }
    };
  }, []);

  // Update engine with pattern data and auto-play
  useEffect(() => {
    if (engineRef.current && patternData) {
      engineRef.current.setPatternData(patternData);
      // Auto-play when pattern has emitters
      if (patternData.emitters && patternData.emitters.length > 0) {
        engineRef.current.play();
      }
    }
  }, [patternData]);

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      // Clear canvas
      ctx.fillStyle = colors.mantle;
      ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

      // Draw grid
      drawGrid(ctx, canvasSize.width, canvasSize.height);

      // Draw emitter center
      const centerX = canvasSize.width / 2;
      const centerY = canvasSize.height / 2;
      drawEmitterCenter(ctx, centerX, centerY);

      // Draw bullets if playing, or static preview if paused
      if (previewState.bullets.length > 0) {
        for (const bullet of previewState.bullets) {
          const color = bulletColors[bullet.emitterIndex % bulletColors.length];
          drawBullet(ctx, bullet, color);
        }
      } else if (patternData && patternData.emitters && patternData.emitters.length > 0 && !previewState.isPlaying) {
        // Show static preview when paused and no bullets
        drawStaticBulletPreview(ctx, patternData, centerX, centerY);
      }
    };

    render();
  }, [previewState, canvasSize, patternData]);

  // Control handlers
  const handlePlayPause = useCallback(() => {
    if (!engineRef.current) return;

    if (previewState.isPlaying) {
      engineRef.current.pause();
    } else {
      engineRef.current.play();
    }
  }, [previewState.isPlaying]);

  const handleReset = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.reset();
    }
  }, []);

  const handleSpeedChange = useCallback((speed: number) => {
    setSpeedMultiplier(speed);
    // Note: Speed multiplier would need to be implemented in PreviewEngine
    // For now, this updates the UI state
  }, []);

  return (
    <div data-testid="pattern-canvas" style={styles.container}>
      <div ref={containerRef} style={styles.canvasWrapper}>
        {patternName ? (
          <canvas
            ref={canvasRef}
            width={canvasSize.width}
            height={canvasSize.height}
            style={styles.canvas}
            data-testid="preview-canvas"
          />
        ) : (
          <div style={styles.placeholder}>
            <div style={styles.placeholderIcon}>&#9678;</div>
            <div style={styles.placeholderTitle}>No Pattern Selected</div>
            <div style={styles.placeholderDescription}>
              Select a pattern from the list or create a new one to start editing.
            </div>
          </div>
        )}
      </div>

      {patternId && (
        <div style={styles.controlsBar}>
          <PreviewControls
            isPlaying={previewState.isPlaying}
            elapsedTime={previewState.elapsedTime}
            bulletCount={previewState.bulletCount}
            speedMultiplier={speedMultiplier}
            onPlayPause={handlePlayPause}
            onReset={handleReset}
            onSpeedChange={handleSpeedChange}
          />

          <div style={styles.infoSection}>
            <div>
              <span style={styles.infoLabel}>Pattern: </span>
              <span style={styles.infoValue}>{patternName}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatternCanvas;
