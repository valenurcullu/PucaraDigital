import { View } from 'react-native';
import type { CommunityArt, MemberExperience } from '@pucara/shared';
import { AppIcon, type AppIconName } from '../../components/app-icon';
import {
  Label,
  Tap,
  Pill,
  Group,
  DateBlock,
  color,
  layout,
} from '../../components/handoff-ui';
import { DemoCaption } from '../experience/identity-ui';
import { formatMoney, formatTime, targetHref } from '../experience/navigation';
import { detailHref } from './navigation';
const publicationDate = new Intl.DateTimeFormat('es-AR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Argentina/Buenos_Aires',
});
export const contentDate = (day: string) =>
  publicationDate.format(new Date(day + 'T12:00:00-03:00'));
const artwork: Record<CommunityArt, AppIconName> = {
  sports: 'rugby',
  summer: 'yoga',
  office: 'account',
  social: 'family',
  facilities: 'quincho',
  benefit: 'benefits',
  buffet: 'buffet',
};
export function CommunityArtwork({
  kind,
  compact = false,
}: {
  kind: CommunityArt;
  compact?: boolean;
}) {
  return (
    <View
      accessible={false}
      style={{
        height: compact ? 64 : 120,
        width: compact ? 64 : undefined,
        borderRadius: compact ? 12 : 18,
        overflow: 'hidden',
        backgroundColor: color.navySoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: i * 32 - 30,
            width: 8,
            height: 220,
            transform: [{ rotate: '32deg' }],
            backgroundColor: color.navy,
            opacity: 0.05,
          }}
        />
      ))}
      <AppIcon
        name={artwork[kind]}
        size={compact ? 27 : 42}
        color={color.navy}
      />
    </View>
  );
}
export function CommunityNoticeList({
  data,
  limit,
}: {
  data: MemberExperience;
  limit?: number;
}) {
  return (
    <View style={layout.group}>
      {data.notices.slice(0, limit).map((n) => (
        <Tap
          key={n.id}
          label={n.title}
          href={targetHref({ kind: 'notice', id: n.id })}
          style={[layout.card, layout.row, { padding: 10 }]}
        >
          <CommunityArtwork kind={n.art} compact />
          <View style={[layout.grow, { gap: 4 }]}>
            <Label role="label" ink={color.action}>
              {n.category} · {contentDate(n.publishedAt)}
            </Label>
            <Label role="card">{n.title}</Label>
            <Label role="meta" ink={color.secondaryText}>
              {n.summary}
            </Label>
          </View>
          <AppIcon name="chevron" size={16} color={color.secondaryText} />
        </Tap>
      ))}
    </View>
  );
}
export function NoticeDetail({
  data,
  id,
}: {
  data: MemberExperience;
  id: string;
}) {
  const n = data.notices.find((n) => n.id === id);
  if (!n) return <Label>Comunicación no encontrada.</Label>;
  return (
    <>
      <CommunityArtwork kind={n.art} />
      <View style={layout.between}>
        <Pill tone="accent">{n.category}</Pill>
        <Label role="meta">{contentDate(n.publishedAt)}</Label>
      </View>
      <Label role="title">{n.title}</Label>
      <Label role="subhead">{n.summary}</Label>
      {n.body.split('\n\n').map((p, i) => (
        <Label key={i}>{p}</Label>
      ))}
      {n.eventId && (
        <Tap
          label="Ver detalle del evento"
          href={detailHref('evento', n.eventId)}
          style={[layout.card, layout.row]}
        >
          <AppIcon name="calendar" />
          <Label role="card" style={layout.grow}>
            Ver detalle del evento
          </Label>
          <AppIcon name="chevron" size={16} />
        </Tap>
      )}
      <DemoCaption>Contenido ficticio · No es un anuncio oficial</DemoCaption>
    </>
  );
}
export function Benefits({ data }: { data: MemberExperience }) {
  return (
    <>
      <DemoCaption>Comercios de fantasía · Sin convenios reales</DemoCaption>
      {data.community.benefits.map((b) => (
        <Tap
          key={b.id}
          label={'Ver beneficio de ' + b.merchant}
          href={detailHref('beneficio', b.id)}
          style={[layout.card, layout.row]}
        >
          <CommunityArtwork kind="benefit" compact />
          <View style={[layout.grow, { gap: 4 }]}>
            <Label role="card">{b.offer}</Label>
            <Label role="meta">{b.merchant}</Label>
            <Label role="label" ink={color.action}>
              Ver condiciones ›
            </Label>
          </View>
        </Tap>
      ))}
    </>
  );
}
export function BenefitDetail({
  data,
  id,
}: {
  data: MemberExperience;
  id: string;
}) {
  const b = data.community.benefits.find((b) => b.id === id);
  if (!b) return <Label>Beneficio no encontrado.</Label>;
  return (
    <>
      <CommunityArtwork kind="benefit" />
      <Label role="title">{b.merchant}</Label>
      <Pill tone="accent">{b.offer}</Pill>
      <Label>{b.summary}</Label>
      <Group title="Condiciones">
        <View style={layout.card}>
          <Label>{b.conditions}</Label>
        </View>
      </Group>
      <Group title="Vigencia">
        <Label>
          {contentDate(b.validFrom)} al {contentDate(b.validThrough)}
        </Label>
      </Group>
      <DemoCaption>
        Comercio ficticio. No existe un convenio comercial ni se puede canjear
        esta promoción.
      </DemoCaption>
    </>
  );
}
export function Events({ data }: { data: MemberExperience }) {
  return (
    <>
      <DemoCaption>
        Eventos ficticios · No se agregan a tu Agenda personal
      </DemoCaption>
      {data.community.events.map((e) => (
        <Tap
          key={e.id}
          label={e.title}
          href={detailHref('evento', e.id)}
          style={[layout.card, layout.row]}
        >
          <DateBlock instant={e.startsAt} />
          <View style={[layout.grow, { gap: 4 }]}>
            <Label role="card">{e.title}</Label>
            <Label role="meta">
              {formatTime(e.startsAt)} · {e.location}
            </Label>
            <Label role="label" ink={color.action}>
              Ver evento ›
            </Label>
          </View>
        </Tap>
      ))}
    </>
  );
}
export function EventDetail({
  data,
  id,
}: {
  data: MemberExperience;
  id: string;
}) {
  const e = data.community.events.find((e) => e.id === id);
  if (!e) return <Label>Evento no encontrado.</Label>;
  return (
    <>
      <CommunityArtwork kind="social" />
      <Label role="title">{e.title}</Label>
      <View style={[layout.card, layout.group]}>
        <Label role="card">{contentDate(e.startsAt.slice(0, 10))}</Label>
        <Label role="number">
          {formatTime(e.startsAt)} – {formatTime(e.endsAt)}
        </Label>
        <Label>{e.location}</Label>
      </View>
      <Label role="subhead">{e.summary}</Label>
      {e.description.split('\n\n').map((p, i) => (
        <Label key={i}>{p}</Label>
      ))}
      <DemoCaption>
        Evento público ficticio · Sin inscripción ni alta automática en Agenda
      </DemoCaption>
    </>
  );
}
export function Buffet({ data }: { data: MemberExperience }) {
  const b = data.community.buffet;
  return (
    <>
      <CommunityArtwork kind="buffet" />
      <Label>{b.description}</Label>
      <Group title="Horarios de ejemplo">
        <View style={[layout.card, layout.group]}>
          {b.hours.map((h) => (
            <Label key={h}>{h}</Label>
          ))}
        </View>
      </Group>
      <Group title="Menú ilustrativo">
        <View style={[layout.card, { paddingVertical: 0 }]}>
          {b.menu.map((m, i) => (
            <View
              key={m.name}
              style={[
                layout.row,
                {
                  paddingVertical: 14,
                  borderTopWidth: i ? 1 : 0,
                  borderColor: color.hairline,
                },
              ]}
            >
              <View style={[layout.grow, { gap: 3 }]}>
                <Label role="card">{m.name}</Label>
                <Label role="meta" ink={color.secondaryText}>
                  {m.detail}
                </Label>
              </View>
              <Label role="smallNumber">{formatMoney(m.priceMinor)}</Label>
            </View>
          ))}
        </View>
      </Group>
      <Group title="Servicios">
        <View style={[layout.card, layout.group]}>
          {b.services.map((s) => (
            <Label key={s}>{s}</Label>
          ))}
        </View>
      </Group>
      <Group title="Consultas">
        <Label role="meta">{b.contact}</Label>
      </Group>
      <DemoCaption>
        Horarios, menú y precios ficticios · Sin pedidos ni pagos
      </DemoCaption>
    </>
  );
}
