# Lanzar Okio

Todo lo que hace falta para pasar del prototipo a la App Store y Google Play: cuentas, pagos, datos, métricas, textos legales y cómo aguanta mucha gente a la vez.

El código ya está preparado. Cada servicio se activa solo cuando pones su clave en `.env`. Sin claves, la app funciona igual que ahora: todo se queda en el móvil.

---

## 1. Cuentas que hay que crear

| Servicio | Para qué | Precio para empezar |
| --- | --- | --- |
| Apple Developer | Publicar en la App Store | 99 $/año |
| Google Play Console | Publicar en Google Play | 25 $ una vez |
| Supabase (región UE, Frankfurt) | Cuentas y progreso guardado | Gratis; Pro 25 $/mes al crecer |
| RevenueCat | Suscripciones, pruebas gratis, renovaciones y bajas | Gratis hasta 2.500 $/mes de ingresos |
| PostHog (EU Cloud) | Descargas, embudo, retención | Gratis hasta 1 M eventos/mes |
| Sentry | Errores y cierres de la app | Gratis para empezar |

Copia `.env.example` a `.env` y rellena las claves. `.env` no se sube a GitHub.

## 2. Base de datos (Supabase)

1. Crea el proyecto en la región UE.
2. Authentication > Providers: activa **Anonymous sign-ins**. Así cada persona tiene cuenta desde el primer segundo, sin formulario de registro.
3. Aplica el esquema:
   ```bash
   npx supabase link --project-ref <tu-proyecto>
   npx supabase db push
   ```
   Crea `progress`, `subscriptions`, `subscription_events`, la función `delete_me` (borrar cuenta) y las vistas de métricas. Todas las tablas tienen Row Level Security: cada persona solo ve sus filas.
4. Despliega el webhook de pagos:
   ```bash
   npx supabase secrets set REVENUECAT_WEBHOOK_AUTH=<texto-largo-aleatorio>
   npx supabase functions deploy revenuecat-webhook --no-verify-jwt
   ```

## 3. Pagos (App Store, Google Play y RevenueCat)

1. En App Store Connect y Play Console crea tres productos:
   - `okio_plus_weekly`: semanal, con 3 días de prueba gratis.
   - `okio_plus_monthly`: mensual.
   - `okio_plus_lifetime`: pago único (no consumible).
2. En RevenueCat:
   - Crea el entitlement **plus** y asígnale los tres productos.
   - Crea una offering *default* con los paquetes `$rc_weekly`, `$rc_monthly` y `$rc_lifetime`.
   - En Integrations > Webhooks, pon la URL `https://<proyecto>.supabase.co/functions/v1/revenuecat-webhook` y como cabecera Authorization el mismo texto aleatorio del paso 2.4.
3. Los precios del paywall se leen de la tienda, en la moneda de cada persona. Los de `Paywall.tsx` solo se ven en el prototipo.
4. Las compras reales necesitan un *development build*; en Expo Go RevenueCat funciona en modo de prueba:
   ```bash
   npx eas-cli@latest build --profile development --platform ios
   ```

## 4. Métricas: dónde se ve cada cosa

| Pregunta | Dónde |
| --- | --- |
| ¿Cuántas descargas? | App Store Connect > Analytics y Play Console > Estadísticas (es la cifra oficial). En PostHog, el evento `app_open` de la primera vez. |
| ¿Cuántos se han registrado? | Supabase: vista `metrics_signups` (cuentas nuevas al día) y `metrics_onboarded` (terminaron el inicio). |
| ¿Dónde se van en el inicio? | PostHog > Funnels: `onboarding_step` (por paso) → `onboarding_done` → `paywall_view` → `trial_start`. |
| ¿Cuántos han pagado? | RevenueCat > Overview (MRR, pruebas activas, suscriptores). Supabase: `metrics_revenue` (pruebas, compras, renovaciones e ingresos por día) y `metrics_subscribers_now`. |
| ¿Cuántos se han dado de baja? | RevenueCat > Charts > Churn. Supabase: columnas `cancellations` y `expirations` de `metrics_revenue`. |
| ¿Vuelven al día siguiente? | PostHog > Retention con `app_open`. |
| ¿Qué lecciones abandonan? | PostHog: `lesson_start` frente a `lesson_done` y `lesson_quit`, por lección. |
| ¿Falla algo? | Sentry > Issues, con alertas por email. |

