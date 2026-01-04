import { useState, useEffect, type CSSProperties } from 'react';
import projectService from '../services/ProjectService';

interface NewProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, location: string) => void;
}

const styles: Record<string, CSSProperties> = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  dialog: {
    backgroundColor: '#1e1e2e',
    borderRadius: '12px',
    padding: '24px',
    width: '100%',
    maxWidth: '480px',
    border: '1px solid #45475a',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
  },
  title: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#cdd6f4',
    marginBottom: '24px',
  },
  formGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#a6adc8',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '6px',
    color: '#cdd6f4',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s ease',
  },
  inputFocus: {
    borderColor: '#89b4fa',
  },
  locationWrapper: {
    display: 'flex',
    gap: '8px',
  },
  locationInput: {
    flex: 1,
    padding: '10px 12px',
    backgroundColor: '#313244',
    border: '1px solid #45475a',
    borderRadius: '6px',
    color: '#cdd6f4',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s ease',
  },
  browseButton: {
    padding: '10px 16px',
    backgroundColor: '#45475a',
    border: 'none',
    borderRadius: '6px',
    color: '#cdd6f4',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    whiteSpace: 'nowrap',
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '24px',
  },
  cancelButton: {
    padding: '10px 20px',
    backgroundColor: 'transparent',
    border: '1px solid #45475a',
    borderRadius: '6px',
    color: '#a6adc8',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  createButton: {
    padding: '10px 20px',
    backgroundColor: '#89b4fa',
    border: 'none',
    borderRadius: '6px',
    color: '#1e1e2e',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
  createButtonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  error: {
    color: '#f38ba8',
    fontSize: '12px',
    marginTop: '4px',
  },
};

export function NewProjectDialog({ isOpen, onClose, onCreate }: NewProjectDialogProps) {
  const [projectName, setProjectName] = useState('');
  const [projectLocation, setProjectLocation] = useState('');
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setProjectName('');
      setProjectLocation('');
      setNameError('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const validateName = (name: string): boolean => {
    if (!name.trim()) {
      setNameError('Project name is required');
      return false;
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(name)) {
      setNameError('Project name can only contain letters, numbers, hyphens, and underscores');
      return false;
    }
    setNameError('');
    return true;
  };

  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setProjectName(value);
    if (value) {
      validateName(value);
    } else {
      setNameError('');
    }
  };

  const handleLocationChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setProjectLocation(event.target.value);
  };

  const handleBrowse = async () => {
    const folder = await projectService.selectFolder();
    if (folder) {
      setProjectLocation(folder);
    }
  };

  const handleCreate = () => {
    if (!validateName(projectName)) return;
    if (!projectLocation.trim()) return;
    onCreate(projectName, projectLocation);
  };

  const handleOverlayClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const isValid = projectName.trim() && projectLocation.trim() && !nameError;

  if (!isOpen) return null;

  return (
    <div style={styles.overlay} onClick={handleOverlayClick}>
      <div style={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <h2 id="dialog-title" style={styles.title}>Create New Project</h2>

        <div style={styles.formGroup}>
          <label htmlFor="project-name" style={styles.label}>
            Project Name
          </label>
          <input
            id="project-name"
            type="text"
            data-testid="project-name-input"
            style={styles.input}
            value={projectName}
            onChange={handleNameChange}
            placeholder="my-project"
            autoFocus
            onFocus={(e) => {
              e.target.style.borderColor = '#89b4fa';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#45475a';
            }}
          />
          {nameError && <div style={styles.error}>{nameError}</div>}
        </div>

        <div style={styles.formGroup}>
          <label htmlFor="project-location" style={styles.label}>
            Location
          </label>
          <div style={styles.locationWrapper}>
            <input
              id="project-location"
              type="text"
              data-testid="project-location-input"
              style={styles.locationInput}
              value={projectLocation}
              onChange={handleLocationChange}
              placeholder="/path/to/projects"
              onFocus={(e) => {
                e.target.style.borderColor = '#89b4fa';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#45475a';
              }}
            />
            <button
              type="button"
              data-testid="project-location-browse"
              style={styles.browseButton}
              onClick={handleBrowse}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#585b70';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#45475a';
              }}
            >
              Browse
            </button>
          </div>
        </div>

        <div style={styles.buttonGroup}>
          <button
            type="button"
            data-testid="create-project-cancel"
            style={styles.cancelButton}
            onClick={onClose}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#45475a';
              e.currentTarget.style.color = '#cdd6f4';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#a6adc8';
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="create-project-submit"
            style={{
              ...styles.createButton,
              ...(isValid ? {} : styles.createButtonDisabled),
            }}
            onClick={handleCreate}
            disabled={!isValid}
            onMouseEnter={(e) => {
              if (isValid) {
                e.currentTarget.style.backgroundColor = '#74a8f7';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#89b4fa';
            }}
          >
            Create Project
          </button>
        </div>
      </div>
    </div>
  );
}

export default NewProjectDialog;
