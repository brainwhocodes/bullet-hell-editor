import './styles/global.css';
import { Home } from './pages/Home';
import { Workspace } from './pages/Workspace';
import { ProjectProvider, useProject } from './context/ProjectContext';
import { CommandHistoryProvider } from './context/CommandHistoryContext';

/**
 * Router component that displays the appropriate page based on project state.
 */
function AppRouter() {
  const { currentProject } = useProject();

  return (
    <div data-testid="app-root">
      {currentProject ? <Workspace /> : <Home />}
    </div>
  );
}

/**
 * Root application component with providers.
 */
function App() {
  return (
    <ProjectProvider>
      <CommandHistoryProvider>
        <AppRouter />
      </CommandHistoryProvider>
    </ProjectProvider>
  );
}

export default App;
