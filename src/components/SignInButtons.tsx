import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { availableProviders, currentAccount, signIn, signOut, type Account, type Provider } from '@/services/auth';
import { track } from '@/services/analytics';
import { useProgress } from '@/state/store';
import { colors, fonts, radius, size, space } from '@/theme';

/**
 * "Keep my progress": Continue with Apple / Google, or the account you're signed in with.
 * Shows nothing when no provider can work on this phone yet.
 */
export function SignInButtons() {
  const { afterSignIn } = useProgress();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [account, setAccount] = useState<Account | null>(null);
  const [busy, setBusy] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    availableProviders().then(setProviders).catch(() => {});
    currentAccount().then(setAccount).catch(() => {});
  }, []);

  const go = async (pr: Provider) => {
    setError(null);
    setBusy(pr);
    Haptics.selectionAsync().catch(() => {});
    const r = await signIn(pr);
    setBusy(null);
    if (r === 'cancelled') return;
    if (r !== 'ok') return setError(r);
    track('signed_in', { provider: pr });
    await afterSignIn();
    setAccount(await currentAccount());
  };

  if (account) {
    return (
      <View style={s.row}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.label}>Tu progreso está guardado</Text>
          <Text style={s.sub}>{account.email ?? (account.provider === 'apple' ? 'Con tu cuenta de Apple' : 'Con tu cuenta de Google')}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={async () => {
            await signOut();
            setAccount(null);
          }}
          hitSlop={8}
        >
          <Text style={s.link}>Cerrar sesión</Text>
        </Pressable>
      </View>
    );
  }
  if (providers.length === 0) return null;

  return (
    <View style={s.wrap}>
      <Text style={s.sub}>Así no pierdes nada si cambias de móvil.</Text>
      {providers.includes('apple') ? (
        <Pressable accessibilityRole="button" onPress={() => go('apple')} disabled={!!busy} style={[s.btn, s.apple]}>
          {busy === 'apple' ? <ActivityIndicator color="#FFFFFF" /> : <AppleGlyph />}
          <Text style={[s.btnText, { color: '#FFFFFF' }]}>Continuar con Apple</Text>
        </Pressable>
      ) : null}
      {providers.includes('google') ? (
        <Pressable accessibilityRole="button" onPress={() => go('google')} disabled={!!busy} style={[s.btn, s.google]}>
          {busy === 'google' ? <ActivityIndicator color={colors.ink} /> : <GoogleGlyph />}
          <Text style={s.btnText}>Continuar con Google</Text>
        </Pressable>
      ) : null}
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

function AppleGlyph() {
  return (
    <Svg width={18} height={20} viewBox="0 0 17 20">
      <Path
        fill="#FFFFFF"
        d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM11.6 3.1c.7-.9 1.2-2 1.1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.1-.5 2.8-1.4z"
      />
    </Svg>
  );
}
function GoogleGlyph() {
  return (
    <Svg width={18} height={18} viewBox="0 0 48 48">
      <Path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.6 17.6 9.5 24 9.5z" />
      <Path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.2z" />
      <Path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.8-6z" />
      <Path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z" />
    </Svg>
  );
}

const s = StyleSheet.create({
  wrap: { gap: space.sm, paddingVertical: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, height: 50, borderRadius: radius.pill },
  apple: { backgroundColor: '#000000' },
  google: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.creamDeep },
  btnText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  label: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  sub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  link: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink, textDecorationLine: 'underline' },
  error: { fontFamily: fonts.body, fontSize: size.sm, color: '#C62E2E' },
});
