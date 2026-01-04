import { useState, useEffect, useCallback, type CSSProperties } from 'react';
import projectService, { type Project } from '../services/ProjectService';
import { ProjectCard } from '../components/ProjectCard';
import { NewProjectDialog } from '../components/NewProjectDialog';
import { useProject } from '../context/ProjectContext';

const styles: Record<string, CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    padding: '48px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '48px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 700,
    color: '#cdd6f4',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#a6adc8',
  },
  actions: {
    display: 'flex',
    gap: '16px',
    marginBottom: '40px',
  },
  primaryButton: {
    padding: '12px 24px',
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
  secondaryButton: {
    padding: '12px 24px',
    backgroundColor: 'transparent',
    border: '1px solid #45475a',
    borderRadius: '8px',
    color: '#cdd6f4',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#cdd6f4',
    marginBottom: '16px',
  },
  projectList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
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

export function Home() {
  const { setProject } = useProject();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isNewProjectDialogOpen, setIsNewProjectDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    try {
      const recentProjects = await projectService.getRecentProjects();
      setProjects(recentProjects);
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleNewProject = () => {
    setIsNewProjectDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsNewProjectDialogOpen(false);
  };

  const handleCreateProject = async (name: string, location: string) => {
    try {
      const project = await projectService.createProject({ name, location });
      setIsNewProjectDialogOpen(false);
      setProject(project);
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  const handleOpenProject = async () => {
    const folder = await projectService.selectFolder();
    if (folder) {
      const project = await projectService.openProject(folder);
      setProject(project);
    }
  };

  const handleProjectClick = async (project: Project) => {
    try {
      const openedProject = await projectService.openProject(project.id);
      setProject(openedProject);
    } catch (error) {
      console.error('Failed to open project:', error);
    }
  };

  return (
    <div data-testid="home-screen" style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Bullet Editor</h1>
        <p style={styles.subtitle}>A modern outline-based editor for your ideas</p>
      </header>

      <div style={styles.actions}>
        <button
          type="button"
          data-testid="new-project-button"
          style={styles.primaryButton}
          onClick={handleNewProject}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#74a8f7';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#89b4fa';
          }}
        >
          <span>+</span>
          New Project
        </button>
        <button
          type="button"
          data-testid="open-project-button"
          style={styles.secondaryButton}
          onClick={handleOpenProject}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#45475a';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          Open Project
        </button>
      </div>

      <section>
        <h2 style={styles.sectionTitle}>Recent Projects</h2>

        {isLoading ? (
          <div>Loading...</div>
        ) : projects.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>&#128193;</div>
            <h3 style={styles.emptyTitle}>No recent projects</h3>
            <p style={styles.emptyDescription}>
              Create a new project or open an existing one to get started.
            </p>
          </div>
        ) : (
          <div data-testid="project-list" style={styles.projectList}>
            {projects.map((project) => (
              <div key={project.id} data-testid={`project-item-${project.id}`}>
                <ProjectCard project={project} onClick={handleProjectClick} />
              </div>
            ))}
          </div>
        )}
      </section>

      <NewProjectDialog
        isOpen={isNewProjectDialogOpen}
        onClose={handleCloseDialog}
        onCreate={handleCreateProject}
      />
    </div>
  );
}

export default Home;
