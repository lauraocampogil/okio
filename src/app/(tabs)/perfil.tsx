import { ComingSoon } from '@/components/ComingSoon';

export default function ProfileScreen() {
  return (
    <ComingSoon
      title="Tu perfil"
      line="Tu estilo, tus amigos y tu progreso. Okio promete no mirar. Mucho."
      image={require('../../../assets/okio/mic.png')}
    />
  );
}
