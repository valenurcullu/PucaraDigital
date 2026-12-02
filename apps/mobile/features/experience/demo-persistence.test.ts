import { describe, expect, it, vi } from 'vitest';
import {
  createDemoExperience,
  availableDemoQuinchoSlots,
} from '@pucara/shared';
import { demoStorage as nativeStorage } from './demo-storage';
import {
  advanceDemoSession,
  demoStorageKey,
  freshDemoSession,
  resetDemoSession,
  restoreDemoSession,
  type DemoStorage,
  type LocalDemoSession,
} from './demo-persistence';

const seed = () => createDemoExperience('2026-12-02');
function memory() {
  const map = new Map<string, string>();
  const storage: DemoStorage = {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
  return { storage, map };
}
const rehydrate = (storage: DemoStorage) =>
  restoreDemoSession(createDemoExperience('2026-12-05'), storage);
function change(
  session: LocalDemoSession,
  input: unknown,
  storage?: DemoStorage,
) {
  const next = advanceDemoSession(session, input, storage);
  expect(next).toBeDefined();
  return next!;
}
const slot = {
  court_id: 'unica',
  starts_at: '2026-12-03T08:00:00-03:00',
  ends_at: '2026-12-03T09:30:00-03:00',
  price_minor: 4000000,
};
describe('persistencia exclusiva de operaciones demo', () => {
  it('no escribe durante la hidratación ni duplica catálogos o identidades', () => {
    const { storage, map } = memory();
    const session = restoreDemoSession(seed(), storage);
    expect(map.size).toBe(0);
    change(
      session,
      { action: 'book', id: 'turno-local', slot, method: 'credit' },
      storage,
    );
    const raw = map.get(demoStorageKey)!;
    expect(Object.keys(JSON.parse(raw))).toEqual([
      'version',
      'day',
      'commands',
    ]);
    for (const word of [
      'Martín',
      'Ferreyra',
      'family',
      'account',
      'notices',
      'scholarships',
      'supabase',
      'token',
    ])
      expect(raw).not.toContain(word);
  });
  it('recupera la reserva y sus fechas aunque abra otro día, sin gastar dos créditos', () => {
    const { storage } = memory();
    const next = change(
      restoreDemoSession(seed(), storage),
      { action: 'book', id: 'turno-local', slot, method: 'credit' },
      storage,
    );
    expect(rehydrate(storage).data).toEqual(next.data);
    expect(rehydrate(storage).data.padel.availableCredits).toBe(0);
  });
  it('conserva cancelación y crédito recuperado sin duplicarlo', () => {
    const { storage } = memory();
    let next = change(
      restoreDemoSession(seed(), storage),
      { action: 'book', id: 'turno-local', slot, method: 'credit' },
      storage,
    );
    next = change(
      next,
      { action: 'cancel', id: 'turno-local', exampleEligible: true },
      storage,
    );
    expect(rehydrate(storage).data).toEqual(next.data);
    expect(rehydrate(storage).data.padel.availableCredits).toBe(1);
    expect(
      advanceDemoSession(
        next,
        { action: 'cancel', id: 'turno-local', exampleEligible: true },
        storage,
      ),
    ).toBeUndefined();
  });
  it('conserva una modificación de horario sin cobrar ni generar créditos', () => {
    const { storage } = memory();
    const next = change(
      restoreDemoSession(seed(), storage),
      { action: 'move', id: 'padel-demo', slot },
      storage,
    );
    expect(rehydrate(storage).data).toEqual(next.data);
    expect(next.data.padel.availableCredits).toBe(1);
  });
  it('recupera quincho pendiente y su cancelación posterior', () => {
    const { storage } = memory();
    let next = restoreDemoSession(seed(), storage);
    const slotId = availableDemoQuinchoSlots(next.data, 'quincho-1')[0]!.id;
    next = change(
      next,
      { action: 'quincho-request', id: 'solicitud-local', slotId },
      storage,
    );
    expect(rehydrate(storage).data).toEqual(next.data);
    next = change(
      rehydrate(storage),
      { action: 'quincho-cancel', id: 'solicitud-local' },
      storage,
    );
    expect(rehydrate(storage).data).toEqual(next.data);
  });
  it('reconstruye cupos e inscripciones sin mezclar integrantes', () => {
    const { storage } = memory();
    let next = restoreDemoSession(seed(), storage);
    next = change(
      next,
      {
        action: 'enroll',
        personId: 'sofia-demo',
        activityId: 'yoga',
        at: '2026-12-02T12:00:00Z',
      },
      storage,
    );
    next = change(
      next,
      {
        action: 'enroll',
        personId: 'member-demo',
        activityId: 'yoga',
        at: '2026-12-02T12:00:00Z',
      },
      storage,
    );
    expect(rehydrate(storage).data).toEqual(next.data);
    expect(rehydrate(storage).data.activities[0]!.availablePlaces).toBe(2);
    next = change(
      next,
      {
        action: 'unenroll',
        personId: 'sofia-demo',
        activityId: 'yoga',
        at: '2026-12-02T13:00:00Z',
      },
      storage,
    );
    expect(rehydrate(storage).data).toEqual(next.data);
    expect(
      next.data.sports.enrollments.find((e) => e.personId === 'member-demo')
        ?.active,
    ).toBe(true);
  });
  it('recupera entrenamiento en curso, pesos opcionales, series y finalización', () => {
    const { storage } = memory();
    let next = restoreDemoSession(seed(), storage);
    const routine = next.data.sports.routines[0]!,
      day = routine.days[0]!,
      exercise = day.exercises[0]!;
    next = change(
      next,
      {
        action: 'start',
        personId: 'member-demo',
        routineId: routine.id,
        dayId: day.id,
        id: 'sesion-local',
        at: '2026-12-02T12:00:00Z',
      },
      storage,
    );
    next = change(
      next,
      {
        action: 'set',
        personId: 'member-demo',
        id: 'sesion-local',
        exerciseId: exercise.id,
        index: 0,
        field: 'kg',
        value: '92,5',
      },
      storage,
    );
    next = change(
      next,
      {
        action: 'add-set',
        personId: 'member-demo',
        id: 'sesion-local',
        exerciseId: exercise.id,
      },
      storage,
    );
    next = change(
      next,
      {
        action: 'remove-set',
        personId: 'member-demo',
        id: 'sesion-local',
        exerciseId: exercise.id,
        index: 1,
      },
      storage,
    );
    expect(rehydrate(storage).data).toEqual(next.data);
    next = change(
      rehydrate(storage),
      { action: 'restore-set', personId: 'member-demo', id: 'sesion-local' },
      storage,
    );
    next = change(
      next,
      {
        action: 'track-weights',
        personId: 'member-demo',
        id: 'sesion-local',
        value: false,
      },
      storage,
    );
    next = change(
      next,
      { action: 'complete-all', personId: 'member-demo', id: 'sesion-local' },
      storage,
    );
    next = change(
      next,
      {
        action: 'finish',
        personId: 'member-demo',
        id: 'sesion-local',
        at: '2026-12-02T13:00:00Z',
      },
      storage,
    );
    expect(rehydrate(storage).data).toEqual(next.data);
    expect(next.data.sports.workouts).toHaveLength(3);
  });
  it('recupera cuota pagada, saldo y un único comprobante ilustrativo', () => {
    const { storage } = memory();
    const next = change(
      restoreDemoSession(seed(), storage),
      {
        action: 'fee-pay-demo',
        dueId: 'cuota-vencida',
        receiptId: 'pago-local',
      },
      storage,
    );
    expect(rehydrate(storage).data).toEqual(next.data);
    expect(rehydrate(storage).data.account.amountDueMinor).toBe(5800000);
    expect(
      rehydrate(storage).data.account.receipts.filter(
        (r) => r.id === 'pago-local',
      ),
    ).toHaveLength(1);
  });
  it('reinicia todos los módulos y elimina sólo la clave propia', () => {
    const { storage, map } = memory();
    map.set('preferencias-otro-sitio', 'conservar');
    let next = restoreDemoSession(seed(), storage);
    next = change(
      next,
      { action: 'cancel', id: 'padel-demo', exampleEligible: true },
      storage,
    );
    next = change(
      next,
      {
        action: 'fee-pay-demo',
        dueId: 'cuota-vencida',
        receiptId: 'pago-local',
      },
      storage,
    );
    const reset = resetDemoSession(seed(), storage)!;
    expect(next.data.account.amountDueMinor).toBe(5800000);
    expect(reset.data).toEqual(seed());
    expect(reset.journal.commands).toEqual([]);
    expect(map.has(demoStorageKey)).toBe(false);
    expect(map.get('preferencias-otro-sitio')).toBe('conservar');
    expect(restoreDemoSession(seed(), storage).data).toEqual(seed());
  });
  it('aísla los cambios entre almacenamientos de navegadores', () => {
    const a = memory(),
      b = memory();
    change(
      restoreDemoSession(seed(), a.storage),
      { action: 'cancel', id: 'padel-demo', exampleEligible: true },
      a.storage,
    );
    expect(rehydrate(a.storage).data.padel.availableCredits).toBe(2);
    expect(
      restoreDemoSession(seed(), b.storage).data.padel.availableCredits,
    ).toBe(1);
  });
  it.each([
    '{mal JSON',
    JSON.stringify({ version: 999, day: '2026-12-02', commands: [] }),
    JSON.stringify({ version: 1, day: '2026-02-30', commands: [] }),
    JSON.stringify({
      version: 1,
      day: '2026-12-02',
      commands: [
        { action: 'fee-pay-demo', dueId: 'inexistente', receiptId: 'x' },
      ],
    }),
    JSON.stringify({
      version: 1,
      day: '2026-12-02',
      commands: [{ action: 'cancel', id: 'padel-demo', exampleEligible: 'sí' }],
    }),
    JSON.stringify({
      version: 1,
      day: '2026-12-02',
      commands: [],
      secret: 'dato-no-permitido',
    }),
  ])(
    'recupera datos corruptos o incompatibles sin una recuperación parcial: %s',
    (raw) => {
      const { storage, map } = memory();
      map.set(demoStorageKey, raw);
      const next = restoreDemoSession(seed(), storage);
      expect(next.data).toEqual(seed());
      expect(next.recovered).toBe(true);
      expect(map.has(demoStorageKey)).toBe(false);
    },
  );
  it('no registra operaciones rechazadas ni entradas de datos personales arbitrarios', () => {
    const { storage, map } = memory(),
      next = restoreDemoSession(seed(), storage);
    expect(
      advanceDemoSession(
        next,
        {
          action: 'start',
          personId: 'persona-real',
          routineId: 'x',
          dayId: 'A',
          id: 'y',
          at: '2026-12-02T12:00:00Z',
        },
        storage,
      ),
    ).toBeUndefined();
    expect(
      advanceDemoSession(
        next,
        { action: 'cancel', id: 'no-existe', exampleEligible: true },
        storage,
      ),
    ).toBeUndefined();
    expect(map.size).toBe(0);
  });
  it('tolera almacenamiento bloqueado y cuota agotada sin perder la sesión en memoria', () => {
    const blocked: DemoStorage = {
      getItem: () => {
        throw Error('blocked');
      },
      setItem: () => {
        throw Error('quota');
      },
      removeItem: () => {
        throw Error('blocked');
      },
    };
    const current = restoreDemoSession(seed(), blocked);
    expect(current.persistence).toBe('unavailable');
    const next = change(
      current,
      { action: 'cancel', id: 'padel-demo', exampleEligible: true },
      blocked,
    );
    expect(next.persistence).toBe('unavailable');
    expect(next.data.padel.availableCredits).toBe(2);
    expect(resetDemoSession(seed(), blocked)).toBeUndefined();
  });
  it('no usa almacenamiento en Expo y puede reiniciar su sesión', () => {
    expect(nativeStorage).toBeUndefined();
    const local = freshDemoSession(seed(), 'session');
    const next = change(local, {
      action: 'cancel',
      id: 'padel-demo',
      exampleEligible: true,
    });
    expect(next.persistence).toBe('session');
    expect(next.journal.commands).toEqual([]);
    expect(resetDemoSession(seed())!.data).toEqual(seed());
  });
  it('no vuelve a escribir automáticamente datos recuperados', () => {
    const { storage } = memory();
    change(
      restoreDemoSession(seed(), storage),
      { action: 'cancel', id: 'padel-demo', exampleEligible: true },
      storage,
    );
    const write = vi.spyOn(storage, 'setItem');
    rehydrate(storage);
    expect(write).not.toHaveBeenCalled();
  });
});
