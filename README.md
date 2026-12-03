# TimeMetrics

Versión: **Workspace**.

Producción: https://timemetrics-fvm.pages.dev/

Los archivos publicados están en `site/`. No requieren compilación. Para Cloudflare Pages, usar `site` como directorio de salida.

Despliegue directo de un proyecto existente (requiere autorización de Cloudflare):

```sh
npx wrangler pages deploy site --project-name=timemetrics-fvm
```

Conservar URL, rutas, sitemap, ads.txt, robots.txt y metadatos de Search Console para no interrumpir el posicionamiento.

GitHub Actions: `.github/workflows/deploy.yml` valida los archivos y publica en el proyecto existente cuando se configuran los secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`. Nunca guardar el token en el código.
