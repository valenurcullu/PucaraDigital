import type { ClubNotice } from './member-experience';
import { offsetClubDay } from './padel-availability';
export type CommunityArt =
  | 'sports'
  | 'summer'
  | 'office'
  | 'social'
  | 'facilities'
  | 'benefit'
  | 'buffet';
export interface DemoBenefit {
  readonly id: string;
  readonly merchant: string;
  readonly offer: string;
  readonly summary: string;
  readonly conditions: string;
  readonly validFrom: string;
  readonly validThrough: string;
}
export interface PublicClubEvent {
  readonly id: string;
  readonly title: string;
  readonly startsAt: string;
  readonly endsAt: string;
  readonly location: string;
  readonly summary: string;
  readonly description: string;
}
export interface DemoCommunity {
  readonly benefits: readonly DemoBenefit[];
  readonly events: readonly PublicClubEvent[];
  readonly buffet: {
    title: string;
    description: string;
    hours: readonly string[];
    menu: readonly { name: string; detail: string; priceMinor: number }[];
    services: readonly string[];
    contact: string;
  };
}
export function createDemoCommunity(day: string): {
  notices: readonly ClubNotice[];
  community: DemoCommunity;
} {
  const date = (n: number) => offsetClubDay(day, n);
  const events: PublicClubEvent[] = [
    {
      id: 'tarde-club',
      title: 'Tarde de encuentro en el club',
      startsAt: date(6) + 'T17:00:00-03:00',
      endsAt: date(6) + 'T20:00:00-03:00',
      location: 'Espacio social · ejemplo',
      summary: 'Una tarde para compartir entre familias.',
      description:
        'Un encuentro abierto con juegos de mesa, música y una merienda en el espacio social. La propuesta permite recorrer el club y encontrarse con otras familias.\n\nEste evento es ficticio: fecha, lugar y programación sirven únicamente para mostrar la experiencia. No hay inscripción ni convocatoria oficial.',
    },
    {
      id: 'deporte-verano',
      title: 'Encuentro deportivo de verano',
      startsAt: date(10) + 'T09:30:00-03:00',
      endsAt: date(10) + 'T12:00:00-03:00',
      location: 'Sector deportivo · ejemplo',
      summary: 'Juegos, movimiento y una mañana al aire libre.',
      description:
        'Una mañana recreativa con estaciones de coordinación, juegos con pelota y pausas para hidratarse. Una propuesta para descubrir actividades en familia.\n\nContenido demostrativo. No es un entrenamiento asignado ni se suma automáticamente a tu Agenda.',
    },
    {
      id: 'charla-club',
      title: 'Charla: cuidar los espacios compartidos',
      startsAt: date(12) + 'T18:00:00-03:00',
      endsAt: date(12) + 'T19:00:00-03:00',
      location: 'Salón social · ejemplo',
      summary: 'Ideas sencillas para disfrutar las instalaciones.',
      description:
        'Un encuentro para conversar sobre el cuidado de canchas, vestuarios y espacios sociales. Incluye una recorrida breve por los sectores comunes y un espacio de preguntas.\n\nEvento ficticio, sin carácter de comunicado oficial.',
    },
  ];
  const notices: ClubNotice[] = [
    {
      id: 'jornada-familia',
      category: 'Deportes',
      publishedAt: date(-1),
      art: 'sports',
      title: 'Una jornada de rugby y hockey',
      summary: 'Rugby y hockey, con todas las categorías a mano.',
      body: 'Los próximos encuentros son una buena oportunidad para alentar y compartir el club. Antes de salir, revisá el horario y la sede de cada equipo: una misma jornada puede tener partidos en lugares diferentes.\n\nEn Fixture y Resultados podés consultar Plantel Superior, Juveniles e Infantiles de rugby y las líneas de hockey. Los datos de esta publicación y del calendario son ficticios; no anuncian fechas oficiales.',
    },
    {
      id: 'verano-club',
      category: 'Actividades',
      publishedAt: date(-2),
      art: 'summer',
      title: 'Verano en movimiento',
      summary: 'Yoga, funcional y momentos para bajar el ritmo.',
      body: 'La vida del club sigue más allá de los partidos. Las actividades de movimiento y las propuestas al aire libre invitan a mantener una rutina y encontrarse con otros socios.\n\nConsultá los días, el lugar y los cupos en cada actividad. En esta demo podés probar una inscripción y ver sus clases en Agenda. Esta publicación es ficticia y no confirma una programación de verano del club.',
    },
    {
      id: 'comunicado-club',
      category: 'Secretaría',
      publishedAt: date(-3),
      art: 'office',
      title: 'Tu información, siempre a mano',
      summary: 'Cuotas, carnet y grupo familiar desde Cuenta.',
      body: 'Antes de acercarte a secretaría, podés revisar el estado de las cuotas y los datos de tu grupo familiar. El detalle de cada cuota reúne su vencimiento y, cuando corresponde, un comprobante ilustrativo.\n\nEsta comunicación es ficticia. Los importes y comprobantes son ejemplos; no acreditan deudas ni pagos reales. No ingreses datos personales reales en la demostración.',
    },
    {
      id: 'encuentro-social',
      category: 'Vida en el club',
      publishedAt: date(-1),
      art: 'social',
      eventId: 'tarde-club',
      title: 'Una tarde para encontrarnos',
      summary: 'Juegos y merienda en una propuesta para las familias.',
      body: 'El espacio social también es parte de la vida del club. La propuesta de ejemplo reúne una merienda, juegos de mesa y un rato para conversar entre familias.\n\nAbrí el detalle del evento para consultar día, horario y lugar. Es una invitación ficticia para mostrar la app, sin inscripción ni convocatoria oficial.',
    },
    {
      id: 'cuidamos-club',
      category: 'Instalaciones',
      publishedAt: date(-4),
      art: 'facilities',
      title: 'Disfrutemos los espacios compartidos',
      summary: 'Quinchos, buffet e instalaciones para estar juntos.',
      body: 'Planificar una reunión es más sencillo cuando podés consultar fechas y franjas horarias. En Quinchos podés ensayar una solicitud, revisar su estado y cancelarla desde Mis reservas.\n\nLas condiciones comerciales y de aprobación serán definidas por el club. Las capacidades, horarios y solicitudes de esta demo son ficticios y no habilitan el uso de las instalaciones.',
    },
  ];
  const benefits: DemoBenefit[] = [
    [
      'horizonte',
      'Tienda Horizonte Demo',
      '15 % de descuento',
      'Indumentaria y accesorios para todos los días.',
      'Sobre artículos seleccionados. No acumulable con otras promociones. Presentar carnet de ejemplo.',
    ],
    [
      'tercer-tiempo',
      'Café Tercer Tiempo Demo',
      'Merienda para dos',
      'Una propuesta para compartir después del club.',
      'Incluye dos infusiones y dos tostadas de ejemplo. Válido de lunes a viernes, sujeto a disponibilidad ficticia.',
    ],
    [
      'paginas',
      'Librería Páginas del Sur Demo',
      '10 % de descuento',
      'Libros y materiales para acompañar el estudio.',
      'Sobre libros y cuadernos seleccionados. No aplica a servicios. Beneficio personal de ejemplo.',
    ],
    [
      'sendero',
      'Casa Sendero Demo',
      '20 % en accesorios',
      'Una promoción ilustrativa para socios.',
      'Sobre accesorios de paseo seleccionados. No acumulable con otras promociones de ejemplo.',
    ],
    [
      'rueda',
      'Taller Rueda Clara Demo',
      'Revisión de bicicleta',
      'Un servicio de ejemplo para moverte más.',
      'Una revisión visual por socio durante la vigencia. Repuestos y reparaciones no incluidos. Sin turnos reales.',
    ],
  ].map(([id, merchant, offer, summary, conditions]) => ({
    id: id!,
    merchant: merchant!,
    offer: offer!,
    summary: summary!,
    conditions: conditions!,
    validFrom: date(-7),
    validThrough: date(60),
  }));
  return {
    notices,
    community: {
      events,
      benefits,
      buffet: {
        title: 'Buffet del club · demo',
        description:
          'Un lugar para encontrarse después de entrenar o compartir un almuerzo.',
        hours: [
          'Lunes a viernes · 11:00 a 21:00',
          'Sábados y domingos · 09:00 a 22:00',
        ],
        menu: [
          {
            name: 'Sándwich del día',
            detail: 'Opción clásica o vegetariana.',
            priceMinor: 650000,
          },
          {
            name: 'Ensalada de estación',
            detail: 'Vegetales y acompañamiento de ejemplo.',
            priceMinor: 720000,
          },
          {
            name: 'Merienda',
            detail: 'Infusión y tostadas.',
            priceMinor: 480000,
          },
          { name: 'Limonada', detail: 'Vaso de limonada.', priceMinor: 250000 },
        ],
        services: [
          'Mesas para compartir',
          'Opciones vegetarianas de ejemplo',
          'Agua y bebidas sin alcohol',
        ],
        contact:
          'Consultas en el mostrador · contacto ficticio, no accionable.',
      },
    },
  };
}
