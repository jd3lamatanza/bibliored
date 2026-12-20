# BiblioRed

Prototipo del panel de inicio para la gestión de bibliotecas escolares. Todos los datos son ejemplos; los módulos, el acceso de usuarios y las notificaciones todavía no están implementados.

## Desarrollo

Requiere Node.js 24 y npm.

```sh
npm ci
npm run dev
```

Para comprobar la versión de producción:

```sh
npm run build
npm run preview
```

La aplicación se publica bajo `/bibliored/` en GitHub Pages. El flujo de `.github/workflows/deploy.yml` compila y despliega los cambios enviados a `main`; la fuente de publicación de Pages debe ser **GitHub Actions**.

La identidad y el asistente de credenciales de Git se configuran localmente en `.git/config`, sin modificar la configuración global. La autenticación se realiza mediante GitHub CLI; no se guardan tokens en el repositorio. Los archivos `.env` se excluyen de Git.

## Seguridad y alcance

Este prototipo no tiene autenticación, permisos, base de datos ni datos reales. El código publicado en GitHub Pages es público: nunca se deben colocar secretos en el cliente. La futura integración con Supabase deberá aplicar autorización y aislamiento de datos en el servidor mediante políticas de acceso, además de configurar autenticación y permisos antes de usar información real.
