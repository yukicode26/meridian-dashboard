import { useEffect, useReducer, useState, type ReactNode } from 'react';
import { invoiceReducer, type Action, type Invoice } from './model';
import { browserStorage, loadInvoices, loadTheme, saveInvoices, THEME_KEY, type StoragePort } from './storage';
import { WorkspaceContext } from './context';
export function WorkspaceProvider({children, storage = browserStorage()}: {children: ReactNode; storage?: StoragePort}) {
  const [initial] = useState(() => loadInvoices(storage));
  const [rows, dispatch] = useReducer(invoiceReducer, initial.rows);
  const [writable, setWritable] = useState(initial.writable);
  const [warning, setWarning] = useState(initial.warning);
  const [message, setMessage] = useState('');
  const [undo, setUndo] = useState<Invoice | null>(null);
  const [theme, setTheme] = useState(() => loadTheme(storage));
  useEffect(() => {
    document.documentElement.classList.add('meridian-theme');
    document.documentElement.dataset.theme = theme;
    return () => { document.documentElement.classList.remove('meridian-theme'); delete document.documentElement.dataset.theme; };
  }, [theme]);
  function act(action: Action, text: string) {
    const next = invoiceReducer(rows, action);
    if (next === rows) { setMessage('This change could not be applied. Check the invoice data.'); return; }
    if (action.type === 'delete') setUndo(rows.find(r=>r.id===action.id && r.state==='draft') ?? null);
    if (action.type === 'reset' || action.type === 'restore') setUndo(null);
    dispatch(action);
    if (writable || action.type === 'reset') {
      const error = saveInvoices(storage, next);
      setWarning(error); setWritable(!error);
    }
    setMessage(text);
  }
  function changeTheme(dark: boolean) {
    const next = dark ? 'dark' : 'light';
    setTheme(next);
    try { if (!storage) throw new Error(); storage.setItem(THEME_KEY,next); }
    catch { setMessage('Theme changed for this visit. Your preference could not be saved.'); }
  }
  return <WorkspaceContext value={{rows,warning,message,undo,theme,changeTheme,act,restore:()=>{if(undo) act({type:'restore',invoice:undo},`Restored ${undo.id}.`);}}}>{children}</WorkspaceContext>;
}
