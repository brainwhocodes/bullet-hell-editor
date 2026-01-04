import { useState, type CSSProperties, type ReactNode } from 'react';
import { useProject, EditorType } from '../context/ProjectContext';
import { Sidebar } from '../components/Sidebar';
import { EditorTabs, type EditorTab } from '../components/EditorTabs';
import { PropertiesPanel, type PropertyGroup } from '../components/PropertiesPanel';
import { UndoRedoButtons } from '../components/UndoRedoButtons';
import { AutosaveIndicator } from '../components/AutosaveIndicator';
import { AssetManager } from './AssetManager';
import { PatternEditor } from './PatternEditor';
import { EnemyEditor } from './EnemyEditor';
import { BossEditor } from './BossEditor';
import { LevelEditor } from './LevelEditor';
import { PlayerEditor } from './PlayerEditor';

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

// Sample data for demonstration
const sampleTabs: EditorTab[] = [
  { id: 'level-1', title: 'Level 1', type: 'level' },
  { id: 'enemy-basic', title: 'Basic Enemy', type: 'enemy', isDirty: true },
  { id: 'pattern-spiral', title: 'Spiral Pattern', type: 'pattern' },
];

const samplePropertyGroups: PropertyGroup[] = [
  {
    id: 'transform',
    label: 'Transform',
    properties: [
      { key: 'x', label: 'X Position', value: 100, type: 'number' },
      { key: 'y', label: 'Y Position', value: 200, type: 'number' },
      { key: 'rotation', label: 'Rotation', value: 0, type: 'number' },
      { key: 'scale', label: 'Scale', value: 1, type: 'number' },
    ],
  },
  {
    id: 'appearance',
    label: 'Appearance',
    properties: [
      { key: 'color', label: 'Color', value: '#89b4fa', type: 'color' },
      { key: 'visible', label: 'Visible', value: true, type: 'boolean' },
    ],
  },
];

export function Workspace({ children }: WorkspaceProps) {
  const { currentProject } = useProject();
  const [activeNavItem, setActiveNavItem] = useState<string>('levels');
  const [activeEditorType, setActiveEditorType] = useState<EditorType | null>(EditorType.Level);
  const [tabs, setTabs] = useState<EditorTab[]>(sampleTabs);
  const [activeTabId, setActiveTabId] = useState<string>(sampleTabs[0]?.id || '');
  const [selectedItem] = useState<{ type: string; name: string } | undefined>({
    type: 'Enemy',
    name: 'Basic Enemy',
  });
  const [propertyGroups] = useState<PropertyGroup[]>(samplePropertyGroups);

  // Command history state for undo/redo
  // TODO: Replace with actual command history context integration
  const [canUndo, _setCanUndo] = useState(false);
  const [canRedo, _setCanRedo] = useState(false);

  // Expose setters for future command history integration
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const setCanUndo = _setCanUndo;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const setCanRedo = _setCanRedo;

  const handleUndo = () => {
    // TODO: Connect to command history context when available
    console.log('Undo action triggered');
  };

  const handleRedo = () => {
    // TODO: Connect to command history context when available
    console.log('Redo action triggered');
  };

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

    if (children) {
      return children;
    }

    if (tabs.length === 0) {
      return (
        <div style={styles.emptyEditor}>
          <div style={styles.emptyIcon}>&#9997;</div>
          <div style={styles.emptyTitle}>No editors open</div>
          <div style={styles.emptyDescription}>
            Select an item from the sidebar to start editing
          </div>
        </div>
      );
    }

    return (
      <div style={styles.emptyEditor}>
        <div style={styles.emptyIcon}>&#128196;</div>
        <div style={styles.emptyTitle}>
          {tabs.find((t) => t.id === activeTabId)?.title || 'Editor'}
        </div>
        <div style={styles.emptyDescription}>
          Editor content will appear here
        </div>
      </div>
    );
  };

  const handleTabClick = (tabId: string) => {
    setActiveTabId(tabId);
  };

  const handleTabClose = (tabId: string) => {
    setTabs((prev) => {
      const newTabs = prev.filter((t) => t.id !== tabId);
      if (activeTabId === tabId && newTabs.length > 0) {
        const firstTab = newTabs[0];
        if (firstTab) {
          setActiveTabId(firstTab.id);
        }
      }
      return newTabs;
    });
  };

  const handlePropertyChange = (key: string, value: string | number | boolean) => {
    console.log('Property changed:', key, value);
    // Handle property changes here
  };

  return (
    <div data-testid="workspace" style={styles.workspace}>
      <Sidebar activeItem={activeNavItem} onItemClick={handleNavItemClick} />

      <div style={styles.mainArea}>
        <div style={styles.editorContainer}>
          <EditorTabs
            tabs={tabs}
            activeTabId={activeTabId}
            onTabClick={handleTabClick}
            onTabClose={handleTabClose}
          />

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
              onUndo={handleUndo}
              onRedo={handleRedo}
              canUndo={canUndo}
              canRedo={canRedo}
            />
            <span>Ready</span>
          </div>
        </div>
      </div>

      <PropertiesPanel
        selectedItem={selectedItem}
        groups={propertyGroups}
        onPropertyChange={handlePropertyChange}
      />
    </div>
  );
}

export default Workspace;
