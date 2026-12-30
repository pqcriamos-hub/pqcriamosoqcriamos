import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
interface EditState {
  dirty: boolean;
  busy: boolean;
}
const Edits = createContext<{
  report: (id: string, state: EditState | null) => void;
  dirty: boolean;
  busy: boolean;
}>({ report: () => {}, dirty: false, busy: false });
export function EditingProvider({ children }: { children: ReactNode }) {
  const [states, setStates] = useState<Record<string, EditState>>({});
  const report = useCallback(
    (id: string, state: EditState | null) =>
      setStates((previous) => {
        const next = { ...previous };
        if (state) next[id] = state;
        else delete next[id];
        return next;
      }),
    [],
  );
  const dirty = Object.values(states).some((s) => s.dirty),
    busy = Object.values(states).some((s) => s.busy);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty || busy) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, busy]);
  const value = useMemo(() => ({ report, dirty, busy }), [report, dirty, busy]);
  return <Edits.Provider value={value}>{children}</Edits.Provider>;
}
export const useEditingState = () => useContext(Edits);
export function useUnsavedChanges(id: string, dirty: boolean, busy = false) {
  const { report } = useContext(Edits);
  useEffect(() => {
    report(id, { dirty, busy });
  }, [report, id, dirty, busy]);
  useEffect(() => () => report(id, null), [report, id]);
}
