import {
  QuinchoContent,
  QuinchoReservationDetail,
} from '../quinchos/quinchos-screen';
import {
  Benefits,
  BenefitDetail,
  Events,
  EventDetail,
  Buffet,
  CommunityNoticeList,
  NoticeDetail,
} from '../community/community-ui';
import { FeeDetail, ReceiptDetail } from '../account/fee-detail';
import { FixtureContent } from '../fixture/fixture-screen';
import { GymContent, HistoryContent } from '../sports/gym-screen';
import { ActivityContent } from '../sports/activity-screen';
import { SlotPicker, type SlotCalendar } from '../padel/slot-picker';
import { CardView } from '../../app/(tabs)/carnet';
import Cuenta from '../../app/(tabs)/cuenta';
import { AccountDetail } from '../account/screens';
import MemberTabs from '../../app/(tabs)/_layout';
import { PadelPage } from '../padel/availability-screen';
import { WeekCalendar } from './week-calendar';
import React, { type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Slot } from '@radix-ui/react-slot';
import { beforeEach, describe, it, expect, vi } from 'vitest';
import { createDemoExperience, previewAccount } from '@pucara/shared';
import Fixture from '../../app/fixture';
import Home from '../../app/(tabs)/(inicio)/index';
import Club from '../../app/(tabs)/club';
import Agenda from '../../app/(tabs)/agenda';
import ModuleScreen from '../../app/modulos/[id]';
import Match from '../../app/partidos/[id]';
import Notice from '../../app/novedades/[id]';
import { ReservationsPage } from '../padel/reservations-page';
import { Action } from '../../components/member-ui';
import { DateStrip } from '../../components/date-strip';
import { weekOf } from './calendar';
import { useExperience } from './provider';

