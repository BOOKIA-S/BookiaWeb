# Publicar la web gratis (Vercel)

La web se sirve desde Vercel (plan Hobby, gratis) y la API corre en Render (ver `docs/DEPLOY_FREE.md` de [BookiaAPI](https://github.com/BOOKIA-S/BookiaAPI)). Primero publica la API.

## Cómo funciona

`vercel.json` hace dos cosas:

- Reenvía `/api/*` a la API en Render. La web llama a `/api` en su propio dominio, así que el navegador no hace peticiones cruzadas: no hay problemas de CORS y la cookie de sesión (`SameSite=Strict`) se guarda normal.
- Manda cualquier otra ruta a `index.html`, para que funcionen las rutas de React (`/libros/...`, `/admin/login`) al recargar.

Por eso **`VITE_API_URL` se deja vacía** en Vercel.

## Pasos

1. Si Render le dio a la API una URL distinta de `https://bookia-api-j2yr.onrender.com`, cambia esa URL en `vercel.json` (una línea) y súbela a `main`.
2. Entra a https://vercel.com con tu cuenta de GitHub, **Add New > Project** y elige `BOOKIA-S/BookiaWeb`. Vercel detecta Vite; no cambies nada y dale **Deploy**.
3. Copia la URL que te da (por ejemplo `https://bookia-web.vercel.app`) y ponla en `CLIENT_URL` del servicio de Render (sin `/` al final). Render se redespliega solo.
4. Prueba `https://<tu-web>.vercel.app/api/health` (debe responder `{"status":"ok"}`), busca un libro y entra a `/admin/login`.

Cada push a `main` publica otra vez; los Pull Requests reciben una URL de vista previa.

> Si la primera carga tarda, es la API despertando en Render (se duerme tras 15 minutos sin tráfico).

## Instalar la web como app (PWA)

La web trae `manifest.webmanifest`, iconos en `public/icons/` y un service worker mínimo (`public/sw.js`) que solo guarda la carcasa de la app; nunca guarda llamadas a `/api`, así que precios y existencias siempre vienen de la API.

- **iPhone (Safari):** abre la URL de Vercel, toca **Compartir** y luego **Añadir a pantalla de inicio**. Aparece el icono de BOOKIA y abre a pantalla completa.
- **Android (Chrome):** abre la URL y toca **Instalar app** (o menú ⋮ > **Añadir a pantalla de inicio**).
