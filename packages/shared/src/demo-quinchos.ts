import type { MemberExperience, MemberReservation } from './member-experience';
import { offsetClubDay } from './padel-availability';
export interface DemoQuinchos {
  readonly venues: readonly {
    id: string;
    title: string;
    capacity: number;
    description: string;
  }[];
  readonly slots: readonly {
    id: string;
    quinchoId: string;
    label: string;
    startsAt: string;
    endsAt: string;
  }[];
}
export type QuinchoIntent =
  | { action: 'quincho-request'; id: string; slotId: string }
  | { action: 'quincho-cancel'; id: string };
export function createDemoQuinchos(day: string): DemoQuinchos {
  const venues = [
    {
      id: 'quincho-1',
      title: 'Quincho 1',
      capacity: 40,
      description: 'Parrilla y mesas para compartir.',
    },
    {
      id: 'quincho-2',
      title: 'Quincho 2',
      capacity: 20,
      description: 'Un espacio para reuniones pequeñas.',
    },
  ];
  return {
    venues,
    slots: venues.flatMap((q) =>
      Array.from({ length: 14 }, (_, offset) => [
        {
          id: q.id + '-' + offset + '-midday',
          quinchoId: q.id,
          label: 'Mediodía',
          startsAt: offsetClubDay(day, offset) + 'T12:00:00-03:00',
          endsAt: offsetClubDay(day, offset) + 'T17:00:00-03:00',
        },
        {
          id: q.id + '-' + offset + '-night',
          quinchoId: q.id,
          label: 'Noche',
          startsAt: offsetClubDay(day, offset) + 'T20:00:00-03:00',
          endsAt: offsetClubDay(day, offset + 1) + 'T01:00:00-03:00',
        },
      ]).flat(),
    ),
  };
}
export function activeMemberReservations(data: MemberExperience) {
  return data.reservations
    .filter(
      (r) =>
        (r.status === 'pending' || r.status === 'confirmed') &&
        Date.parse(r.endsAt) > Date.parse(data.referenceInstant),
    )
    .slice()
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}
function overlaps(
  a: { startsAt: string; endsAt: string },
  b: { startsAt: string; endsAt: string },
) {
  return (
    Date.parse(a.startsAt) < Date.parse(b.endsAt) &&
    Date.parse(b.startsAt) < Date.parse(a.endsAt)
  );
}
/** Presentation-only slots and conflicts for one fictitious member, never a production scheduler. */
export function availableDemoQuinchoSlots(
  data: MemberExperience,
  quinchoId: string,
) {
  return data.quinchos.slots.filter(
    (s) =>
      s.quinchoId === quinchoId &&
      Date.parse(s.startsAt) >= Date.parse(data.referenceInstant) &&
      !data.reservations.some(
        (r) =>
          r.resource === 'quincho' &&
          (r.status === 'pending' || r.status === 'confirmed') &&
          overlaps(r, s),
      ),
  );
}
export function reservationStatusLabel(r: MemberReservation) {
  if (r.status === 'cancelled') return 'Cancelada';
  if (r.status === 'rejected') return 'Rechazada';
  return r.status === 'pending'
    ? 'Pendiente de aprobación'
    : r.resource === 'quincho'
      ? 'Aprobada'
      : 'Confirmada';
}
export function previewQuincho(
  data: MemberExperience,
  intent: QuinchoIntent,
): MemberExperience | undefined {
  if (data.mode !== 'demo') return;
  if (intent.action === 'quincho-cancel') {
    const old = data.reservations.find(
      (r) =>
        r.id === intent.id &&
        r.resource === 'quincho' &&
        (r.status === 'pending' || r.status === 'confirmed') &&
        Date.parse(r.startsAt) >= Date.parse(data.referenceInstant),
    );
    if (!old) return;
    return {
      ...data,
      reservations: data.reservations.map((r) =>
        r === old ? { ...r, status: 'cancelled' } : r,
      ),
    };
  }
  if (!intent.id.trim() || data.reservations.some((r) => r.id === intent.id))
    return;
  const slot = data.quinchos.slots.find((s) => s.id === intent.slotId);
  const venue = data.quinchos.venues.find((q) => q.id === slot?.quinchoId);
  if (
    !slot ||
    !venue ||
    !availableDemoQuinchoSlots(data, venue.id).some((s) => s.id === slot.id)
  )
    return;
  return {
    ...data,
    reservations: [
      ...data.reservations,
      {
        id: intent.id,
        resource: 'quincho',
        quinchoId: venue.id,
        title: venue.title,
        location: venue.title + ' · sede de ejemplo',
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
        status: 'pending',
      },
    ],
  };
}
