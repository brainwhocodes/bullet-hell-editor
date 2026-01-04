/**
 * Project context for managing project state across the application.
 *
 * @module context/ProjectContext
 */

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react'
import type { Project } from '../services/ProjectService'

/**
 * Editor types available in the application.
 */
export enum EditorType {
  Level = 'level',
  Enemy = 'enemy',
  Pattern = 'pattern',
  Boss = 'boss',
  Player = 'player',
  Vfx = 'vfx',
  Audio = 'audio',
  Timeline = 'timeline',
  Script = 'script',
  Preview = 'preview',
  Asset = 'asset',
  Settings = 'settings',
}

/**
 * Represents an open editor tab.
 */
export interface EditorTab {
  id: string
  title: string
  type: EditorType
  data?: unknown
}

/**
 * Project context state shape.
 */
export interface ProjectContextState {
  currentProject: Project | null
  isLoading: boolean
  openEditors: EditorTab[]
  activeEditorId: string | null
}

/**
 * Project context actions.
 */
export interface ProjectContextActions {
  setProject: (project: Project) => void
  clearProject: () => void
  openEditor: (tab: EditorTab) => void
  closeEditor: (id: string) => void
  setActiveEditor: (id: string) => void
}

/**
 * Combined project context value.
 */
export type ProjectContextValue = ProjectContextState & ProjectContextActions

/**
 * Default context state.
 */
const defaultState: ProjectContextState = {
  currentProject: null,
  isLoading: false,
  openEditors: [],
  activeEditorId: null,
}

/**
 * Project context instance.
 */
const ProjectContext = createContext<ProjectContextValue | null>(null)

/**
 * Props for ProjectProvider component.
 */
export interface ProjectProviderProps {
  children: ReactNode
}

/**
 * Provider component for project context.
 *
 * Wraps the application to provide project state management.
 *
 * @param props - Provider props containing children
 * @returns Provider component wrapping children
 */
export function ProjectProvider({ children }: ProjectProviderProps): ReactNode {
  const [currentProject, setCurrentProject] = useState<Project | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [openEditors, setOpenEditors] = useState<EditorTab[]>([])
  const [activeEditorId, setActiveEditorId] = useState<string | null>(null)

  const setProject = useCallback((project: Project) => {
    setIsLoading(true)
    setCurrentProject(project)
    setOpenEditors([])
    setActiveEditorId(null)
    setIsLoading(false)
  }, [])

  const clearProject = useCallback(() => {
    setCurrentProject(null)
    setOpenEditors([])
    setActiveEditorId(null)
  }, [])

  const openEditor = useCallback((tab: EditorTab) => {
    setOpenEditors((prev) => {
      // Check if editor is already open
      const existingIndex = prev.findIndex((editor) => editor.id === tab.id)
      if (existingIndex !== -1) {
        // Editor already exists, just set it as active
        setActiveEditorId(tab.id)
        return prev
      }
      // Add new editor tab
      setActiveEditorId(tab.id)
      return [...prev, tab]
    })
  }, [])

  const closeEditor = useCallback((id: string) => {
    setOpenEditors((prev) => {
      const index = prev.findIndex((editor) => editor.id === id)
      if (index === -1) {
        return prev
      }

      const newEditors = prev.filter((editor) => editor.id !== id)

      // Update active editor if the closed one was active
      setActiveEditorId((currentActive) => {
        if (currentActive !== id) {
          return currentActive
        }
        // Select adjacent tab or null if no tabs remain
        if (newEditors.length === 0) {
          return null
        }
        // Prefer the tab to the left, or the first tab if closing leftmost
        const newIndex = Math.max(0, index - 1)
        return newEditors[newIndex]?.id ?? null
      })

      return newEditors
    })
  }, [])

  const setActiveEditorAction = useCallback((id: string) => {
    setActiveEditorId(id)
  }, [])

  const value = useMemo<ProjectContextValue>(
    () => ({
      currentProject,
      isLoading,
      openEditors,
      activeEditorId,
      setProject,
      clearProject,
      openEditor,
      closeEditor,
      setActiveEditor: setActiveEditorAction,
    }),
    [
      currentProject,
      isLoading,
      openEditors,
      activeEditorId,
      setProject,
      clearProject,
      openEditor,
      closeEditor,
      setActiveEditorAction,
    ]
  )

  return (
    <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
  )
}

/**
 * Hook for consuming project context.
 *
 * Must be used within a ProjectProvider.
 *
 * @returns Project context value with state and actions
 * @throws Error if used outside of ProjectProvider
 */
export function useProject(): ProjectContextValue {
  const context = useContext(ProjectContext)

  if (context === null) {
    throw new Error('useProject must be used within a ProjectProvider')
  }

  return context
}

export default ProjectContext
