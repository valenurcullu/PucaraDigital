import { useState } from 'react';
import { View } from 'react-native';
import { dueState, type MemberExperience } from '@pucara/shared';
import {
  Label,
  Command,
  Sheet,
  Pill,
  Group,
  Tap,
  color,
  layout,
} from '../../components/handoff-ui';
import { DemoCaption } from '../experience/identity-ui';
import { useExperience } from '../experience/provider';
import { formatMoney } from '../experience/navigation';
import { contentDate } from '../community/community-ui';
import { detailHref } from '../community/navigation';
import { monthLabel } from './account-ui';
export const dueLabel = {
  paid: 'Pagada',
  pending: 'A pagar',
  overdue: 'Vencida',
} as const;
export function FeeDetail({
  data,
  id,
}: {
  data: MemberExperience;
  id: string;
}) {
  const { preview } = useExperience();
  const [open, show] = useState(false),
    [message, tell] = useState('');
  const due = data.account.dues.find((d) => d.id === id);
  if (!due) return <Label>Cuota no encontrada.</Label>;
  const state = dueState(due, data.referenceInstant.slice(0, 10));
  function pay() {
    const ok = preview(
      {
        action: 'fee-pay-demo',
        dueId: id,
        receiptId: 'recibo-demo-' + (data.account.receipts.length + 1),
      },
      data,
    );
    show(false);
    tell(
      ok ? 'Pago simulado registrado' : 'La cuota ya cambió. Revisá su estado.',
    );
  }
  return (
    <>
      <Label role="title" style={{ textTransform: 'capitalize' }}>
        Cuota · {monthLabel(due.period)}
      </Label>
      <Pill
        tone={
          state === 'paid'
            ? 'success'
            : state === 'overdue'
              ? 'accent'
              : 'warning'
        }
      >
        {dueLabel[state]}
      </Pill>
      <View style={[layout.card, layout.group]}>
        <Label role="meta">Grupo familiar de {data.member.firstName}</Label>
        <Label role="number" style={{ fontSize: 40 }}>
          {formatMoney(due.amountMinor)}
        </Label>
        <Label>Vencimiento · {contentDate(due.dueOn)}</Label>
        {due.payment && (
          <Label role="meta">
            Pago de ejemplo · {contentDate(due.payment.date)} ·{' '}
            {due.payment.method}
          </Label>
        )}
      </View>
      {!!message && (
        <View
          accessibilityLiveRegion="polite"
          style={[layout.card, { backgroundColor: color.navySoft }]}
        >
          <Label>{message}</Label>
        </View>
      )}
      {due.payment ? (
        <Tap
          label="Ver comprobante ilustrativo"
          href={detailHref('comprobante', due.payment.receiptId)}
          style={layout.card}
        >
          <Label role="card" ink={color.action}>
            Ver comprobante ilustrativo ›
          </Label>
        </Tap>
      ) : (
        <Command title="Simular pago de cuota" onPress={() => show(true)} />
      )}
      <DemoCaption>
        Importes ficticios · No se debita dinero ni se contacta un proveedor de
        pagos
      </DemoCaption>
      {open && (
        <Sheet title="Simular pago de cuota" onClose={() => show(false)}>
          <Label role="card" style={{ textTransform: 'capitalize' }}>
            {monthLabel(due.period)}
          </Label>
          <Label role="number">{formatMoney(due.amountMinor)}</Label>
          <Label>
            Se marcará esta cuota como pagada sólo en esta sesión y se generará
            un comprobante ilustrativo sin validez fiscal.
          </Label>
          <Command title="Confirmar pago simulado" onPress={pay} />
          <Command
            title="Volver sin pagar"
            variant="secondary"
            onPress={() => show(false)}
          />
          <DemoCaption>
            No ingreses datos bancarios. No se realiza ninguna transacción.
          </DemoCaption>
        </Sheet>
      )}
    </>
  );
}
export function ReceiptDetail({
  data,
  id,
}: {
  data: MemberExperience;
  id: string;
}) {
  const receipt = data.account.receipts.find((r) => r.id === id),
    due = data.account.dues.find((d) => d.id === receipt?.dueId);
  if (!receipt || !due) return <Label>Comprobante no encontrado.</Label>;
  return (
    <>
      <Label role="title">Comprobante ilustrativo</Label>
      <View
        style={[
          layout.card,
          layout.group,
          { backgroundColor: color.warningBackground },
        ]}
      >
        <Label role="card" ink={color.warning}>
          SIN VALIDEZ FISCAL
        </Label>
        <Label role="meta" ink={color.warning}>
          No acredita un pago real. Documento de demostración.
        </Label>
      </View>
      <View style={[layout.card, layout.group]}>
        <Label role="label">{receipt.number}</Label>
        <Label role="number">{formatMoney(receipt.amountMinor)}</Label>
        <Label style={{ textTransform: 'capitalize' }}>
          Cuota · {monthLabel(due.period)}
        </Label>
        <Label>{data.member.name} · Grupo familiar ficticio</Label>
        <Label>{contentDate(receipt.on)}</Label>
        <Label role="meta">{receipt.method}</Label>
      </View>
      <Group title="Referencia">
        <Tap
          label="Volver al detalle de cuota"
          href={detailHref('cuota', due.id)}
          style={layout.card}
        >
          <Label role="card" ink={color.action}>
            Ver cuota ›
          </Label>
        </Tap>
      </Group>
      <DemoCaption>
        Sin datos fiscales, bancarios ni validez como recibo
      </DemoCaption>
    </>
  );
}
