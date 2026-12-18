# Newsletter de Fase Viva

El blog sigue siendo estático. Solo las rutas `/api/newsletter/*` corren en el servidor, en Vercel, para suscribir y dar de baja.

El envío usa [Resend](https://resend.com). El dominio `faseviva.com` y el remitente `Fase Viva <hablemos@faseviva.com>` ya tienen que estar verificados en esa cuenta.

## 1. Crear la lista en Resend

1. Entrá a [resend.com](https://resend.com) con la cuenta de Fase Viva.
2. Abrí **Audience** (o **Segments**, si tu panel ya usa ese nombre).
3. Creá una lista, por ejemplo `Newsletter Fase Viva`.
4. Copiá el identificador. Es un UUID. En este proyecto esa variable se llama `RESEND_AUDIENCE_ID`, aunque Resend ahora hable de segmento: el código acepta los dos.

Si más adelante el panel solo muestra Segments, copiá el ID del segmento del newsletter y cargalo igual en `RESEND_AUDIENCE_ID`.

## 2. API key

1. En Resend, andá a **API Keys**.
2. Creá una clave con permiso de envío y de contactos.
3. Guardala: se muestra una sola vez.

## 3. Variables en Vercel

En el proyecto de Vercel de Fase Viva, abrí **Settings → Environment Variables** y cargá estas dos, en Production, Preview y Development:

| Variable | Para qué sirve |
| --- | --- |
| `RESEND_API_KEY` | Clave de Resend. Sin esto el formulario responde un error claro y no se cae el sitio. |
| `RESEND_AUDIENCE_ID` | ID de la Audience o del Segment donde se guardan los correos. |

Opcional:

| Variable | Para qué sirve |
| --- | --- |
| `NEWSLETTER_SECRET` | Firma los enlaces de baja. Si no está, se deriva de `RESEND_API_KEY`. Conviene definirla y no cambiarla después: si cambia, los enlaces viejos dejan de valer. |

Después de cargarlas, volvé a publicar el sitio.

En local, copiá `.env.example` a `.env` y completá las mismas claves. No subas el `.env`.

## 4. Cómo se suscribe alguien

El formulario está en el inicio, al final de cada nota y en [https://faseviva.com/newsletter](https://faseviva.com/newsletter). Esa última URL sirve para la bio de Instagram y de YouTube.

Al suscribirse:

1. Se valida el correo.
2. Si el campo trampa `website` viene completo, se responde OK y no se guarda nada.
3. El contacto se crea o se reactiva en Resend.
4. Sale un correo de bienvenida desde `Fase Viva <hablemos@faseviva.com>`.
5. Ese correo trae un enlace de baja firmado: `/api/newsletter/unsubscribe?email=...&token=...`.

Si el correo ya estaba en la lista, el sitio lo dice con amabilidad y no lo trata como un error.

## 5. Escribir una edición

1. Copiá `src/content/newsletter/_plantilla.md` a un archivo nuevo, por ejemplo `src/content/newsletter/edicion-01.md`.
2. Completá `subject`, `previewText` y `date`.
3. Escribí el cuerpo en Markdown, con voseo.

Esos archivos no se publican como páginas del blog. Solo los lee el script de envío.

## 6. Enviar una edición

Desde la raíz del repo, con el `.env` completo:

```bash
# Arma el HTML y lo deja en newsletter-preview.html, sin enviar nada
npm run newsletter:send -- --file src/content/newsletter/edicion-01.md --dry-run

# Manda una sola prueba
npm run newsletter:send -- --file src/content/newsletter/edicion-01.md --test-email hablemos@faseviva.com

# Manda a todos los contactos activos
npm run newsletter:send -- --file src/content/newsletter/edicion-01.md --send
```

`--dry-run` sirve para revisar el diseño: verde `#1B423C`, dorado `#C3A063`, crema `#FEFAF1`, y el pie con la baja.

`--send` lista los contactos activos de `RESEND_AUDIENCE_ID` y:

- si hay pocos, envía por lotes con un enlace de baja firmado para cada persona;
- si hay más de 100, intenta primero un Broadcast de Resend, que es lo que mejor entra en el plan gratuito de marketing;
- respeta pausas entre lotes y corta si Resend avisa que se alcanzó la cuota diaria o mensual.

Al final imprime cuántos salieron y cuántos fallaron.

El plan gratuito de Resend, además, limita el correo transaccional (incluye la bienvenida) a 100 por día y 3.000 por mes. Si un día hay muchas altas, algunas bienvenidas pueden esperar al día siguiente: la suscripción igual queda guardada.

## 7. Publicar

El build sigue siendo:

```bash
npm run build
```

En Vercel, el comando de build es `npm run build`. Las páginas del blog salen estáticas. Las funciones de `/api/newsletter/subscribe` y `/api/newsletter/unsubscribe` se publican solas gracias al adaptador `@astrojs/vercel`.

Sin las variables de entorno, el sitio se ve igual. El formulario responde que el newsletter todavía no está configurado.
