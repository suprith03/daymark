import { createContext, useContext } from 'react'
import type { Area, Meeting, WorkItem, Workspace, View } from './model'

export type Overlay =
  | { kind: 'search' | 'view' | 'notifications' | 'reset' | 'schedule' | 'menu' | 'pins' }
  | { kind: 'edit'; item?: WorkItem; client?: string; area?: Area }
  | { kind: 'item' | 'quick'; item: WorkItem }
  | { kind: 'meeting'; event: Meeting }

type ContextValue = {
  workspace: Workspace
  patch: (changes: Partial<Workspace>) => void
  items: WorkItem[]
  areas: readonly Area[]
  events: Meeting[]
  open: (overlay: Overlay | null) => void
  go: (route: string) => void
  notify: (message: string, undo?: () => void) => void
  switchView: (view: View) => void
  togglePin: (client: string) => void
  saveItem: (item: WorkItem) => void
  reset: () => void
}
export const WorkspaceContext = createContext<ContextValue | null>(null)
export function useWorkspace() {
  const value = useContext(WorkspaceContext)
  if (!value) throw new Error('Missing workspace provider')
  return value
}
export const storageKey = 'daymark:workspace:v1'
