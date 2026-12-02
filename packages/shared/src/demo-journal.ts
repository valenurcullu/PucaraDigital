import { z } from 'zod';

// Only commands accepted by the local demo are stored; no identity, catalog or remote credentials.
const id = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-zA-Z0-9_-]+$/);
const personId = z.enum(['member-demo', 'sofia-demo', 'tomas-demo']);
const at = z.string().max(40).datetime({ offset: true });
const index = z.number().int().min(0).max(500);
const value = z
  .string()
  .max(16)
  .regex(/^(?:\d+(?:[.,]\d{0,2})?)?$/);
const slot = z
  .strictObject({
    court_id: id,
    starts_at: at,
    ends_at: at,
    price_minor: z.number().int().min(0).max(100000000),
  })
  .refine(
    (s) => Date.parse(s.ends_at) - Date.parse(s.starts_at) === 90 * 60000,
  );
const workout = { personId, id };
const exercise = { ...workout, exerciseId: id };
export const demoCommandSchema = z.union([
  z.strictObject({
    action: z.literal('book'),
    id,
    slot,
    method: z.enum(['credit', 'pay']),
  }),
  z.strictObject({ action: z.literal('move'), id, slot }),
  z.strictObject({
    action: z.literal('cancel'),
    id,
    exampleEligible: z.boolean(),
  }),
  z.strictObject({ action: z.literal('quincho-request'), id, slotId: id }),
  z.strictObject({ action: z.literal('quincho-cancel'), id }),
  z.strictObject({
    action: z.literal('fee-pay-demo'),
    dueId: id,
    receiptId: id,
  }),
  z.strictObject({
    action: z.literal('enroll'),
    personId,
    activityId: z.enum(['yoga', 'funcional']),
    at,
  }),
  z.strictObject({
    action: z.literal('unenroll'),
    personId,
    activityId: z.enum(['yoga', 'funcional']),
    at,
  }),
  z.strictObject({
    action: z.literal('start'),
    ...workout,
    routineId: id,
    dayId: id,
    at,
  }),
  z.strictObject({
    action: z.literal('set'),
    ...exercise,
    index,
    field: z.literal('done'),
    value: z.boolean(),
  }),
  z.strictObject({
    action: z.literal('set'),
    ...exercise,
    index,
    field: z.enum(['kg', 'reps']),
    value,
  }),
  z.strictObject({ action: z.literal('add-set'), ...exercise }),
  z.strictObject({ action: z.literal('remove-set'), ...exercise, index }),
  z.strictObject({ action: z.literal('restore-set'), ...workout }),
  z.strictObject({
    action: z.literal('track-weights'),
    ...workout,
    value: z.boolean(),
  }),
  z.strictObject({ action: z.literal('complete-all'), ...workout }),
  z.strictObject({ action: z.literal('finish'), ...workout, at }),
]);
export type DemoLocalCommand = z.infer<typeof demoCommandSchema>;
// Bump this version whenever seed identifiers or command semantics change.
export const demoJournalVersion = 1;
export const demoJournalSchema = z.strictObject({
  version: z.literal(demoJournalVersion),
  day: z.string().date(),
  commands: z.array(demoCommandSchema).max(10000),
});
export type DemoJournal = z.infer<typeof demoJournalSchema>;
