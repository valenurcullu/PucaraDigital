import { accountHref } from '../../../features/account/account-ui';
import { moduleHref } from '../../../features/experience/navigation';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ExperienceScreen, NavRow } from '../../../components/member-ui';
import {
  BenefitDetail,
  EventDetail,
} from '../../../features/community/community-ui';
import { FeeDetail, ReceiptDetail } from '../../../features/account/fee-detail';
import { Label } from '../../../components/handoff-ui';
const titles = {
  beneficio: 'Beneficio',
  evento: 'Evento',
  cuota: 'Cuota',
  comprobante: 'Comprobante ilustrativo',
};
export default function DetailScreen() {
  const { kind, id } = useLocalSearchParams<{ kind: string; id: string }>();
  return (
    <ExperienceScreen>
      {(data) => (
        <>
          <Stack.Screen
            options={{
              title: Object.hasOwn(titles, kind)
                ? titles[kind as keyof typeof titles]
                : 'Detalle',
            }}
          />
          {kind === 'beneficio' ? (
            <BenefitDetail key={id} data={data} id={id} />
          ) : kind === 'evento' ? (
            <EventDetail key={id} data={data} id={id} />
          ) : kind === 'cuota' ? (
            <FeeDetail key={id} data={data} id={id} />
          ) : kind === 'comprobante' ? (
            <ReceiptDetail key={id} data={data} id={id} />
          ) : (
            <>
              <Label>Detalle no encontrado.</Label>
              <NavRow title="Volver a Club" href="/club" />
            </>
          )}
          {(kind === 'beneficio' ||
            kind === 'evento' ||
            kind === 'cuota' ||
            kind === 'comprobante') && (
            <NavRow
              title={
                kind === 'beneficio'
                  ? 'Todos los beneficios'
                  : kind === 'evento'
                    ? 'Todos los eventos'
                    : 'Cuenta corriente'
              }
              href={
                kind === 'beneficio'
                  ? moduleHref('beneficios')
                  : kind === 'evento'
                    ? moduleHref('eventos')
                    : accountHref('cuenta-corriente')
              }
            />
          )}
        </>
      )}
    </ExperienceScreen>
  );
}
