import { MemberStage } from '../experience/member-stage';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  availableDemoQuinchoSlots,
  reservationStatusLabel,
  clubDay,
  offsetClubDay,
  type MemberExperience,
  type MemberReservation,
} from '@pucara/shared';
import { AppIcon } from '../../components/app-icon';
import {
  Label,
  Tap,
  Command,
  Sheet,
  Pill,
  Group,
  DateBlock,
  color,
  layout,
  longDate,
  shortDate,
} from '../../components/handoff-ui';
import { DemoCaption } from '../experience/identity-ui';
import { useExperience } from '../experience/provider';
import { formatTime, formatDate, targetHref } from '../experience/navigation';

export function QuinchoRequests({
  data,
  historyOnly = false,
}: {
  data: MemberExperience;
  historyOnly?: boolean;
}) {
  const rows = data.reservations
    .filter(
      (r) =>
        r.resource === 'quincho' &&
        (!historyOnly ||
          r.status === 'rejected' ||
          r.status === 'cancelled' ||
          Date.parse(r.endsAt) <= Date.parse(data.referenceInstant)),
    )
    .slice()
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  if (!rows.length) return null;
  return (
    <Group title={historyOnly ? 'Historial de quinchos' : 'Mis solicitudes'}>
      {rows.map((r) => (
        <Tap
          key={r.id}
          label={
            'Ver solicitud de ' + r.title + ' del ' + formatDate(r.startsAt)
          }
          href={targetHref({ kind: 'reservation', id: r.id })}
          style={[layout.card, layout.row]}
        >
          <DateBlock instant={r.startsAt} />
          <View style={[layout.grow, { gap: 4 }]}>
            <Label role="card">{r.title}</Label>
            <Label role="meta">
              {formatTime(r.startsAt)} – {formatTime(r.endsAt)}
            </Label>
            <QuinchoStatus reservation={r} />
          </View>
          <AppIcon name="chevron" size={18} />
        </Tap>
      ))}
    </Group>
  );
}
export function QuinchoStatus({
  reservation: r,
}: {
  reservation: MemberReservation;
}) {
  return (
    <View style={{ alignSelf: 'flex-start', maxWidth: '100%' }}>
      <Pill
        tone={
          r.status === 'pending'
            ? 'warning'
            : r.status === 'confirmed'
              ? 'success'
              : r.status === 'rejected'
                ? 'accent'
                : 'neutral'
        }
      >
        {reservationStatusLabel(r)}
      </Pill>
    </View>
  );
}
export function QuinchoPage() {
  return (
    <MemberStage>
      {(data) => (
        <ScrollView
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={layout.page}
        >
          <QuinchoContent data={data} />
        </ScrollView>
      )}
    </MemberStage>
  );
}
export function QuinchoContent({ data }: { data: MemberExperience }) {
  const { preview } = useExperience(),
    router = useRouter();
  const first = clubDay(new Date(data.referenceInstant));
  const [day, setDay] = useState(offsetClubDay(first, 1)),
    [quincho, setQuincho] = useState(data.quinchos.venues[0]?.id ?? '');
  const [slotId, pick] = useState<string>(),
    [review, show] = useState(false),
    [last, setLast] = useState<string>(),
    [message, tell] = useState('');
  const venue = data.quinchos.venues.find((q) => q.id === quincho);
  const slots = availableDemoQuinchoSlots(data, quincho).filter(
    (s) => clubDay(new Date(s.startsAt)) === day,
  );
  const selected = slots.find((s) => s.id === slotId);
  const lastRequest = data.reservations.find((r) => r.id === last);
  const days = Array.from({ length: 14 }, (_, i) => offsetClubDay(first, i));
  function request() {
    if (!selected) return;
    const id = 'quincho-preview-' + (data.reservations.length + 1);
    if (preview({ action: 'quincho-request', id, slotId: selected.id }, data)) {
      setLast(id);
      tell('Solicitud enviada · Pendiente de aprobación · demo');
      show(false);
      pick(undefined);
    } else {
      setLast(undefined);
      tell('La franja ya no está disponible. Elegí otro horario.');
      show(false);
      pick(undefined);
    }
  }
  return (
    <>
      <View style={[layout.card, { backgroundColor: color.warningBackground }]}>
        <Label role="meta">
          Condiciones de pago y aprobación a definir por el club. En esta demo
          sólo se envía una solicitud ficticia.
        </Label>
      </View>
      <Group title="Elegí el día">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {days.map((d) => (
            <Tap
              key={d}
              label={longDate.format(new Date(d + 'T12:00:00-03:00'))}
              selected={d === day}
              onPress={() => {
                setDay(d);
                pick(undefined);
                tell('');
                setLast(undefined);
              }}
              style={{
                minWidth: 58,
                minHeight: 76,
                padding: 7,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 16,
                backgroundColor: d === day ? color.navy : color.surface,
                borderWidth: 1,
                borderColor: color.hairline,
              }}
            >
              <Label
                role="label"
                ink={d === day ? 'white' : color.secondaryText}
              >
                {d === first
                  ? 'Hoy'
                  : shortDate
                      .format(new Date(d + 'T12:00:00-03:00'))
                      .split(' ')[0]}
              </Label>
              <Label role="day" ink={d === day ? 'white' : color.text}>
                {Number(d.slice(-2))}
              </Label>
            </Tap>
          ))}
        </ScrollView>
      </Group>
      <Group title="Elegí el quincho">
        {data.quinchos.venues.map((q) => (
          <Tap
            key={q.id}
            label={q.title}
            selected={q.id === quincho}
            onPress={() => {
              setQuincho(q.id);
              pick(undefined);
              tell('');
              setLast(undefined);
            }}
            style={[
              layout.card,
              layout.row,
              {
                borderColor: q.id === quincho ? color.navy : color.hairline,
                borderWidth: q.id === quincho ? 2 : 1,
              },
            ]}
          >
            <View
              style={{
                padding: 12,
                borderRadius: 14,
                backgroundColor: color.navySoft,
              }}
            >
              <AppIcon name="quincho" size={25} />
            </View>
            <View style={[layout.grow, { gap: 3 }]}>
              <Label role="card">{q.title}</Label>
              <Label role="meta">Hasta {q.capacity} personas · ejemplo</Label>
              <Label role="meta" ink={color.secondaryText}>
                {q.description}
              </Label>
            </View>
            <Label ink={color.navy}>{q.id === quincho ? '●' : '○'}</Label>
          </Tap>
        ))}
      </Group>
      <Group title="Elegí el horario">
        {slots.length ? (
          slots.map((s) => (
            <Tap
              key={s.id}
              label={'Elegir ' + s.label}
              selected={s.id === slotId}
              onPress={() => pick(s.id === slotId ? undefined : s.id)}
              style={[
                layout.card,
                layout.row,
                {
                  backgroundColor: s.id === slotId ? color.navy : color.surface,
                },
              ]}
            >
              <View style={layout.grow}>
                <Label role="card" ink={s.id === slotId ? 'white' : color.text}>
                  {s.label}
                </Label>
                <Label
                  role="smallNumber"
                  ink={s.id === slotId ? 'white' : color.navy}
                >
                  {formatTime(s.startsAt)} – {formatTime(s.endsAt)}
                </Label>
                {clubDay(new Date(s.endsAt)) !== day && (
                  <Label
                    role="meta"
                    ink={s.id === slotId ? 'white' : color.secondaryText}
                  >
                    Termina al día siguiente
                  </Label>
                )}
              </View>
              <Label ink={s.id === slotId ? 'white' : color.navy}>
                {s.id === slotId ? '●' : '○'}
              </Label>
            </Tap>
          ))
        ) : (
          <View style={[layout.card, layout.group]}>
            <Label role="card">Sin franjas disponibles</Label>
            <Label role="meta">
              Probá otro día. Tus solicitudes pendientes y aprobadas ocupan su
              franja en esta demo.
            </Label>
          </View>
        )}
      </Group>
      {selected && (
        <Command title="Revisar solicitud" onPress={() => show(true)} />
      )}
      {!!message && (
        <View
          accessibilityLiveRegion="polite"
          style={[
            layout.card,
            {
              backgroundColor: last
                ? color.successBackground
                : color.errorBackground,
            },
          ]}
        >
          <Label role="card">
            {lastRequest
              ? reservationStatusLabel(lastRequest) + ' · demo'
              : message}
          </Label>
        </View>
      )}
      {last && (
        <View style={layout.group}>
          <Tap
            label="Ver solicitud enviada"
            href={targetHref({ kind: 'reservation', id: last })}
            style={[layout.card, layout.row]}
          >
            <Label role="card" style={layout.grow}>
              Ver solicitud enviada
            </Label>
            <AppIcon name="chevron" size={18} />
          </Tap>
          {(lastRequest?.status === 'pending' ||
            lastRequest?.status === 'confirmed') && (
            <Command
              title="Ver solicitud en Agenda"
              variant="secondary"
              onPress={() =>
                router.navigate({
                  pathname: '/agenda',
                  params: {
                    day: clubDay(
                      new Date(
                        data.reservations.find((r) => r.id === last)!.startsAt,
                      ),
                    ),
                    receipt: String(Date.now()),
                  },
                })
              }
            />
          )}
        </View>
      )}
      <QuinchoRequests data={data} />
      <DemoCaption>
        Capacidades y franjas de ejemplo · No se cobra ni se reserva un espacio
        real
      </DemoCaption>
      {review && selected && (
        <Sheet title="Revisá tu solicitud" onClose={() => show(false)}>
          <Label role="sheet">{venue?.title}</Label>
          <View style={[layout.card, layout.group]}>
            <Label role="card">
              {longDate.format(new Date(selected.startsAt))}
            </Label>
            <Label role="number">
              {formatTime(selected.startsAt)} – {formatTime(selected.endsAt)}
            </Label>
            {clubDay(new Date(selected.endsAt)) !== day && (
              <Label role="meta">Finaliza al día siguiente</Label>
            )}
            <Label>{data.member.name}</Label>
            <Pill tone="warning">Pendiente de aprobación</Pill>
          </View>
          <Label role="meta">
            La solicitud queda pendiente. Aprobación y pagos sujetos a las
            condiciones que defina el club.
          </Label>
          <Command title="Solicitar reserva" onPress={request} />
          <Command
            title="Cambiar selección"
            variant="secondary"
            onPress={() => show(false)}
          />
          <DemoCaption>No se realiza ningún pago ni solicitud real</DemoCaption>
        </Sheet>
      )}
    </>
  );
}
export function QuinchoReservationDetail({
  data,
  reservation: r,
}: {
  data: MemberExperience;
  reservation: MemberReservation;
}) {
  const { preview } = useExperience(),
    router = useRouter();
  const [confirm, show] = useState(false),
    [message, tell] = useState('');
  const canCancel =
    (r.status === 'pending' || r.status === 'confirmed') &&
    Date.parse(r.startsAt) >= Date.parse(data.referenceInstant);
  return (
    <>
      <Label role="title">{r.title}</Label>
      <QuinchoStatus reservation={r} />
      <View style={[layout.card, layout.group]}>
        <Label role="card">{longDate.format(new Date(r.startsAt))}</Label>
        <Label role="number">
          {formatTime(r.startsAt)} – {formatTime(r.endsAt)}
        </Label>
        {clubDay(new Date(r.startsAt)) !== clubDay(new Date(r.endsAt)) && (
          <Label role="meta">
            Finaliza {longDate.format(new Date(r.endsAt))}
          </Label>
        )}
        <Label>{r.location}</Label>
        <Label role="meta">Titular: {data.member.name}</Label>
      </View>
      {r.status === 'rejected' && (
        <DemoCaption>
          Ejemplo de solicitud rechazada · Esta franja no queda ocupada
        </DemoCaption>
      )}
      {!!message && (
        <View
          accessibilityLiveRegion="polite"
          style={[layout.card, { backgroundColor: color.navySoft }]}
        >
          <Label>{message}</Label>
        </View>
      )}
      {canCancel && (
        <Command
          title={
            r.status === 'pending'
              ? 'Cancelar solicitud'
              : 'Cancelar reserva demo'
          }
          variant="outline"
          onPress={() => show(true)}
        />
      )}
      {r.status !== 'cancelled' && r.status !== 'rejected' && (
        <Command
          title="Ver en Agenda"
          variant="secondary"
          onPress={() =>
            router.navigate({
              pathname: '/agenda',
              params: {
                day: clubDay(new Date(r.startsAt)),
                receipt: String(Date.now()),
              },
            })
          }
        />
      )}
      <Tap
        label="Consultar quinchos"
        href={{ pathname: '/modulos/[id]', params: { id: 'quinchos' } }}
        style={[layout.card, layout.row]}
      >
        <Label role="card" style={layout.grow}>
          Consultar quinchos
        </Label>
        <AppIcon name="chevron" size={18} />
      </Tap>
      <DemoCaption>
        Solicitud ficticia · Sin cobros ni movimientos de créditos
      </DemoCaption>
      {confirm && (
        <Sheet title="¿Cancelar esta solicitud?" onClose={() => show(false)}>
          <Label>
            {longDate.format(new Date(r.startsAt))} · {formatTime(r.startsAt)}
          </Label>
          <Label>
            La franja se libera en la demo y deja de aparecer en tu Agenda. No
            se generan créditos ni reintegros.
          </Label>
          <Command
            title="Sí, cancelar solicitud"
            variant="danger"
            onPress={() => {
              const ok = preview({ action: 'quincho-cancel', id: r.id }, data);
              show(false);
              tell(
                ok
                  ? 'Solicitud cancelada · demo'
                  : 'La solicitud ya cambió. Revisá su estado.',
              );
            }}
          />
          <Command
            title="Mantener solicitud"
            variant="secondary"
            onPress={() => show(false)}
          />
          <DemoCaption>
            Las condiciones reales quedan a definir por el club
          </DemoCaption>
        </Sheet>
      )}
    </>
  );
}
