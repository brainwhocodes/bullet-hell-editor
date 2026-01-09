import { useState, type CSSProperties, type ReactNode } from 'react';
import { useProject, EditorType } from '../context/ProjectContext';
import { useCommandHistoryContext } from '../context/CommandHistoryContext';
import { Sidebar } from '../components/Sidebar';
import { UndoRedoButtons } from '../components/UndoRedoButtons';
import { AutosaveIndicator } from '../components/AutosaveIndicator';
import { AssetManager } from './AssetManager';
import { PatternEditor } from './PatternEditor';
import { EnemyEditor } from './EnemyEditor';
import { BossEditor } from './BossEditor';
import { LevelEditor } from './LevelEditor';
import { PlayerEditor } from './PlayerEditor';
import { VfxEditor } from './VfxEditor';
import { AudioEditor } from './AudioEditor';
import { GamePreview } from './GamePreview';
import { SettingsEditor } from './SettingsEditor';
import { TimelineEditor } from './TimelineEditor';
import { ScriptEditor } from './ScriptEditor';

export interface ProjectData {
  id: string;
  name: string;
  path: string;
}

interface WorkspaceProps {
  children?: ReactNode;
}

const styles: Record<string, CSSProperties> = {
  workspace: {
    display: 'flex',
    height: '100vh',
    width: '100vw',
    backgroundColor: '#1e1e2e',
    overflow: 'hidden',
  },
  mainArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  editorContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  editorContent: {
    flex: 1,
    backgroundColor: '#1e1e2e',
    overflow: 'auto',
    position: 'relative',
  },
  emptyEditor: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: '#6c7086',
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '16px',
    opacity: 0.5,
  },
  emptyTitle: {
    fontSize: '18px',
    fontWeight: 500,
    color: '#a6adc8',
    marginBottom: '8px',
  },
  emptyDescription: {
    fontSize: '14px',
    color: '#6c7086',
    textAlign: 'center',
    maxWidth: '320px',
  },
  statusBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '4px 12px',
    backgroundColor: '#181825',
    borderTop: '1px solid #313244',
    fontSize: '12px',
    color: '#6c7086',
    height: '24px',
    flexShrink: 0,
  },
  statusLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  statusRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
};

export function Workspace({ children }: WorkspaceProps) {
  const { currentProject } = useProject();
  const { undo, redo, canUndo, canRedo } = useCommandHistoryContext();
  const [activeNavItem, setActiveNavItem] = useState<string>('levels');
  const [activeEditorType, setActiveEditorType] = useState<EditorType | null>(EditorType.Level);

  // Autosave state
  // TODO: Replace with actual autosave hook integration
  const [autosaveStatus] = useState<'saved' | 'saving' | 'unsaved' | 'error'>('saved');
  const [lastSaveTime] = useState<Date | undefined>(new Date());

  const handleNavItemClick = (itemId: string, editorType?: EditorType) => {
    setActiveNavItem(itemId);
    setActiveEditorType(editorType ?? null);
  };

  const renderEditorContent = () => {
    if (activeEditorType === EditorType.Asset) {
      return <AssetManager />;
    }

    if (activeEditorType === EditorType.Pattern) {
      return <PatternEditor />;
    }

    if (activeEditorType === EditorType.Enemy) {
      return <EnemyEditor />;
    }

    if (activeEditorType === EditorType.Boss) {
      return <BossEditor projectId={currentProject?.id || 'default'} />;
    }

    if (activeEditorType === EditorType.Level) {
      return <LevelEditor projectId={currentProject?.id || 'default'} />;
    }

    if (activeEditorType === EditorType.Player) {
      return <PlayerEditor projectId={currentProject?.id || 'default'} />;
    }

    if (activeEditorType === EditorType.Vfx) {
      return <VfxEditor projectId={currentProject?.id || 'default'} />;
    }

    if (activeEditorType === EditorType.Audio) {
      return <AudioEditor projectId={currentProject?.id || 'default'} />;
    }

    if (activeEditorType === EditorType.Timeline) {
      return <TimelineEditor projectId={currentProject?.id || 'default'} />;
    }

    if (activeEditorType === EditorType.Script) {
      return <ScriptEditor projectId={currentProject?.id || 'default'} />;
    }

    if (activeEditorType === EditorType.Preview) {
      return <GamePreview projectId={currentProject?.id || 'default'} />;
    }

    if (activeEditorType === EditorType.Settings) {
      return <SettingsEditor projectId={currentProject?.id || 'default'} />;
    }

    if (children) {
      return children;
    }

    return (
      <div style={styles.emptyEditor}>
        <div style={styles.emptyIcon}>&#9997;</div>
        <div style={styles.emptyTitle}>No editor selected</div>
        <div style={styles.emptyDescription}>
          Select an item from the sidebar to start editing
        </div>
      </div>
    );
  };

  return (
    <div data-testid="workspace" style={styles.workspace}>
      <Sidebar activeItem={activeNavItem} onItemClick={handleNavItemClick} />

      <div style={styles.mainArea}>
        <div style={styles.editorContainer}>
          <div style={styles.editorContent}>
            {renderEditorContent()}
          </div>
        </div>

        <div style={styles.statusBar}>
          <div style={styles.statusLeft}>
            <span>{currentProject?.name || 'No Project'}</span>
            <span>{activeNavItem}</span>
          </div>
          <div style={styles.statusRight}>
            <AutosaveIndicator status={autosaveStatus} lastSaveTime={lastSaveTime} />
            <UndoRedoButtons
              onUndo={undo}
              onRedo={redo}
              canUndo={canUndo}
              canRedo={canRedo}
            />
            <span>Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Workspace;