Eventos que envía la app: `app_open`, `onboarding_step`, `onboarding_done`, `paywall_view`, `paywall_plan`, `paywall_skip`, `trial_start`, `purchase`, `purchase_restored`, `lesson_start`, `lesson_done`, `lesson_quit`, `mission_done`, `dare_done`, `chest_open`, `outfit_buy`, `okio_care` y `account_deleted`. Nunca se envía nada de lo que la persona escribe.

Si quieres, se puede hacer después un panel propio con estas cifras en una sola pantalla.

## 5. Mucha gente a la vez sin que se caiga

La app está hecha para que el servidor no sea un punto de fallo:

- **El móvil manda.** Lecciones, mundos, dibujos y textos van dentro de la app. Abrir una lección no pide nada al servidor, así que con 100 o con 1.000.000 de personas va igual de rápida.
- **El servidor solo guarda una copia.** El progreso se sube como una fila por persona, como mucho una vez cada 15 segundos y solo mientras se usa la app. Si el servidor tarda o está caído, la app sigue funcionando, guarda en local y reintenta más tarde (5 s, 10 s, 20 s… hasta 5 min).
- **Sin llamadas que bloqueen.** Ninguna pantalla espera a la red. Pagos y analítica fallan en silencio sin romper nada.
- **Si una pantalla falla**, sale el mensaje «Me he hecho bola» con un botón para volver a intentarlo (no una pantalla en blanco), y Sentry recibe el error.
- **Cálculo rápido.** 100.000 personas usando la app a la vez son, como mucho, unas 6.700 escrituras pequeñas por segundo. En la práctica muchas menos, porque solo se escribe cuando algo cambia. Eso entra en un plan Pro de Supabase. Para millones, se sube de plan; el código no cambia.
- **Antes de lanzar:** activa Point-in-Time Recovery (copias de seguridad) en Supabase y alertas en Sentry, y haz una prueba de carga del endpoint de `progress`, por ejemplo con k6.

## 6. Legal y tiendas

- `src/data/legal.ts` contiene la **política de privacidad** y los **términos de uso** (borradores), visibles en la app desde Ajustes y desde el paywall.
  - Rellena `OWNER` (nombre legal) y `CONTACT` (email).
  - **Que los revise un abogado antes de publicar.**
  - Apple y Google piden también una URL pública de la política de privacidad: publica el mismo texto en una página web.
- **Borrar la cuenta** desde la app ya existe (Ajustes > Borrar mi cuenta y mis datos). Apple lo exige.
- **Estadísticas:** se pueden desactivar en Ajustes. Para la UE, confirma con el abogado si hace falta pedir permiso explícito la primera vez.
- **Paywall:** muestra el precio, cuándo se cobra, que se renueva solo y cómo cancelar, como piden Apple y Google.
- **Edad:** la política dice 16+. En las tiendas, elige la clasificación por edades correspondiente.
- **Okio no es terapia:** está en los términos. Conviene repetirlo en la ficha de la tienda.

## 7. Aún por hacer antes de publicar

- Notificaciones del recordatorio diario y de racha con `expo-notifications`. Los ajustes ya existen, pero todavía no envían nada.
- Enlazar email o Apple/Google a la cuenta anónima («Guardar mi progreso» en Ajustes).
- Lecciones de los mundos 2 a 6 (ahora solo se puede jugar la sabana).
- Idiomas inglés, francés y neerlandés.
- Iconos de la app, capturas y textos de la ficha de las tiendas.

## Conversation practice with AI (supabase/functions/practice)

Without this, the practice conversations use the built-in simulator (works offline).
To switch on the real AI character and coach:

1. Create an Anthropic API key (console.anthropic.com).
2. `supabase secrets set ANTHROPIC_API_KEY=sk-ant-...` (optional: `PRACTICE_MODEL=claude-haiku-5-5`).
3. `supabase functions deploy practice`
4. Make sure `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set in the app. The app calls the function with the user's (anonymous) session; the key stays on the server.

Cost control: each turn is one short call to a small model (~600 tokens). Consider a daily limit per user before launch.
