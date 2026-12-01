import type { Href } from 'expo-router';
export type DetailKind = 'beneficio' | 'evento' | 'cuota' | 'comprobante';
export function detailHref(kind: DetailKind, id: string): Href {
  return { pathname: '/detalles/[kind]/[id]', params: { kind, id } };
}
