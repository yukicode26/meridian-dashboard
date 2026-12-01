import { createContext, useContext } from 'react';
import type { Action, Invoice } from './model';
export type Workspace = {
  rows: Invoice[]; warning: string; message: string; undo: Invoice | null;
  theme: 'light' | 'dark'; changeTheme: (dark: boolean) => void;
  act: (action: Action, message: string) => void; restore: () => void;
};
export const WorkspaceContext = createContext<Workspace | null>(null);
export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error('Workspace provider is missing');
  return value;
}
