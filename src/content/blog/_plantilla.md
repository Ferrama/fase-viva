---
title: "Título de la nota, en una frase que se entienda sola"
description: "Una o dos oraciones para quien busca en Google y para el listado del blog. Decí de qué se trata y para quién es."
pubDate: 2026-12-17
category: instalacion
tags:
  - revisión
draft: true
resumen:
  - "Primer punto clave, concreto y accionable."
  - "Segundo punto: qué conviene mirar o preguntar."
  - "Tercer punto: qué no hacer, o cuándo pedir ayuda."
faq:
  - q: "¿Una pregunta que alguien haría de verdad?"
    a: "Una respuesta clara, en voseo, sin inventar precios ni normas locales. Mínimo un par de oraciones útiles."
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
- `resumen` (o `summary`): lista de 3 a 6 viñetas para la caja «En resumen». Si lo omitís, se usa `description`.
- `faq`: opcional. Si la usás, las preguntas se ven al final como acordeón y también en los datos estructurados. El texto de la respuesta tiene que ser el mismo que querés mostrar.

## Cómo escribir el cuerpo

Usá `##` para cada sección principal (la UI las numera sola: 01, 02…). Preferí párrafos cortos, **negritas en las frases clave**, tablas cuando compares criterios, y callouts así:

> **Ojo:** una advertencia concreta, sin dramatismo inventado.

> **Dato práctico:** un tip que se pueda aplicar hoy.

El cuerpo va en Markdown, en español de la Argentina, con voseo, para cualquier lector de habla hispana. No ancles la nota a una ciudad o a una provincia. No uses «matriculado» ni «habilitado». No menciones nombres personales ni títulos de oficio en el texto. Los enlaces internos llevan barra final, por ejemplo `/blog/que-es-un-disyuntor-diferencial/`.

## Voz de marca

Escribí como **Fase Viva** / el equipo: «en Fase Viva», «recomendamos», «vemos seguido», o tono impersonal con voseo («si querés…», «conviene…»). Evitá la primera persona singular («yo», «soy», «me pasó», «armé», «en mi casa», «mi experiencia»). El sitio y el blog hablan como empresa; la presencia personal queda para las redes.

Después de guardar, `npm run build` regenera la imagen para compartir y el sitemap.
