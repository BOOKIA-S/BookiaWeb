# BOOKIA Web

Aplicación web de BOOKIA: muestra qué establecimientos de Huauchinango, Puebla venden cada libro, a qué precio y cuántos ejemplares tienen, y permite apartarlo.

Es solo el cliente. Toda la información viene de la API de BOOKIA, que vive en su propio repositorio: [BOOKIA-S/BookiaAPI](https://github.com/BOOKIA-S/BookiaAPI). El contrato de la API (rutas, campos, errores) está en su `API_CONTRACT.md`.

## Stack

React 18 + Vite, React Router, Tailwind CSS. Calidad: ESLint + Prettier, Vitest + Testing Library con cobertura mínima de 70 % en `services/`, `hooks/` y `context/`.

## Cómo correrla en local

Primero levanta la API (ver el README de [BookiaAPI](https://github.com/BOOKIA-S/BookiaAPI)); debe responder en `http://localhost:4000/api/health`. Después:

```bash
npm install
npm run dev        # app en http://localhost:5173
```

En desarrollo, Vite redirige `/api` a `http://localhost:4000` (ver `vite.config.js`), así que no hace falta configurar nada. Para apuntar a otra API (por ejemplo en producción), copia `.env.example` a `.env` y pon `VITE_API_URL`, y agrega el origen de la web a `CLIENT_URL` en la API para que CORS la acepte.

El panel de administración está en `/admin/login`; entra con el `ADMIN_EMAIL` y `ADMIN_PASSWORD` del `.env` de la API.

## Pruebas

```bash
npm run lint && npm test && npm run build
```

## Historial

Este repo nació de la carpeta `frontend/` del monorepo [BOOKIA-S/Bookia](https://github.com/BOOKIA-S/Bookia), separada con `git filter-repo` conservando todos sus commits. Los números de PR (#1 a #21) que aparecen en los mensajes de merge se refieren a ese repo.
