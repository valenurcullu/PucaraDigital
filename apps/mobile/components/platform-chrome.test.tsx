import React, { type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { memberTheme } from '@pucara/design-tokens';
import { AppIcon } from './app-icon';
import WebTabs, { WebTabScene } from './member-tabs.web';
import { DemoShell } from './demo-shell.web';
import { webBackOptions } from './web-back';

const harness = vi.hoisted(() => ({
  platform: 'web',
  focused: true,
  back: undefined as undefined | (() => void),
}));
vi.mock('react-native', () => ({
  Platform: {
    get OS() {
      return harness.platform;
    },
  },
  View: ({
    style,
    children,
    accessibilityLabel,
  }: {
    children: ReactNode;
    style?: { display?: string };
    accessibilityLabel?: string;
  }) => (
    <div aria-label={accessibilityLabel} data-display={style?.display}>
      {children}
    </div>
  ),
  Text: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
vi.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: ReactNode }) => (
    <main>{children}</main>
  ),
  useSafeAreaInsets: () => ({ top: 0, left: 0, right: 0, bottom: 0 }),
}));
vi.mock('expo-symbols', () => ({
  SymbolView: ({
    name,
  }: {
    name: { ios: string; android: string; web: string };
  }) => (
    <span data-ios={name.ios} data-android={name.android} data-web={name.web} />
  ),
}));
vi.mock('expo-router', () => ({
  useIsFocused: () => harness.focused,
  Tabs: Object.assign(
    ({ children }: { children: ReactNode }) => <nav>{children}</nav>,
    {
      Screen: ({
        name,
        options,
      }: {
        name: string;
        options: {
          title: string;
          tabBarIcon: (p: { color: string }) => ReactNode;
        };
      }) => (
        <section data-route={name}>
          <span>{options.title}</span>
          {options.tabBarIcon({ color: '#BC2438' })}
        </section>
      ),
    },
  ),
}));
vi.mock('./handoff-ui', () => ({
  color: memberTheme.color,
  layout: { row: {} },
  Tap: ({
    children,
    label,
    onPress,
  }: {
    children: ReactNode;
    label: string;
    onPress: () => void;
  }) => {
    harness.back = onPress;
    return <button aria-label={label}>{children}</button>;
  },
  Label: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
beforeEach(() => {
  vi.stubGlobal('React', React);
  harness.platform = 'web';
  harness.focused = true;
  harness.back = undefined;
});
describe('navegación y símbolos por plataforma', () => {
  it.each([
    ['home', 'house.fill', 'home'],
    ['card', 'person.text.rectangle', 'badge'],
    ['club', 'sportscourt', 'stadium'],
    ['chevron', 'chevron.right', 'chevron_right'],
    ['check', 'checkmark.circle.fill', 'check_circle'],
    ['padel', 'tennis.racket', 'sports_tennis'],
    ['payment', 'creditcard', 'credit_card'],
  ] as const)(
    '%s tiene variante web sin perder sus símbolos nativos',
    (name, ios, material) => {
      const html = renderToStaticMarkup(<AppIcon name={name} />);
      expect(html).toContain('data-web="' + material + '"');
      expect(html).toContain('data-ios="' + ios + '"');
      expect(html).toContain('data-android="' + material + '"');
    },
  );
  it('conserva las cinco rutas con etiquetas e iconos de la barra web', () => {
    const html = renderToStaticMarkup(<WebTabs />);
    expect(
      Array.from(
        html.matchAll(/data-route="([^"]+)"><span>([^<]+)<\/span>/g),
        (m) => [m[1], m[2]],
      ),
    ).toEqual([
      ['(inicio)', 'Inicio'],
      ['agenda', 'Agenda'],
      ['carnet', 'Carnet'],
      ['club', 'Club'],
      ['cuenta', 'Cuenta'],
    ]);
    expect(Array.from(html.matchAll(/data-web=/g))).toHaveLength(5);
  });
  it('ofrece vuelta accesible en web y conserva el control del sistema en iOS/Android', () => {
    const go = vi.fn(),
      options = webBackOptions(go);
    const html = renderToStaticMarkup(
      options.headerLeft?.({ canGoBack: true }),
    );
    expect(html).toContain('Volver a la pantalla anterior');
    expect(html).not.toContain('(tabs)');
    harness.back?.();
    expect(go).toHaveBeenCalledOnce();
    expect(options.headerLeft?.({ canGoBack: false })).toBeNull();
    for (const platform of ['ios', 'android']) {
      harness.platform = platform;
      expect(webBackOptions(go)).toEqual({});
    }
  });
  it('mantiene el aviso de datos ficticios fuera del contenido desplazable', () => {
    const html = renderToStaticMarkup(
      <DemoShell>
        <section>Contenido</section>
      </DemoShell>,
    );
    expect(html.indexOf('DEMO · Datos ficticios')).toBeLessThan(
      html.indexOf('<main>'),
    );
    expect(html).toContain('Modo demostración. Datos ficticios.');
  });
});
it('mantiene el contenido de la pestaña montado y oculta los controles inactivos', () => {
  for (const focused of [true, false]) {
    harness.focused = focused;
    const html = renderToStaticMarkup(
      <WebTabScene>
        <button>Acción de la pestaña</button>
      </WebTabScene>,
    );
    expect(html).toContain('Acción de la pestaña');
    expect(html).toContain(
      'data-display="' + (focused ? 'flex' : 'none') + '"',
    );
  }
});