const harness = vi.hoisted(() => ({
  id: '',
  navigate: vi.fn(),
  controls: new Map<
    string,
    {
      press?: () => void;
      disabled?: boolean;
      busy?: boolean;
      checked?: boolean;
      background: string | undefined;
      pressed?: string;
    }
  >(),
}));
vi.mock('./provider', () => ({ useExperience: vi.fn() }));
vi.mock('expo-router', () => ({
  Link: ({
    href,
    children,
  }: {
    href: unknown;
    children: React.ReactElement;
  }) => (
    <Slot style={undefined} onClick={() => harness.navigate(href)}>
      {children}
    </Slot>
  ),
  useLocalSearchParams: () => ({ id: harness.id }),
  useRouter: () => ({
    navigate: harness.navigate,
    push: harness.navigate,
    replace: harness.navigate,
  }),
  Redirect: () => null,
  Stack: { Screen: () => null },
}));
vi.mock('../../components/app-icon', () => ({ AppIcon: () => null }));
vi.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
}));
vi.mock('react-native-screens/experimental', () => ({
  SafeAreaView: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
}));
vi.mock('react-native', () => {
  const Box = ({ children }: { children: ReactNode }) => <div>{children}</div>;
  type Style = { backgroundColor?: string; opacity?: number };
  type Props = {
    children: ReactNode;
    accessibilityLabel?: string;
    disabled?: boolean;
    accessibilityState?: { busy?: boolean; checked?: boolean };
    onPress?: () => void;
    onClick?: () => void;
    style?:
      | Style
      | ((state: {
          pressed: boolean;
        }) => readonly (Style | false | undefined)[]);
  };
  return {
    View: Box,
    Image: ({ accessibilityLabel }: { accessibilityLabel: string }) => (
      <span>{accessibilityLabel}</span>
    ),
    Text: Box,
    Modal: Box,
    ScrollView: Box,
    ActivityIndicator: () => null,
    Platform: { OS: 'ios' },
    StyleSheet: { create: <T,>(x: T) => x },
    useWindowDimensions: () => ({ width: 390, fontScale: 1 }),
    Pressable: (p: Props) => {
      const computed = (pressed: boolean): Style =>
        typeof p.style === 'function'
          ? Object.assign({}, ...p.style({ pressed }).flat(Infinity))
          : (p.style ?? {});
      if (p.accessibilityLabel)
        harness.controls.set(p.accessibilityLabel, {
          ...p.accessibilityState,
          ...(p.disabled !== undefined ? { disabled: p.disabled } : {}),
          ...(p.onPress || p.onClick
            ? { press: (p.onPress ?? p.onClick)! }
            : {}),
          background: computed(false).backgroundColor,
          pressed: String(computed(true).opacity ?? 1),
        });
      return <div>{p.children}</div>;
    },
  };
});
const demo = createDemoExperience('2026-12-31');
function render(Screen: React.ComponentType) {
  harness.controls.clear();
  return renderToStaticMarkup(<Screen />);
}
function follow(label: string, route: string, id: string) {
  const control = harness.controls.get(label);
  expect(control?.press, label).toBeTypeOf('function');
  control!.press!();
  expect(harness.navigate).toHaveBeenLastCalledWith({
    pathname: route,
    params: { id },
  });
  harness.id = id;
}
beforeEach(() => {
  vi.stubGlobal('React', React);
  harness.id = '';
  harness.navigate.mockClear();
  harness.controls.clear();
  vi.mocked(useExperience).mockReturnValue({
    resetDemo: vi.fn(),
    persistence: 'session',
    recovered: false,
    resetCount: 0,
    state: { status: 'ready', data: demo },
    preview: vi.fn(),
    reload: vi.fn(),
  });
});
describe('recorridos renderizados con las pantallas y el Slot de enlaces', () => {
  it.each([
    ['Inicio', Home],
    ['Club', Club],
  ] as const)('%s abre la pantalla de disponibilidad', (_, Screen) => {
    render(Screen);
    const booking = harness.controls.get('Reservar pádel');
    expect(booking?.background).toBe('#BC2438');
    expect(Number(booking?.pressed)).toBeLessThan(1);
    booking?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith(
      Screen === Home ? '/turnos' : '/club/padel',
    );
    expect(render(PadelPage)).toContain('Elegí el día');
  });
  it('Club abre Mis reservas con acceso a la cancha', () => {
    render(Club);
    harness.controls.get('Mis reservas')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith('/club/reservas');
    expect(render(ReservationsPage)).toContain('Mis reservas');
    harness.controls.get('Reservar pádel')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith('/club/padel');
  });
  it('conserva los destinos de partido, fixture, novedad y reserva', () => {
    render(Home);
    harness.controls.get('Ver fixture')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith('/fixture');
    expect(render(Fixture)).toContain('Hockey');
    render(Home);
    follow('Ver partido de hockey', '/partidos/[id]', 'hockey-primera');
    expect(render(Match)).toContain('Club del Parque');
    harness.controls.get('Ver fixture del deporte')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith({
      pathname: '/fixture',
      params: { sport: 'hockey' },
    });
    render(Home);
    const news = [...harness.controls.keys()].find((k) =>
      k.includes('Una jornada de rugby y hockey'),
    )!;
    follow(news, '/novedades/[id]', 'jornada-familia');
    expect(render(Notice)).toContain('Una jornada de rugby y hockey');
    render(ReservationsPage);
    harness.controls.get('Gestionar Pádel 18:30')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith({
      pathname: '/club/padel',
      params: { manage: 'padel-demo' },
    });
    harness.id = 'no-existe';
    expect(render(ModuleScreen)).toContain('Módulo no encontrado');
  });
  it('Agenda expone los controles semanales y conserva error, reintento y carga', () => {
    expect(render(Agenda)).toContain('Agenda');
    for (const name of ['Hoy', 'Semana siguiente', 'Semana anterior'])
      expect(harness.controls.get(name)?.press).toBeTypeOf('function');
    const retry = vi.fn();
    vi.mocked(useExperience).mockReturnValue({
      resetDemo: vi.fn(),
      persistence: 'session',
      recovered: false,
      resetCount: 0,
      state: { status: 'error', message: 'Error de prueba' },
      preview: vi.fn(),
      reload: retry,
    });
    expect(render(Agenda)).toContain('Error de prueba');
    harness.controls.get('Volver a intentar')?.press?.();
    expect(retry).toHaveBeenCalledOnce();
    vi.mocked(useExperience).mockReturnValue({
      resetDemo: vi.fn(),
      persistence: 'session',
      recovered: false,
      resetCount: 0,
      state: { status: 'loading' },
      preview: vi.fn(),
      reload: retry,
    });
    expect(render(Agenda)).toContain('Preparando tu club');
  });
  it('cambia día y semana con los botones reales y vuelve a Hoy', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-31T15:00:00Z'));
      let day = '2026-12-31';
      const show = () => {
        harness.controls.clear();
        return renderToStaticMarkup(
          <WeekCalendar
            data={demo}
            day={day}
            select={(value) => {
              day = value;
            }}
          />,
        );
      };
      expect(show()).toContain('Entrenamiento Plantel Superior');
      [...harness.controls.entries()]
        .find(([label]) => label.startsWith('viernes'))?.[1]
        .press?.();
      expect(day).toBe('2027-01-01');
      expect(show()).toContain('Pádel');
      harness.controls.get('Semana siguiente')?.press?.();
      expect(day).toBe('2027-01-08');
      expect(show()).toContain('Día libre');
      harness.controls.get('Semana anterior')?.press?.();
      expect(day).toBe('2027-01-01');
      show();
      harness.controls.get('Hoy')?.press?.();
      expect(day).toBe('2026-12-31');
    } finally {
      vi.useRealTimers();
    }
  });
  it('permite seleccionar cada día y distingue los que tienen compromisos', () => {
    const select = vi.fn();
    const days = weekOf('2027-01-01');
    renderToStaticMarkup(
      <DateStrip
        days={days}
        selected="2027-01-01"
        onSelect={select}
        marked={new Set(['2027-01-01'])}
      />,
    );
    expect(harness.controls.size).toBe(7);
    const friday = [...harness.controls.entries()].find(([label]) =>
      label.includes('viernes'),
    );
    expect(friday?.[0]).toContain('con compromisos');
    expect(friday?.[1].checked).toBe(true);
    [...harness.controls.values()][0]?.press?.();
    expect(select).toHaveBeenCalledWith(days[0]);
  });
  it('deshabilita la acción durante una carga y expone el estado ocupado', () => {
    renderToStaticMarkup(
      <Action title="Consultar" loading onPress={vi.fn()} />,
    );
    expect(harness.controls.get('Consultar')).toMatchObject({
      disabled: true,
      busy: true,
    });
    renderToStaticMarkup(
      <Action title="Cancelar" disabled variant="destructive" />,
    );
    expect(harness.controls.get('Cancelar')).toMatchObject({
      disabled: true,
      busy: false,
    });
  });
});
describe('selector reutilizado dentro de Modificar reserva', () => {
  const day = '2027-01-01';
  const row = {
    court_id: 'unica',
    starts_at: day + 'T11:00:00-03:00',
    ends_at: day + 'T12:30:00-03:00',
    price_minor: 4000000,
  };
  const renderEditor = (
    status: SlotCalendar['status'],
    selectedStart?: string,
  ) => {
    const changeDay = vi.fn(),
      pick = vi.fn(),
      onRetry = vi.fn();
    const markup = renderToStaticMarkup(
      <SlotPicker
        calendar={{
          first: day,
          status,
          byDay: new Map([[day, [row]]]),
          onRetry,
        }}
        day={day}
        selectedStart={selectedStart}
        editing
        changeDay={changeDay}
        pick={pick}
      />,
    );
    return { markup, changeDay, pick, onRetry };
  };
  it('ofrece solo los horarios recibidos y comunica el día elegido', () => {
    const { markup, pick, changeDay } = renderEditor('ready');
    expect(markup).toContain('Elegí el nuevo día');
    expect(markup).toContain('Elegí el nuevo horario');
    expect(
      [...harness.controls.keys()].filter((key) => key.startsWith('Elegir ')),
    ).toEqual(['Elegir 11:00']);
    harness.controls.get('Elegir 11:00')?.press?.();
    expect(pick).toHaveBeenCalledWith(row);
    const saturday = [...harness.controls.keys()].find((key) =>
      key.startsWith('sábado'),
    )!;
    harness.controls.get(saturday)?.press?.();
    expect(changeDay).toHaveBeenCalledWith('2027-01-02');
    const selected = renderEditor('ready', row.starts_at);
    harness.controls.get('Elegir 11:00')?.press?.();
    expect(selected.pick).toHaveBeenCalledWith(undefined);
  });
  it('permite reintentar una lectura fallida sin ofrecer horarios', () => {
    const { onRetry, markup } = renderEditor('error');
    expect(markup).toContain('No pudimos cargar los horarios');
    expect(harness.controls.has('Elegir 11:00')).toBe(false);
    harness.controls.get('Reintentar')?.press?.();
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
describe('Carnet y Cuenta familiares', () => {
  it.each([
    ['member-demo', 'Martín', '4821'],
    ['sofia-demo', 'Sofía', '7316'],
    ['tomas-demo', 'Tomás', '8042'],
  ])('muestra el carnet del socio seleccionado %s', (id, name, number) => {
    const html = renderToStaticMarkup(<CardView data={demo} initial={id} />);
    expect(html).toContain(name + ' Ferreyra');
    expect(html).toContain(number);
    expect(html).toContain('QR demostrativo de ' + name);
    expect(html).toContain('todavía no habilita el ingreso');
    if (id !== demo.member.id) expect(html).toContain('sos responsable de');
  });
  it('descarta un acceso directo a un carnet fuera de los vínculos', () => {
    const html = renderToStaticMarkup(
      <CardView data={demo} initial="desconocido" />,
    );
    expect(html).toContain('Carnet no disponible');
    expect(html).not.toContain('SOCIO N°');
  });
  it('abre movimientos y perfiles vinculados desde Cuenta', () => {
    const html = render(Cuenta);
    for (const label of [
      'Martín Ferreyra',
      'Con cuota vencida',
      'Grupo familiar',
      'Sofía Ferreyra',
      'Tomás Ferreyra',
    ])
      expect(html).toContain(label);
    harness.controls.get('Perfil de Sofía')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith({
      pathname: '/cuenta/[section]',
      params: { section: 'integrante', id: 'sofia-demo' },
    });
    harness.controls.get('Ver movimientos')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith({
      pathname: '/cuenta/[section]',
      params: { section: 'cuenta-corriente' },
    });
    const ledger = renderToStaticMarkup(
      <AccountDetail section="cuenta-corriente" data={demo} />,
    );
    for (const label of [
      'Cuotas',
      'A pagar',
      'Pagada',
      'Débito',
      'Beca deportiva',
      '50',
    ])
      expect(ledger).toContain(label);
  });
  it('abre la agenda y el carnet del menor preservando al titular', () => {
    renderToStaticMarkup(
      <AccountDetail section="integrante" id="tomas-demo" data={demo} />,
    );
    for (const [label, path] of [
      ['Ver agenda', '/agenda'],
      ['Ver carnet', '/carnet'],
    ]) {
      harness.controls.get(label!)?.press?.();
      expect(harness.navigate).toHaveBeenLastCalledWith(
        expect.objectContaining({
          pathname: path,
          params: expect.objectContaining({ person: 'tomas-demo' }),
        }),
      );
    }
    expect(demo.member.name).toBe('Martín Ferreyra');
  });
});
vi.mock('expo-router/native-tabs', () => {
  const Box = ({ children }: { children: ReactNode }) => <div>{children}</div>;
  const Trigger = Object.assign(
    ({ name, children }: { name: string; children: ReactNode }) => (
      <section data-route={name}>{children}</section>
    ),
    { Label: Box, Icon: () => null },
  );
  return { NativeTabs: Object.assign(Box, { Trigger }) };
});
it('mantiene los cinco destinos nativos y sus etiquetas en orden', () => {
  const html = render(MemberTabs);
  expect(
    Array.from(
      html.matchAll(/data-route="([^"]+)"><div>([^<]+)<\/div>/g),
      (m) => [m[1], m[2]],
    ),
  ).toEqual([
    ['(inicio)', 'Inicio'],
    ['agenda', 'Agenda'],
    ['carnet', 'Carnet'],
    ['club', 'Club'],
    ['cuenta', 'Cuenta'],
  ]);
});
describe('destinos de gimnasio y actividades', () => {
  it('Inicio abre una rutina con historial y entrenamiento', () => {
    render(Home);
    harness.controls.get('Ver rutina')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith('/club/gimnasio');
    const html = renderToStaticMarkup(<GymContent data={demo} />);
    expect(html).toContain('Semana 3');
    expect(html).toContain('Sentadilla trasera');
    expect(harness.controls.has('Empezar entrenamiento')).toBe(true);
    harness.controls.get('Historial de entrenamientos · 2')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith({
      pathname: '/club/historial',
      params: { person: demo.member.id },
    });
  });
  it('Yoga y Funcional ofrecen la acción según la inscripción del titular', () => {
    expect(
      renderToStaticMarkup(<ActivityContent data={demo} initial="yoga" />),
    ).toContain('Inscribirme');
    expect(
      renderToStaticMarkup(<ActivityContent data={demo} initial="funcional" />),
    ).toContain('Cancelar inscripción');
    expect(
      renderToStaticMarkup(<GymContent data={demo} initial="sofia-demo" />),
    ).toContain('Todavía no hay una rutina asignada');
    expect(
      renderToStaticMarkup(<HistoryContent data={demo} person="sofia-demo" />),
    ).toContain('Todavía no hay entrenamientos guardados');
  });
});
describe('presentación del fixture único', () => {
  it('abre Rugby y Hockey en la misma ruta desde Club', () => {
    render(Club);
    for (const sport of ['Rugby', 'Hockey']) {
      harness.controls.get(sport)?.press?.();
      expect(harness.navigate).toHaveBeenLastCalledWith({
        pathname: '/fixture',
        params: { sport: sport.toLowerCase() },
      });
    }
  });
  it('presenta todas las divisiones juntas sin selector individual ni modal', () => {
    const html = renderToStaticMarkup(<FixtureContent data={demo} />);
    for (const title of [
      'Primera',
      'Intermedia',
      'Pre A',
      'Pre B',
      'Pre C',
      'Pre D',
      'Pre E',
      'Próxima fecha',
      'Resultados',
      'Datos deportivos ficticios',
    ])
      expect(html).toContain(title);
    expect(harness.controls.has('Jornada siguiente')).toBe(true);
    expect(html).not.toContain('Elegir división');
    expect(html).not.toContain('Ver toda la jornada');
  });
  it('presenta equipos juveniles A/B/C y encuentros infantiles completos sin resultados', () => {
    const youth = renderToStaticMarkup(
      <FixtureContent data={demo} initial={{ group: 'rugby-juveniles' }} />,
    );
    for (const title of ['M15 A', 'M15 B', 'M17 C', 'M19 B'])
      expect(youth).toContain(title);
    const html = renderToStaticMarkup(
      <FixtureContent data={demo} initial={{ group: 'rugby-infantiles' }} />,
    );
    for (const title of [
      'Preescuelita',
      'M9',
      'M14',
      'Puca Mix',
      'Próximos encuentros',
    ])
      expect(html).toContain(title);
    expect(html).not.toContain('Resultados');
    expect(html).not.toContain('Pucará / rival');
  });
  it('presenta todas las categorías de Línea B y el vacío sin partidos', () => {
    const html = renderToStaticMarkup(
      <FixtureContent
        data={demo}
        initial={{ sport: 'hockey', line: 'hockey-B' }}
      />,
    );
    for (const title of [
      'Cancha sintética',
      'Primera',
      'Intermedia',
      'Quinta',
      'Sexta',
      'Séptima',
      'Octava',
      'Novena',
    ])
      expect(html).toContain(title);
    expect(
      renderToStaticMarkup(<FixtureContent data={{ ...demo, matches: [] }} />),
    ).toContain('Sin partidos publicados para esta jornada');
  });
});
describe('demo comercial completa', () => {
  it('Quinchos expone selector y solicitudes pendientes, aprobadas y rechazadas', () => {
    const html = renderToStaticMarkup(<QuinchoContent data={demo} />);
    for (const value of [
      'Elegí el día',
      'Elegí el quincho',
      'Elegí el horario',
      'Quincho 1',
      'Quincho 2',
      'Pendiente de aprobación',
      'Aprobada',
      'Rechazada',
    ])
      expect(html).toContain(value);
    expect(harness.controls.has('Elegir Mediodía')).toBe(true);
    expect(harness.controls.has('Elegir Noche')).toBe(true);
  });
  it('el detalle pendiente permite cancelar y el rechazo no ofrece acciones inválidas', () => {
    const pending = demo.reservations.find((r) => r.id === 'quincho-demo')!;
    expect(
      renderToStaticMarkup(
        <QuinchoReservationDetail data={demo} reservation={pending} />,
      ),
    ).toContain('Cancelar solicitud');
    harness.controls.clear();
    const rejected = demo.reservations.find(
      (r) => r.id === 'quincho-rechazado',
    )!;
    const html = renderToStaticMarkup(
      <QuinchoReservationDetail data={demo} reservation={rejected} />,
    );
    expect(html).toContain('Rechazada');
    expect(harness.controls.has('Cancelar solicitud')).toBe(false);
  });
  it('noticias completas muestran fecha y el evento social comparte un detalle válido', () => {
    expect(renderToStaticMarkup(<CommunityNoticeList data={demo} />)).toContain(
      'Una jornada de rugby y hockey',
    );
    const html = renderToStaticMarkup(
      <NoticeDetail data={demo} id="encuentro-social" />,
    );
    expect(html).toContain('Una tarde para encontrarnos');
    expect(html).toContain('No es un anuncio oficial');
    harness.controls.get('Ver detalle del evento')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith({
      pathname: '/detalles/[kind]/[id]',
      params: { kind: 'evento', id: 'tarde-club' },
    });
  });
  it('beneficios navegan a condiciones y vigencia de comercios ficticios', () => {
    const html = renderToStaticMarkup(<Benefits data={demo} />);
    expect(html).toContain('Sin convenios reales');
    for (const b of demo.community.benefits) expect(html).toContain(b.merchant);
    const detail = renderToStaticMarkup(
      <BenefitDetail data={demo} id="horizonte" />,
    );
    expect(detail).toContain('Condiciones');
    expect(detail).toContain('Vigencia');
    expect(detail).toContain('Comercio ficticio');
    harness.controls.get('Ver beneficio de Tienda Horizonte Demo')?.press?.();
    expect(harness.navigate).toHaveBeenLastCalledWith({
      pathname: '/detalles/[kind]/[id]',
      params: { kind: 'beneficio', id: 'horizonte' },
    });
  });
  it('cuotas y recibos reflejan un pago simulado, con aviso fiscal y sin volver a cobrar', () => {
    const initial = renderToStaticMarkup(
      <FeeDetail data={demo} id="cuota-vencida" />,
    );
    expect(initial).toContain('Vencida');
    expect(initial).toContain('Simular pago de cuota');
    const paid = previewAccount(demo, {
      action: 'fee-pay-demo',
      dueId: 'cuota-vencida',
      receiptId: 'test-receipt',
    })!;
    const detail = renderToStaticMarkup(
      <FeeDetail data={paid} id="cuota-vencida" />,
    );
    expect(detail).toContain('Pagada');
    expect(detail).not.toContain('Simular pago de cuota');
    expect(detail).toContain('Ver comprobante ilustrativo');
    const receipt = renderToStaticMarkup(
      <ReceiptDetail data={paid} id="test-receipt" />,
    );
    expect(receipt).toContain('SIN VALIDEZ FISCAL');
    expect(receipt).toContain('No acredita un pago real');
  });
  it('eventos y buffet tienen contenido completo sin inscripciones, pedidos ni contactos reales', () => {
    const events = renderToStaticMarkup(<Events data={demo} />);
    expect(events).toContain('Tarde de encuentro en el club');
    const detail = renderToStaticMarkup(
      <EventDetail data={demo} id="tarde-club" />,
    );
    expect(detail).toContain('Sin inscripción');
    const buffet = renderToStaticMarkup(<Buffet data={demo} />);
    for (const value of [
      'Horarios de ejemplo',
      'Menú ilustrativo',
      'Servicios',
      'no accionable',
      'Sin pedidos ni pagos',
    ])
      expect(buffet).toContain(value);
  });
  it('el historial está disponible desde el inicio y pertenece al titular', () => {
    const html = renderToStaticMarkup(
      <HistoryContent data={demo} person={demo.member.id} />,
    );
    expect(html).toContain('Día A');
    expect(html).toContain('Día B');
    expect(
      renderToStaticMarkup(<HistoryContent data={demo} person="sofia-demo" />),
    ).toContain('Todavía no hay entrenamientos guardados');
  });
});
