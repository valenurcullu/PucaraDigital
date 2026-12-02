import {
  createDemoExperience,
  demoCommandSchema,
  demoJournalSchema,
  demoJournalVersion,
  previewAccount,
  previewQuincho,
  previewSports,
  type MemberExperience,
  type DemoJournal,
  type DemoLocalCommand,
} from '@pucara/shared';
import { previewPadel } from '../padel/demo-session';

export const demoStorageKey = 'pucara.digital.demo';
export interface DemoStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
export type PersistenceStatus = 'local' | 'session' | 'unavailable';
export interface LocalDemoSession {
  data: MemberExperience;
  journal: DemoJournal;
  persistence: PersistenceStatus;
  recovered: boolean;
}
export function applyDemoCommand(
  data: MemberExperience,
  intent: DemoLocalCommand,
) {
  switch (intent.action) {
    case 'book':
    case 'move':
    case 'cancel':
      return previewPadel(data, intent);
    case 'quincho-request':
    case 'quincho-cancel':
      return previewQuincho(data, intent);
    case 'fee-pay-demo':
      return previewAccount(data, intent);
    default:
      return previewSports(data, intent);
  }
}
export function freshDemoSession(
  data: MemberExperience,
  persistence: PersistenceStatus,
): LocalDemoSession {
  return {
    data,
    journal: {
      version: demoJournalVersion,
      day: data.referenceInstant.slice(0, 10),
      commands: [],
    },
    persistence,
    recovered: false,
  };
}
export function restoreDemoSession(
  seed: MemberExperience,
  storage?: DemoStorage,
): LocalDemoSession {
  const fresh = freshDemoSession(seed, storage ? 'local' : 'session');
  if (!storage) return fresh;
  let raw: string | null;
  try {
    raw = storage.getItem(demoStorageKey);
  } catch {
    return { ...fresh, persistence: 'unavailable' };
  }
  if (!raw) return fresh;
  try {
    if (raw.length > 2000000) throw new Error('Demo demasiado grande');
    const journal = demoJournalSchema.parse(JSON.parse(raw));
    let data = createDemoExperience(journal.day);
    for (const command of journal.commands) {
      const next = applyDemoCommand(data, command);
      if (!next) throw new Error('Operación demo incompatible');
      data = next;
    }
    return { data, journal, persistence: 'local', recovered: false };
  } catch {
    try {
      storage.removeItem(demoStorageKey);
    } catch {
      return { ...fresh, persistence: 'unavailable', recovered: true };
    }
    return { ...fresh, recovered: true };
  }
}
/** No writes during hydration; only successful local operations are recorded. */
export function advanceDemoSession(
  session: LocalDemoSession,
  input: unknown,
  storage?: DemoStorage,
): LocalDemoSession | undefined {
  const parsed = demoCommandSchema.safeParse(input);
  if (!parsed.success || (storage && session.journal.commands.length >= 10000))
    return;
  const data = applyDemoCommand(session.data, parsed.data);
  if (!data) return;
  if (!storage)
    return { ...session, data, persistence: 'session', recovered: false };
  const journal = {
    ...session.journal,
    commands: [...session.journal.commands, parsed.data],
  };
  let persistence: PersistenceStatus = storage ? 'local' : 'session';
  if (storage) {
    try {
      const raw = JSON.stringify(journal);
      if (raw.length > 2000000) throw new Error('Demo demasiado grande');
      storage.setItem(demoStorageKey, raw);
    } catch {
      persistence = 'unavailable';
    }
  }
  return { data, journal, persistence, recovered: false };
}
export function resetDemoSession(
  seed: MemberExperience,
  storage?: DemoStorage,
): LocalDemoSession | undefined {
  // Do not report success if the previous persisted demo could reappear on reload.
  try {
    storage?.removeItem(demoStorageKey);
  } catch {
    return;
  }
  return freshDemoSession(seed, storage ? 'local' : 'session');
}
