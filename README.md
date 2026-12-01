# RUBIOCLOTET · AI Solutions — landing de propuesta

Landing estática publicada en https://aisolutions.rubioclotet.com mediante Netlify.
Cada cambio que se sube a la rama `main` se publica automáticamente.

## Estructura

- `index.html` — la página completa (HTML, CSS y JS en un solo archivo).
- `img/` — capturas del prototipo, logotipos y portadas de los vídeos.
- `videos/` — los tres vídeos de los perfiles (comercial, cliente y administrador).
- `robots.txt` y `netlify.toml` — evitan que los buscadores indexen la propuesta.

## Páginas

- `/` — presentación de RUBIOCLOTET · AI Solutions y proyectos.
- `/cbg/` — propuesta SAPORITA (CBG). Protegida con código de acceso mediante
  `netlify/edge-functions/private-gate.ts`. El código se guarda en la variable de entorno
  `CBG_ACCESS_CODE` de Netlify, no en este repositorio.

## Footer común

El footer (cierre «Frente a grandes retos…», contacto, tarjeta de partners de Timbal AI
y formulario «Explícanos tu reto») es el mismo en todas las páginas. Se edita solo en
`partials/footer.html` y se copia a cada página con:

    python3 scripts/sync-footer.py

Cada página nueva debe incluir los marcadores `<!-- SITE-FOOTER:START -->` y
`<!-- SITE-FOOTER:END -->` antes de su `<script>`.

## Propuestas privadas

Todas pasan por `netlify/edge-functions/private-gate.ts`, cada una con su código en una variable de entorno de Netlify:

| Ruta | Propuesta | Variable |
| --- | --- | --- |
| `/cbg/` | SAPORITA (CBG) | `CBG_ACCESS_CODE` |
| `/osonaevents/` | Osona Events (Osona Turisme), en catalán | `OSONA_ACCESS_CODE` |
| `/capturai/` | Captur.AI (producto propio) | `CAPTURAI_ACCESS_CODE` |

Para añadir una nueva: crear la carpeta con su `index.html` (con los marcadores del footer común),
añadir una entrada en `GATES` y su ruta en `config.path`, y crear la variable de entorno en Netlify.
