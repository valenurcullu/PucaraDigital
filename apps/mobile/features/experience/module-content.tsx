import {
  Benefits,
  Events,
  Buffet,
  CommunityNoticeList,
} from '../community/community-ui';
import { Ledger, accountHref } from '../account/account-ui';
import { DemoCaption } from './identity-ui';
import { Redirect } from 'expo-router';
import type { MemberExperience, ModuleId } from '@pucara/shared';
import { moduleHref } from './navigation';

export function ModuleContent({
  id,
  data,
}: {
  id: ModuleId;
  data: MemberExperience;
}) {
  switch (id) {
    case 'reservas':
      return <Redirect href="/club/reservas" />;
    case 'padel':
      return <Redirect href="/club/padel" />;
    case 'quinchos':
      return <Redirect href="/club/quinchos" />;
    case 'yoga':
    case 'funcional':
      return (
        <Redirect
          href={{ pathname: '/club/actividades', params: { activity: id } }}
        />
      );
    case 'rugby':
    case 'hockey':
      return <Redirect href={moduleHref(id)} />;
    case 'gimnasio':
      return <Redirect href="/club/gimnasio" />;
    case 'novedades':
      return <CommunityNoticeList data={data} />;
    case 'cuenta-corriente':
      return (
        <>
          <Ledger data={data} />
          <DemoCaption>Importes de ejemplo.</DemoCaption>
        </>
      );
    case 'familia':
    case 'perfil':
      return <Redirect href={accountHref(id)} />;
    case 'eventos':
      return <Events data={data} />;
    case 'buffet':
      return <Buffet data={data} />;
    case 'beneficios':
      return <Benefits data={data} />;
    case 'preferencias':
    case 'soporte':
      return <Redirect href={accountHref(id)} />;
  }
}
