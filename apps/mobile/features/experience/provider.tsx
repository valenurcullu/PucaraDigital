import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  createDemoExperience,
  createDemoExperienceReader,
  type QuinchoIntent,
  type AccountIntent,
  type SportsIntent,
  type MemberExperience,
} from '@pucara/shared';
import type { DemoPadelIntent } from '../padel/demo-session';
import {
  advanceDemoSession,
  resetDemoSession,
  restoreDemoSession,
  type LocalDemoSession,
  type PersistenceStatus,
} from './demo-persistence';
import { demoStorage } from './demo-storage';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: MemberExperience };
interface ExperienceContextValue {
  state: LoadState;
  reload: () => void;
  resetDemo: () => boolean;
  persistence: PersistenceStatus;
  recovered: boolean;
  resetCount: number;
  preview: (
    intent: DemoPadelIntent | SportsIntent | QuinchoIntent | AccountIntent,
    expected: MemberExperience,
  ) => boolean;
}
const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const session = useRef<LocalDemoSession | null>(null);
  const [persistence, setPersistence] = useState<PersistenceStatus>('session');
  const [recovered, setRecovered] = useState(false);
  const [resetCount, setResetCount] = useState(0);
  const publish = useCallback((next: LocalDemoSession) => {
    session.current = next;
    setPersistence(next.persistence);
    setRecovered(next.recovered);
    setState({ status: 'ready', data: next.data });
  }, []);
  const preview = useCallback(
    (
      intent: DemoPadelIntent | SportsIntent | QuinchoIntent | AccountIntent,
      expected: MemberExperience,
    ) => {
      const current = session.current;
      if (!current || current.data !== expected) return false;
      const next = advanceDemoSession(current, intent, demoStorage);
      if (!next) return false;
      publish(next);
      return true;
    },
    [publish],
  );
  const resetDemo = useCallback(() => {
    if (!session.current) return false;
    const next = resetDemoSession(createDemoExperience(), demoStorage);
    if (!next) return false;
    publish(next);
    // Discard open sheets, forms and stale selections as well as the shared data.
    setResetCount((count) => count + 1);
    return true;
  }, [publish]);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => {
    session.current = null;
    setState({ status: 'loading' });
    setRevision((value) => value + 1);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve()
      .then(() =>
        createDemoExperienceReader(process.env.EXPO_PUBLIC_DATA_MODE).read(
          controller.signal,
        ),
      )
      .then((seed) => {
        if (!controller.signal.aborted)
          publish(restoreDemoSession(seed, demoStorage));
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setState({
            status: 'error',
            message:
              error instanceof Error
                ? error.message
                : 'No pudimos cargar el contenido.',
          });
      });
    return () => controller.abort();
  }, [revision, publish]);
  const value = useMemo(
    () => ({
      state,
      reload,
      preview,
      resetDemo,
      persistence,
      recovered,
      resetCount,
    }),
    [state, reload, preview, resetDemo, persistence, recovered, resetCount],
  );
  return (
    <ExperienceContext.Provider value={value}>
      <Fragment key={resetCount}>{children}</Fragment>
    </ExperienceContext.Provider>
  );
}
export function useExperience() {
  const value = useContext(ExperienceContext);
  if (!value) throw new Error('ExperienceProvider no disponible');
  return value;
}
