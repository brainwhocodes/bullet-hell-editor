import { type CSSProperties } from 'react';
import type { Project } from '../services/ProjectService';

interface ProjectCardProps {
  project: Project;
  onClick: (project: Project) => void;
}

const styles: Record<string, CSSProperties> = {
  card: {
    backgroundColor: '#313244',
    borderRadius: '8px',
    padding: '16px',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease, transform 0.1s ease',
    border: '1px solid #45475a',
  },
  cardHover: {
    backgroundColor: '#45475a',
  },
  name: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#cdd6f4',
    marginBottom: '8px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  path: {
    fontSize: '12px',
    color: '#a6adc8',
    marginBottom: '8px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  lastModified: {
    fontSize: '11px',
    color: '#6c7086',
  },
};

function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours === 0) {
      const minutes = Math.floor(diff / (1000 * 60));
      return minutes <= 1 ? 'Just now' : `${minutes} minutes ago`;
    }
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  }
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;

  return date.toLocaleDateString();
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  const handleClick = () => {
    onClick(project);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick(project);
    }
  };

  return (
    <div
      data-testid={`project-card-${project.id}`}
      style={styles.card}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      onMouseEnter={(e) => {
        Object.assign(e.currentTarget.style, styles.cardHover);
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '#313244';
      }}
    >
      <div style={styles.name}>{project.name}</div>
      <div style={styles.path}>{project.path}</div>
      <div style={styles.lastModified}>
        Last modified: {formatDate(new Date(project.updated_at))}
      </div>
    </div>
  );
}

export default ProjectCard;
