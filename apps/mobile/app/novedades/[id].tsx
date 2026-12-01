import { useLocalSearchParams } from 'expo-router';
import { ExperienceScreen, NavRow } from '../../components/member-ui';
import { moduleHref } from '../../features/experience/navigation';
import { NoticeDetail } from '../../features/community/community-ui';
export default function NoticeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <ExperienceScreen>
      {(data) => (
        <>
          <NoticeDetail data={data} id={id} />
          <NavRow title="Todas las novedades" href={moduleHref('novedades')} />
        </>
      )}
    </ExperienceScreen>
  );
}
