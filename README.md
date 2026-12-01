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
  `netlify/edge-functions/cbg-gate.ts`. El código se guarda en la variable de entorno
  `CBG_ACCESS_CODE` de Netlify, no en este repositorio.
