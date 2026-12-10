/**
 * Privacy policy and terms of use (DRAFT). Written from what the app really does:
 * what it stores on the phone, what it syncs and which services it uses.
 * Fill in OWNER and CONTACT, and have a lawyer review both texts before publishing.
 */
export const OWNER = '[Nombre legal del responsable]';
export const CONTACT = '[email de contacto]';
export const UPDATED = '10 de diciembre de 2026';

export type LegalDoc = { title: string; sections: { h: string; p: string[] }[] };

export const legal: Record<'privacidad' | 'terminos', LegalDoc> = {
  privacidad: {
    title: 'Política de privacidad',
    sections: [
      { h: 'Quién es responsable', p: [`${OWNER} es responsable de los datos de Okio. Para cualquier pregunta o para ejercer tus derechos, escribe a ${CONTACT}.`] },
      {
        h: 'Qué datos guardamos',
        p: [
          'En tu móvil: tu nombre o apodo, tus respuestas del inicio, tu progreso (lecciones, misiones, monedas, racha), cómo te sientes cada día y las notas que escribes. Las notas del día nunca salen de tu móvil.',
          'En nuestro servidor (para que no pierdas tu progreso): un identificador anónimo de cuenta y tu progreso, incluido cómo te sentiste cada día como un número del 1 al 5, sin notas. Si enlazas un email o una cuenta de Apple o Google, también ese email.',
          'Estadísticas de uso: qué pantallas y acciones usas (por ejemplo «lección terminada»), con un identificador anónimo. Nunca lo que escribes. Puedes desactivarlas en Ajustes.',
          'Informes de errores: cuando la app falla, datos técnicos del fallo (modelo de móvil, versión, qué pantalla). Sin datos personales.',
          'Pagos: los gestiona Apple o Google. Nosotros no vemos tu tarjeta; solo sabemos si tienes Okio Plus activo.',
          'Micrófono: solo cuando pulsas el botón de grabar en una lección. La grabación se usa en el momento para comprobar que has hablado y no se guarda ni se envía.',
        ],
      },
      { h: 'Para qué', p: ['Para que la app funcione y guarde tu progreso, para gestionar tu suscripción, para arreglar errores y para entender qué partes ayudan y cuáles no, y así mejorarlas. No vendemos tus datos ni hacemos publicidad personalizada.'] },
      { h: 'Base legal', p: ['Usar la app y gestionar tu suscripción: ejecución del contrato. Errores y seguridad: interés legítimo. Estadísticas de uso: tu consentimiento, que puedes retirar en Ajustes cuando quieras.'] },
      {
        h: 'Con quién los compartimos',
        p: [
          'Solo con proveedores que nos ayudan a que Okio funcione, con contrato de tratamiento de datos: Supabase (base de datos, servidores en la UE), PostHog (estadísticas, servidores en la UE), Sentry (errores), RevenueCat (suscripciones) y Apple o Google (tiendas y pagos).',
          'Si algún proveedor trata datos fuera del Espacio Económico Europeo, lo hace con las garantías que exige el RGPD (cláusulas contractuales tipo).',
        ],
      },
      { h: 'Cuánto tiempo', p: ['Mientras tengas cuenta. Si la borras, eliminamos tus datos del servidor en un plazo máximo de 30 días. Las estadísticas anónimas se guardan como máximo 24 meses.'] },
      {
        h: 'Tus derechos',
        p: [
          'Puedes acceder a tus datos, corregirlos, borrarlos, llevártelos, limitar su uso u oponerte, escribiendo a ' + CONTACT + '. Puedes borrar tu cuenta y todos tus datos desde Ajustes, sin escribir a nadie.',
          'Si crees que no tratamos bien tus datos, puedes reclamar ante la autoridad de protección de datos de tu país (en Bélgica, la Autorité de protection des données / Gegevensbeschermingsautoriteit).',
        ],
      },
      { h: 'Edad', p: ['Okio es para personas de 16 años o más. Si tienes menos, necesitas el permiso de tu madre, padre o tutor.'] },
      { h: 'Cambios', p: [`Si cambiamos esta política te avisaremos en la app. Última actualización: ${UPDATED}.`] },
    ],
  },
  terminos: {
    title: 'Términos de uso',
    sections: [
      { h: 'Qué es Okio', p: [`Okio es una app para practicar habilidades sociales con lecciones cortas y retos de la vida real. La ofrece ${OWNER}. Al usarla aceptas estos términos.`] },
      {
        h: 'Okio no es terapia',
        p: [
          'Okio es una herramienta de aprendizaje y práctica. No es un servicio médico ni psicológico y no sustituye a un profesional. Si lo pasas mal de forma continuada, o tienes ansiedad que te limita mucho, habla con un médico o un psicólogo.',
          'Las misiones son retos sociales sencillos. Hazlas solo si te sientes segura o seguro, y nunca pongas en riesgo tu seguridad ni la de otras personas.',
        ],
      },
      { h: 'Tu cuenta', p: ['Puedes usar Okio sin registrarte; tu progreso se guarda con una cuenta anónima. Eres responsable de lo que hagas con tu cuenta. Puedes borrarla cuando quieras desde Ajustes.'] },
      {
        h: 'Okio Plus y pagos',
        p: [
          'Okio Plus es una suscripción semanal o mensual, o un pago único para siempre. El precio se muestra antes de pagar, en tu moneda.',
          'Las suscripciones se renuevan solas al final de cada periodo, salvo que las canceles al menos 24 horas antes desde los ajustes de tu cuenta de Apple o Google. Si hay periodo de prueba gratis y no cancelas antes de que termine, empieza el cobro.',
          'Los pagos y reembolsos los gestionan Apple o Google según sus normas.',
        ],
      },
      { h: 'Monedas y objetos', p: ['Las monedas y la ropa de Okio son objetos virtuales para usar dentro de la app. No tienen valor en dinero, no se pueden cambiar por dinero ni transferir, y pueden cambiar con las actualizaciones.'] },
      { h: 'Uso correcto', p: ['No uses Okio para molestar, acosar o engañar a nadie, ni intentes romper, copiar o abusar de la app o de sus servidores.'] },
      { h: 'Contenido', p: ['Los textos, dibujos (incluido Okio) y el diseño de la app son nuestros o tenemos permiso para usarlos. Puedes usarlos solo dentro de la app, para ti.'] },
      { h: 'Responsabilidad', p: ['Hacemos lo posible para que Okio funcione bien y esté disponible, pero no podemos garantizar que nunca falle. En la medida en que la ley lo permita, no somos responsables de daños indirectos derivados del uso de la app. Nada de esto limita tus derechos como consumidor.'] },
      { h: 'Cambios y fin', p: ['Podemos actualizar Okio y estos términos; te avisaremos de los cambios importantes. Puedes dejar de usar Okio cuando quieras.'] },
      { h: 'Ley aplicable', p: [`Estos términos se rigen por la ley belga, sin perjuicio de los derechos que te dé la ley de tu país de residencia. Contacto: ${CONTACT}. Última actualización: ${UPDATED}.`] },
    ],
  },
};
