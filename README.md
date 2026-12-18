# Fase Viva

Blog de Fase Viva, marca de electricidad, domótica y Home Assistant de Felipe Machado. Las páginas se publican estáticas. El newsletter usa dos rutas de servidor en Vercel. Las páginas de obra quedan como un avance, sin datos de contacto inventados.

El sitio está en español de la Argentina, con Astro, Markdown y MDX.

## Requisitos

Node.js 22 o más nuevo.

```bash
npm install
npm run dev
```

El sitio de desarrollo queda en `http://127.0.0.1:4321/`.

## Cómo agregar una nota

1. Copiá `src/content/blog/_plantilla.md` a un archivo nuevo. El nombre es la URL: `mi-nota.md` se publica en `/blog/mi-nota/`. No uses `_` al principio, ni los nombres `categoria` o `etiqueta`.
2. Completá el frontmatter. `draft: true` la deja afuera del sitio construido.
3. Escribí el cuerpo en Markdown, con voseo. El título de la página ya es el `title`: en el cuerpo empezá con `##`.
4. Construí de nuevo. El build genera la imagen para compartir, el sitemap y el RSS.

```yaml
---
title: "Cómo elegir el tablero eléctrico de tu casa"
description: "Entre 40 y 180 caracteres. Sale en Google y en el listado."
pubDate: 2026-12-17
category: tableros
tags:
  - tablero
  - circuitos
draft: false
---
```

Categorías actuales: `instalacion`, `seguridad`, `tableros`, `domotica`, `normativa`. Para sumar una, agregala en `src/config/site.ts` y en el enum de `src/content.config.ts`.

Las etiquetas se escriben como se leen (`disyuntor`, `tablero`). La URL se arma sola.

También podés usar `.mdx` si la nota necesita un componente. Para una guía de texto alcanza el Markdown.

## URL del sitio

Canónicos, sitemap, RSS y Open Graph usan la URL pública. El valor por defecto es `https://faseviva.com`.

Para otra URL, en la construcción:

```bash
SITE_URL=https://faseviva.com npm run build
```

También podés copiar `.env.example` a `.env`. No subas el `.env`.

Dejá `SITE_URL` en `https://faseviva.com` y volvé a publicar si construís el sitio en otro lado, así Google ve una sola dirección.

## Contacto

El correo y las redes viven en `src/config/site.ts`. El correo es `hablemos@faseviva.com`. Instagram es `@faseviva.ok` y YouTube es `@fasevivaok`. Teléfono, WhatsApp y calle siguen en el objeto `contact`: vacío significa que la página no muestra ese canal. No completes datos de mentira.

## Marca

Los SVG originales están en `public/brand/`:

- `logo-crema.svg`, `logo-transparente.svg`, `logo-fondo-oscuro.svg`
- `logo-verde.svg`, `logo-dorado.svg`
- `icono.svg`
- `avatar.svg` (favicon y marca cuadrada)

Colores: verde `#1B423C`, dorado `#C3A063`, crema `#FEFAF1`.

## Comandos

```bash
npm run dev       # desarrollo
npm run build     # imágenes OG + sitio estático en dist/
npm run preview   # sirve dist/
npm run check     # tipos
npm run verify    # revisa SEO del build: notas, sitemap, RSS, robots
```

El comando de build es `npm run build`. Las páginas salen estáticas. El newsletter necesita el adaptador de Vercel y las variables de `NEWSLETTER.md`.

Para enviar una edición: `npm run newsletter:send -- --file src/content/newsletter/edicion-01.md --dry-run`.

## Dominio propio

1. Publicá el sitio y elegí que sea público, para que pueda leerlo cualquiera y lo pueda indexar un buscador.
2. En la ficha de publicación, abrí el dominio y escribí `faseviva.com`. Si también querés `www.faseviva.com` o `faseviva.com.ar`, cargalos como nombres aparte: cada uno tiene su registro DNS y su certificado.
3. El panel te muestra el registro (en general un CNAME o un A). Copialo tal cual en el DNS de quien administra ese dominio. `faseviva.com` está en el registrador donde lo compraste; `faseviva.com.ar`, si existe, suele estar en NIC Argentina.
4. Esperá a que resuelva y a que el certificado quede emitido. Mientras tanto el navegador puede marcar la conexión como insegura.
5. La dirección canónica es `https://faseviva.com`. Redirigí `www.faseviva.com` y, si lo usás, `faseviva.com.ar` hacia esa. La redirección se hace en el DNS o en el hosting, no hace falta duplicar el contenido.
6. Si construís para otra URL pública, reconstruí con `SITE_URL` apuntando a ella.

El sitio está pensado para Vercel: las páginas estáticas y las funciones del newsletter salen del mismo build. Si publicás solo archivos estáticos en otro hosting, el blog se ve, pero el formulario de suscripción no puede guardar correos.
