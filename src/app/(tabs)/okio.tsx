import { ComingSoon } from '@/components/ComingSoon';

export default function OkioScreen() {
  return (
    <ComingSoon
      title="La casa de Okio"
      line="Aquí vivirá Okio con su armario y su ánimo. De momento está enrollado en el sofá."
      image={require('../../../assets/okio/ball.png')}
    />
  );
}
