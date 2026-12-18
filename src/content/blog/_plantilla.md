---
title: "Título de la nota, en una frase que se entienda sola"
description: "Una o dos oraciones para quien busca en Google y para el listado del blog. Decí de qué se trata y para quién es."
pubDate: 2026-12-17
category: instalacion
tags:
  - revisión
draft: true
---

Esta plantilla no se publica: el nombre del archivo empieza con `_` y además está marcada como borrador.

Copiala a un archivo nuevo, sin el guion bajo, y completá:

- `title`: el título visible. No lo repitas como `#` en el cuerpo: la página ya pone el h1.
- `description`: entre 40 y 180 caracteres. Sale en Google, en el RSS y en la tarjeta para compartir.
- `pubDate`: una fecha sola, `2026-12-17`.
- `updatedDate`: opcional, el día en que la revisaste.
- `category`: `instalacion`, `seguridad`, `tableros`, `domotica` o `normativa`. Si necesitás otra, agregala en `src/config/site.ts` y en `src/content.config.ts`.
- `tags`: palabras cortas, con tildes si corresponden. La URL de la etiqueta se arma sola.
- `draft`: `true` mientras no quieras publicarla. En el sitio construido, los borradores no salen.
- `faq`: opcional. Si la usás, las preguntas se ven al final de la nota y también en los datos estructurados. El texto de la respuesta tiene que ser el mismo que querés mostrar.

El cuerpo va en Markdown, en español de la Argentina, con voseo, para cualquier lector de habla hispana. No ancles la nota a una ciudad o a una provincia. Los enlaces internos llevan barra final, por ejemplo `/blog/que-es-un-disyuntor-diferencial/`.

Después de guardar, `npm run build` regenera la imagen para compartir y el sitemap.
