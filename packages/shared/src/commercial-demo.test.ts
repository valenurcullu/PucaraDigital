import { describe, expect, it } from 'vitest';
import {
  createDemoExperience,
  availableDemoQuinchoSlots,
  previewQuincho,
  previewAccount,
  activeMemberReservations,
  agendaItems,
  dueState,
  lastSet,
  type MemberExperience,
} from './index';
const seed = () => createDemoExperience('2026-12-01');
function request(data: MemberExperience, id = 'quincho-new') {
  const slot = availableDemoQuinchoSlots(data, 'quincho-1').find((s) =>
    s.startsAt.startsWith('2026-12-02'),
  )!;
  return {
    slot,
    next: previewQuincho(data, {
      action: 'quincho-request',
      id,
      slotId: slot.id,
    })!,
  };
}
describe('solicitudes de quincho demostrativas', () => {
  it('solicita una franja publicada, la muestra pendiente y la proyecta sólo en Agenda del titular', () => {
    const data = seed(),
      { slot, next } = request(data);
    expect(next.reservations.find((r) => r.id === 'quincho-new')).toMatchObject(
      {
        status: 'pending',
        quinchoId: 'quincho-1',
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
      },
    );
    expect(
      activeMemberReservations(next).some((r) => r.id === 'quincho-new'),
    ).toBe(true);
    expect(
      agendaItems(next, 'member-demo', data.referenceInstant).find(
        (e) => e.target.id === 'quincho-new',
      )?.status,
    ).toBe('pending');
    expect(
      agendaItems(next, 'sofia-demo', data.referenceInstant).some(
        (e) => e.target.id === 'quincho-new',
      ),
    ).toBe(false);
    expect(next.family).toBe(data.family);
    expect(next.padel).toBe(data.padel);
    expect(data.reservations.some((r) => r.id === 'quincho-new')).toBe(false);
  });
  it('rechaza reintentos, identificadores repetidos, franjas desconocidas y superposición propia entre quinchos', () => {
    const data = seed(),
      { slot, next } = request(data);
    expect(
      previewQuincho(next, {
        action: 'quincho-request',
        id: 'quincho-new',
        slotId: slot.id,
      }),
    ).toBeUndefined();
    expect(
      previewQuincho(next, {
        action: 'quincho-request',
        id: 'duplicated',
        slotId: slot.id,
      }),
    ).toBeUndefined();
    const other = data.quinchos.slots.find(
      (s) => s.quinchoId === 'quincho-2' && s.startsAt === slot.startsAt,
    )!;
    expect(
      previewQuincho(next, {
        action: 'quincho-request',
        id: 'other',
        slotId: other.id,
      }),
    ).toBeUndefined();
    expect(
      previewQuincho(data, {
        action: 'quincho-request',
        id: 'bad',
        slotId: 'inventado',
      }),
    ).toBeUndefined();
    expect(
      previewQuincho(data, {
        action: 'quincho-request',
        id: '',
        slotId: slot.id,
      }),
    ).toBeUndefined();
  });
  it('cancelar cambia el estado, libera la franja y retira Agenda sin generar créditos', () => {
    const data = seed(),
      { slot, next } = request(data);
    const cancelled = previewQuincho(next, {
      action: 'quincho-cancel',
      id: 'quincho-new',
    })!;
    expect(
      cancelled.reservations.find((r) => r.id === 'quincho-new')?.status,
    ).toBe('cancelled');
    expect(availableDemoQuinchoSlots(cancelled, 'quincho-1')).toContainEqual(
      slot,
    );
    expect(
      agendaItems(cancelled, 'member-demo', data.referenceInstant).some(
        (e) => e.target.id === 'quincho-new',
      ),
    ).toBe(false);
    expect(cancelled.padel).toBe(data.padel);
    expect(
      previewQuincho(cancelled, {
        action: 'quincho-cancel',
        id: 'quincho-new',
      }),
    ).toBeUndefined();
  });
  it('conserva ejemplos aprobados y rechazados: sólo la aprobada ocupa y llega a Agenda', () => {
    const data = seed();
    const approved = data.reservations.find(
        (r) => r.id === 'quincho-aprobado',
      )!,
      rejected = data.reservations.find((r) => r.id === 'quincho-rechazado')!;
    expect(
      agendaItems(data, 'member-demo', data.referenceInstant).some(
        (e) => e.target.id === approved.id && e.status === 'confirmed',
      ),
    ).toBe(true);
    expect(
      agendaItems(data, 'all', data.referenceInstant).some(
        (e) => e.target.id === rejected.id,
      ),
    ).toBe(false);
    expect(
      availableDemoQuinchoSlots(data, approved.quinchoId!).some(
        (s) => s.startsAt === approved.startsAt,
      ),
    ).toBe(false);
    expect(
      availableDemoQuinchoSlots(data, rejected.quinchoId!).some(
        (s) => s.startsAt === rejected.startsAt,
      ),
    ).toBe(true);
    expect(
      activeMemberReservations(data).some((r) => r.id === rejected.id),
    ).toBe(false);
    expect(
      previewQuincho(data, { action: 'quincho-cancel', id: rejected.id }),
    ).toBeUndefined();
  });
  it('las franjas nocturnas terminan al día siguiente y los ejemplos no están duplicados', () => {
    const data = seed();
    expect(new Set(data.quinchos.slots.map((s) => s.id)).size).toBe(
      data.quinchos.slots.length,
    );
    for (const slot of data.quinchos.slots) {
      expect(Date.parse(slot.endsAt)).toBeGreaterThan(
        Date.parse(slot.startsAt),
      );
      expect(data.quinchos.venues.some((v) => v.id === slot.quinchoId)).toBe(
        true,
      );
    }
    expect(
      data.quinchos.slots.find((s) => s.label === 'Noche')!.endsAt,
    ).toContain('2026-12-02T01:00');
  });
});
describe('cuotas, movimientos y comprobantes ilustrativos', () => {
  it('distingue cuota pendiente, vencida y pagadas y concilia los movimientos con el saldo', () => {
    const data = seed(),
      a = data.account;
    expect(a.dues.map((d) => dueState(d, '2026-12-01'))).toEqual([
      'pending',
      'overdue',
      'paid',
      'paid',
    ]);
    expect(a.amountDueMinor).toBe(11600000);
    expect(
      a.movements.reduce(
        (sum, m) =>
          sum + (m.kind === 'charge' ? m.amountMinor : -m.amountMinor),
        0,
      ),
    ).toBe(a.amountDueMinor);
    for (const receipt of a.receipts) {
      const d = a.dues.find((d) => d.id === receipt.dueId)!;
      expect(d.payment?.receiptId).toBe(receipt.id);
      expect(receipt.amountMinor).toBe(d.amountMinor);
      expect(receipt.number).toMatch(/^DEMO-/);
    }
  });
  it('pagar es una simulación atómica: actualiza cuota, saldo, movimiento y comprobante una vez', () => {
    const data = seed(),
      intent = {
        action: 'fee-pay-demo',
        dueId: 'cuota-vencida',
        receiptId: 'new-receipt',
      } as const;
    const next = previewAccount(data, intent)!;
    expect(next.account.amountDueMinor).toBe(5800000);
    expect(next.account.status).toBe('Cuota pendiente');
    expect(
      next.account.dues.find((d) => d.id === intent.dueId)?.payment?.method,
    ).toBe('Pago simulado');
    expect(next.account.receipts).toHaveLength(
      data.account.receipts.length + 1,
    );
    expect(next.account.movements).toHaveLength(
      data.account.movements.length + 1,
    );
    expect(previewAccount(next, intent)).toBeUndefined();
    expect(
      previewAccount(next, { ...intent, dueId: 'cuota-proxima' }),
    ).toBeUndefined();
    const all = previewAccount(next, {
      ...intent,
      dueId: 'cuota-proxima',
      receiptId: 'other-receipt',
    })!;
    expect(all.account.amountDueMinor).toBe(0);
    expect(all.account.status).toBe('Al día');
    expect(
      all.account.movements.reduce(
        (sum, m) =>
          sum + (m.kind === 'charge' ? m.amountMinor : -m.amountMinor),
        0,
      ),
    ).toBe(0);
    expect(next.padel).toBe(data.padel);
    expect(next.family).toBe(data.family);
  });
  it('rechaza cuotas inexistentes, ya pagadas o comprobantes duplicados', () => {
    const data = seed();
    for (const dueId of ['missing', 'cuota-actual'])
      expect(
        previewAccount(data, {
          action: 'fee-pay-demo',
          dueId,
          receiptId: 'test',
        }),
      ).toBeUndefined();
    expect(
      previewAccount(data, {
        action: 'fee-pay-demo',
        dueId: 'cuota-vencida',
        receiptId: 'recibo-actual',
      }),
    ).toBeUndefined();
  });
});
describe('contenido comercial coherente y ficticio', () => {
  it('ofrece cinco publicaciones fechadas y completas y sus enlaces a eventos existen', () => {
    const data = seed();
    expect(data.notices).toHaveLength(5);
    for (const n of data.notices) {
      expect(n.title).toBeTruthy();
      expect(n.category).toBeTruthy();
      expect(n.summary).toBeTruthy();
      expect(n.body.length).toBeGreaterThan(150);
      expect(n.publishedAt <= '2026-12-01').toBe(true);
      expect(n.body).not.toContain('panel administrativo');
      if (n.eventId)
        expect(data.community.events.some((e) => e.id === n.eventId)).toBe(
          true,
        );
    }
  });
  it('incluye cinco comercios de fantasía con condiciones y vigencia', () => {
    const data = seed();
    expect(data.community.benefits).toHaveLength(5);
    for (const b of data.community.benefits) {
      expect(b.merchant).toContain('Demo');
      expect(b.conditions.length).toBeGreaterThan(30);
      expect(b.validThrough > b.validFrom).toBe(true);
    }
    expect(new Set(data.community.benefits.map((b) => b.id)).size).toBe(5);
  });
  it('ofrece eventos completos sin agregarlos a Agenda personal y buffet sin enlaces de contacto reales', () => {
    const data = seed();
    expect(data.community.events).toHaveLength(3);
    for (const e of data.community.events) {
      expect(Date.parse(e.endsAt)).toBeGreaterThan(Date.parse(e.startsAt));
      expect(e.description.length).toBeGreaterThan(100);
      expect(
        agendaItems(data, 'all', data.referenceInstant).some(
          (a) => a.target.id === e.id,
        ),
      ).toBe(false);
    }
    const buffet = data.community.buffet;
    expect(buffet.hours.length).toBeGreaterThan(0);
    expect(buffet.menu).toHaveLength(4);
    expect(buffet.services.length).toBeGreaterThan(0);
    expect(buffet.contact).not.toMatch(/https?:|tel:|mailto:/);
  });
  it('el historial inicial corresponde a la rutina y al titular, sin mezclar familiares', () => {
    const data = seed(),
      routine = data.sports.routines[0]!;
    expect(routine.frequency).toBe('2 días por semana');
    expect(routine.days).toHaveLength(2);
    expect(data.sports.workouts).toHaveLength(2);
    for (const w of data.sports.workouts) {
      expect(w.personId).toBe(data.member.id);
      expect(w.routineId).toBe(routine.id);
      expect(Date.parse(w.finishedAt!)).toBeLessThan(
        Date.parse(data.referenceInstant),
      );
      const day = routine.days.find((d) => d.id === w.dayId)!;
      expect(w.exercises.map((e) => e.id)).toEqual(
        day.exercises.map((e) => e.id),
      );
      for (const exercise of day.exercises)
        expect(lastSet(data, w.personId, exercise).kg).toBe(
          String(exercise.previousKg),
        );
    }
  });
});
