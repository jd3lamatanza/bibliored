# BiblioRed

Aplicación para la gestión de bibliotecas escolares. Incluye acceso con usuario y contraseña mediante Supabase Auth, recuperación por correo y el módulo administrativo Sistema Educativo.

La identidad visual utiliza una paleta inspirada en las islas Malvinas y el lema «Con el corazón mirando al sur». La portada adapta la imagen de fondo a la pantalla y respeta la preferencia del dispositivo de reducir movimiento.

## Desarrollo

Requiere Node.js 24 y npm.

```sh
npm ci
npm run dev
```

Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` en `.env.local`. Estas variables son públicas y se incluyen en el código del navegador; nunca pongas ahí claves privilegiadas. La contraseña administrativa inicial se guarda únicamente en `.local/`, que está excluido de Git.

Para comprobar la versión de producción:

```sh
npm run build
npm run preview
```

La aplicación se publica bajo `/bibliored/` en GitHub Pages. El flujo de `.github/workflows/deploy.yml` compila y despliega los cambios enviados a `main`; la fuente de publicación de Pages debe ser **GitHub Actions**. Las dos variables públicas de Vite deben configurarse como variables del repositorio en GitHub Actions.

La identidad y el asistente de credenciales de Git se configuran localmente en `.git/config`, sin modificar la configuración global. La autenticación se realiza mediante GitHub CLI; no se guardan tokens en el repositorio. Los archivos `.env` se excluyen de Git.

## Seguridad y alcance

El registro público está deshabilitado. La función `login` resuelve el usuario en el servidor y no expone el correo de recuperación; Supabase Auth valida la contraseña. Las tablas de perfiles y límites de intentos están en un esquema privado, y la función SQL solo puede ejecutarse con el rol de servicio. El proveedor de Supabase también aplica sus propios límites; las solicitudes a Auth desde la función comparten su dirección de salida.

La jerarquía prevista es regional → distrital → areal → escolar → bibliotecario. Por ahora, el módulo Sistema Educativo permite a administradores crear y editar regiones, distritales y áreas, bloquearlas, archivarlas y reactivarlas. Código y número son obligatorios y únicos dentro de cada nivel; regiones y distritales también requieren un correo único. Código y correo se comparan sin distinguir mayúsculas. Las áreas no tienen correo. Los estados son excluyentes.

Cada distrital pertenece obligatoriamente a una región y cada área a una distrital. Solo pueden crearse o reasignarse registros a su nivel superior activo. Bloquear o archivar una región o distrital conserva los registros ya asignados y permite seguir editándolos; no cambia su estado. La base de datos limita estas operaciones al rol admin mediante RLS.

Las listas se pueden filtrar por estado y buscar por nombre, código o número; las de regiones y distritales también por correo. Se muestran diez registros por página; las acciones de cada registro están en su menú de tres puntos.

El acceso a la página no sustituye la autorización del servidor. Antes de incorporar otros módulos se deben definir los alcances territoriales y aplicar políticas RLS específicas. El código publicado es público: nunca se deben colocar contraseñas ni claves privilegiadas en el cliente.

Las migraciones están en `supabase/migrations/` y la función de acceso en `supabase/functions/login/`. El envío de correos depende de la configuración de correo de Supabase; para producción configura un proveedor SMTP propio y comprueba la entrega de recuperación.
