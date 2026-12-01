import type { MemberExperience } from './member-experience';
export interface MemberDue {
  readonly id: string;
  readonly period: string;
  readonly amountMinor: number;
  readonly dueOn: string;
  readonly payment?: { date: string; method: string; receiptId: string };
}
export interface AccountMovement {
  readonly id: string;
  readonly dueId: string;
  readonly on: string;
  readonly kind: 'charge' | 'payment';
  readonly amountMinor: number;
  readonly description: string;
  readonly receiptId?: string;
}
export interface DemoReceipt {
  readonly id: string;
  readonly dueId: string;
  readonly on: string;
  readonly amountMinor: number;
  readonly method: string;
  readonly number: string;
}
export interface DemoAccount {
  readonly status: string;
  readonly amountDueMinor: number;
  readonly currency: 'ARS';
  readonly dues: readonly MemberDue[];
  readonly movements: readonly AccountMovement[];
  readonly receipts: readonly DemoReceipt[];
  readonly scholarships: readonly {
    memberId: string;
    name: string;
    percentage: number;
  }[];
}
export type AccountIntent = {
  action: 'fee-pay-demo';
  dueId: string;
  receiptId: string;
};
export function dueState(due: MemberDue, day: string) {
  return due.payment ? 'paid' : due.dueOn < day ? 'overdue' : 'pending';
}
function totals(dues: readonly MemberDue[], day: string) {
  const unpaid = dues.filter((d) => !d.payment);
  return {
    amountDueMinor: unpaid.reduce((sum, d) => sum + d.amountMinor, 0),
    status: unpaid.some((d) => d.dueOn < day)
      ? 'Con cuota vencida'
      : unpaid.length
        ? 'Cuota pendiente'
        : 'Al día',
  };
}
export function createDemoAccount(day: string): DemoAccount {
  const date = (offset: number, d: number) =>
    new Date(
      Date.UTC(
        Number(day.slice(0, 4)),
        Number(day.slice(5, 7)) - 1 + offset,
        d,
      ),
    )
      .toISOString()
      .slice(0, 10);
  const dues: MemberDue[] = [
    {
      id: 'cuota-proxima',
      period: date(1, 1),
      dueOn: date(1, 10),
      amountMinor: 5800000,
    },
    {
      id: 'cuota-vencida',
      period: date(-1, 1),
      dueOn: date(-1, 10),
      amountMinor: 5800000,
    },
    {
      id: 'cuota-actual',
      period: date(0, 1),
      dueOn: date(0, 10),
      amountMinor: 5800000,
      payment: {
        date: date(0, Math.min(5, Number(day.slice(-2)))),
        method: 'Débito de ejemplo',
        receiptId: 'recibo-actual',
      },
    },
    {
      id: 'cuota-anterior',
      period: date(-2, 1),
      dueOn: date(-2, 10),
      amountMinor: 5800000,
      payment: {
        date: date(-2, 6),
        method: 'Débito de ejemplo',
        receiptId: 'recibo-anterior',
      },
    },
  ];
  const receipts: DemoReceipt[] = dues.flatMap((d) =>
    d.payment
      ? [
          {
            id: d.payment.receiptId,
            dueId: d.id,
            on: d.payment.date,
            amountMinor: d.amountMinor,
            method: d.payment.method,
            number: 'DEMO-' + d.id,
          },
        ]
      : [],
  );
  const movements: AccountMovement[] = dues.flatMap((d) => [
    {
      id: 'cargo-' + d.id,
      dueId: d.id,
      on: d.period > day ? day : d.period,
      kind: 'charge' as const,
      amountMinor: d.amountMinor,
      description: 'Cuota del grupo familiar',
    },
    ...(d.payment
      ? [
          {
            id: 'pago-' + d.id,
            dueId: d.id,
            on: d.payment.date,
            kind: 'payment' as const,
            amountMinor: d.amountMinor,
            description: 'Pago de cuota · ejemplo',
            receiptId: d.payment.receiptId,
          },
        ]
      : []),
  ]);
  return {
    ...totals(dues, day),
    currency: 'ARS',
    dues,
    movements,
    receipts,
    scholarships: [
      { memberId: 'tomas-demo', name: 'Beca deportiva', percentage: 50 },
    ],
  };
}
/** One local illustrative receipt; no provider, bank request or fiscal document. */
export function previewAccount(
  data: MemberExperience,
  intent: AccountIntent,
): MemberExperience | undefined {
  if (
    data.mode !== 'demo' ||
    !intent.receiptId.trim() ||
    data.account.receipts.some((r) => r.id === intent.receiptId)
  )
    return;
  const due = data.account.dues.find((d) => d.id === intent.dueId);
  if (!due || due.payment) return;
  const on = data.referenceInstant.slice(0, 10),
    method = 'Pago simulado';
  const receipt: DemoReceipt = {
    id: intent.receiptId,
    dueId: due.id,
    on,
    amountMinor: due.amountMinor,
    method,
    number: 'DEMO-' + intent.receiptId,
  };
  const dues = data.account.dues.map((d) =>
    d === due
      ? { ...d, payment: { date: on, method, receiptId: receipt.id } }
      : d,
  );
  return {
    ...data,
    account: {
      ...data.account,
      ...totals(dues, on),
      dues,
      receipts: [...data.account.receipts, receipt],
      movements: [
        ...data.account.movements,
        {
          id: 'pago-' + receipt.id,
          dueId: due.id,
          on,
          kind: 'payment',
          amountMinor: due.amountMinor,
          description: 'Pago de cuota simulado',
          receiptId: receipt.id,
        },
      ],
    },
  };
}
