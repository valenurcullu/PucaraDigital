import { createDemoQuinchos } from './demo-quinchos';
import { createDemoAccount } from './demo-account';
import { createDemoCommunity } from './demo-community';
import { createDemoFixture } from './demo-fixture';
import { createDemoSports } from './demo-sports';
import { requireDemoMode } from './services';
import {
  clubDay,
  type MemberExperience,
  type MemberExperienceReader,
} from './member-experience';

export function createDemoExperienceReader(
  mode?: string,
): MemberExperienceReader {
  requireDemoMode(mode);
  return {
    async read(signal) {
      if (signal.aborted) {
        const error = new Error('Lectura cancelada');
        error.name = 'AbortError';
        throw error;
      }
      return createDemoExperience();
    },
  };
}
export function createDemoExperience(
  day = clubDay(new Date()),
): MemberExperience {
  const base = Date.parse(day + 'T00:00:00Z');
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    !Number.isFinite(base) ||
    new Date(base).toISOString().slice(0, 10) !== day
  )
    throw new Error('Fecha demo inválida');
  const when = (offset: number, time: string) =>
    new Date(base + offset * 86400000).toISOString().slice(0, 10) +
    'T' +
    time +
    ':00-03:00';
  const validThrough = day.slice(0, 4) + '-12-31';
  return {
    mode: 'demo',
    sports: createDemoSports(day),
    quinchos: createDemoQuinchos(day),
    referenceInstant: when(0, '00:00'),
    member: {
      id: 'member-demo',
      name: 'Martín Ferreyra',
      firstName: 'Martín',
      number: '4821',
      administrativeStatus: 'Activo',
      category: 'Plantel Superior Rugby',
      card: { enabled: true, validThrough, sample: 'A' },
    },
    modules: [
      {
        id: 'reservas',
        title: 'Reservas',
        summary: 'Pádel, quinchos y tus próximos turnos.',
      },
      {
        id: 'padel',
        title: 'Pádel',
        summary:
          'Horarios de ejemplo. La disponibilidad real todavía no está conectada.',
      },
      {
        id: 'quinchos',
        title: 'Quinchos',
        summary: 'Un lugar para compartir en el club.',
      },
      {
        id: 'rugby',
        title: 'Rugby',
        summary: 'Fixture y resultados por jornada.',
      },
      {
        id: 'hockey',
        title: 'Hockey',
        summary: 'Fixture, resultados y videos.',
      },
      {
        id: 'gimnasio',
        title: 'Gimnasio',
        summary: 'Rutinas y registro de entrenamientos.',
      },
      {
        id: 'yoga',
        title: 'Yoga',
        summary: 'Movimiento, respiración y bienestar.',
      },
      {
        id: 'funcional',
        title: 'Funcional',
        summary: 'Entrená en grupo, a tu ritmo.',
      },
      { id: 'buffet', title: 'Buffet', summary: 'Tu punto de encuentro.' },
      {
        id: 'beneficios',
        title: 'Beneficios',
        summary: 'Más oportunidades para socios.',
      },
      {
        id: 'novedades',
        title: 'Novedades y comunicaciones',
        summary: 'Todo lo que pasa en Pucará.',
      },
      {
        id: 'eventos',
        title: 'Eventos',
        summary: 'Encuentros para toda la familia.',
      },
      {
        id: 'cuenta-corriente',
        title: 'Cuenta corriente',
        summary: 'Situación económica y becas.',
      },
      {
        id: 'familia',
        title: 'Grupo familiar',
        summary: 'Tus vínculos y responsables.',
      },
      { id: 'perfil', title: 'Perfil', summary: 'Tus datos de socio.' },
      {
        id: 'preferencias',
        title: 'Preferencias',
        summary: 'Tu experiencia en el club.',
      },
      { id: 'soporte', title: 'Soporte', summary: 'Estamos para ayudarte.' },
    ],
    groups: [
      { title: 'Reservas', modules: ['padel', 'quinchos'] },
      { title: 'Deportes', modules: ['rugby', 'hockey', 'gimnasio'] },
      { title: 'Actividades', modules: ['yoga', 'funcional'] },
      {
        title: 'Vida en el club',
        modules: ['buffet', 'beneficios', 'novedades', 'eventos'],
      },
    ],
    ...createDemoFixture(day),
    ...createDemoCommunity(day),
    reservations: [
      {
        id: 'padel-demo',
        resource: 'padel',
        title: 'Pádel',
        startsAt: when(1, '18:30'),
        endsAt: when(1, '20:00'),
        location: 'Cancha de pádel',
        demoPayment: 'pay',
        status: 'confirmed',
      },
      {
        id: 'quincho-demo',
        resource: 'quincho',
        title: 'Quincho 1',
        quinchoId: 'quincho-1',
        startsAt: when(3, '12:00'),
        endsAt: when(3, '17:00'),
        location: 'Quincho 1 · sede de ejemplo',
        status: 'pending',
      },
      {
        id: 'quincho-aprobado',
        resource: 'quincho',
        quinchoId: 'quincho-2',
        title: 'Quincho 2',
        startsAt: when(9, '20:00'),
        endsAt: when(10, '01:00'),
        location: 'Quincho 2 · sede de ejemplo',
        status: 'confirmed',
      },
      {
        id: 'quincho-rechazado',
        resource: 'quincho',
        quinchoId: 'quincho-1',
        title: 'Quincho 1',
        startsAt: when(5, '12:00'),
        endsAt: when(5, '17:00'),
        location: 'Quincho 1 · sede de ejemplo',
        status: 'rejected',
      },
    ],
    activities: [
      {
        id: 'yoga',
        title: 'Yoga',
        description: 'Un espacio para conectar movimiento y respiración.',
        schedule: 'Dos clases de ejemplo · 18:00 a 19:00',
        location: 'Salón · ejemplo',
        availablePlaces: 4,
        enrollment: 'none',
        participantId: 'member-demo',
        sessions: Array.from({ length: 8 }, (_, i) => ({
          id: String(i + 1),
          startsAt: when((i % 2 ? 4 : 1) + Math.floor(i / 2) * 7, '18:00'),
          endsAt: when((i % 2 ? 4 : 1) + Math.floor(i / 2) * 7, '19:00'),
        })),
      },
      {
        id: 'funcional',
        title: 'Funcional',
        description: 'Fuerza y movimiento en una clase compartida.',
        schedule: 'Dos clases de ejemplo · 19:00 a 20:00',
        location: 'Sector entrenamiento · ejemplo',
        availablePlaces: 3,
        enrollment: 'active',
        participantId: 'member-demo',
        sessions: Array.from({ length: 8 }, (_, i) => ({
          id: String(i + 1),
          startsAt: when((i % 2 ? 5 : 2) + Math.floor(i / 2) * 7, '19:00'),
          endsAt: when((i % 2 ? 5 : 2) + Math.floor(i / 2) * 7, '20:00'),
        })),
      },
    ],
    scheduledEvents: [
      {
        id: 'plantel-practica',
        kind: 'training',
        status: 'training',
        title: 'Entrenamiento Plantel Superior',
        location: 'Cancha 1',
        startsAt: when(0, '20:00'),
        endsAt: when(0, '21:30'),
        target: { kind: 'module', id: 'rugby' },
      },
      {
        id: 'plantel-convocatoria',
        kind: 'callup',
        status: 'called',
        title: 'Convocatoria · Plantel Superior',
        location: 'Cancha principal',
        startsAt: when(4, '14:30'),
        endsAt: when(4, '16:00'),
        target: { kind: 'module', id: 'rugby' },
      },
    ],
    padel: {
      durationMinutes: 90,
      priceMinor: 4000000,
      currency: 'ARS',
      availableCredits: 1,
    },
    account: createDemoAccount(day),
    family: [
      {
        id: 'sofia-demo',
        name: 'Sofía Ferreyra',
        firstName: 'Sofía',
        number: '7316',
        relationship: 'Hija',
        age: 12,
        category: 'Hockey Sub-12',
        administrativeStatus: 'Activa',
        card: { enabled: true, validThrough, sample: 'B' },
        scopes: ['profile', 'card', 'agenda', 'fees', 'activities'],
        otherGuardians: ['Laura Gómez'],
        events: [
          {
            id: 'hockey-menores',
            kind: 'training',
            status: 'training',
            title: 'Hockey Sub-12',
            location: 'Cancha sintética',
            startsAt: when(1, '17:30'),
            endsAt: when(1, '19:00'),
            target: { kind: 'module', id: 'hockey' },
          },
          {
            id: 'hockey-suspendido',
            kind: 'training',
            status: 'cancelled',
            title: 'Práctica de hockey',
            location: 'Cancha sintética',
            startsAt: when(-1, '17:30'),
            endsAt: when(-1, '19:00'),
            target: { kind: 'module', id: 'hockey' },
          },
        ],
      },
      {
        id: 'tomas-demo',
        name: 'Tomás Ferreyra',
        firstName: 'Tomás',
        number: '8042',
        relationship: 'Hijo',
        age: 9,
        category: 'Rugby M9',
        administrativeStatus: 'Activo',
        card: { enabled: true, validThrough, sample: 'C' },
        scopes: ['profile', 'card', 'agenda', 'fees', 'activities'],
        otherGuardians: ['Laura Gómez'],
        events: [
          {
            id: 'rugby-infantil',
            kind: 'callup',
            status: 'called',
            title: 'Rugby M9 · Encuentro',
            location: 'Cancha 3',
            startsAt: when(2, '10:00'),
            endsAt: when(2, '11:30'),
            target: { kind: 'module', id: 'rugby' },
          },
        ],
      },
    ],
  };
}
