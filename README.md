# Casa de Masajes — Sistema de gestión

Aplicación para gestionar clientes, patologías, tratamientos, agenda de turnos y caja diaria.

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Base de datos:** PostgreSQL
- **Login:** usuario y contraseña (un solo usuario, pensado para uso personal)

## Funcionalidades

- **Clientes:** alta, edición, búsqueda y ficha con patologías e historial de tratamientos.
- **Patologías:** se registran por cliente, con fecha, y quedan visibles en su ficha.
- **Tratamientos y masajes:** catálogo con nombre, descripción, precio y duración.
- **Agenda:** reserva de turnos por día y hora, con estados (pendiente, confirmado, realizado, cancelado).
- **Registro de cobro:** al realizar un tratamiento (desde la agenda) se carga el precio cobrado y la forma de pago, y queda asociado al cliente y al turno.
- **Caja diaria:** por cualquier fecha, muestra el total ingresado, el desglose por tratamiento, el desglose por forma de pago y el detalle de cada movimiento.

## Estructura del proyecto

```
masajes-app/
├── backend/         API en Node.js/Express
│   ├── src/
│   ├── sql/          schema.sql (estructura de la base) y seed.sql (datos de ejemplo)
│   └── Dockerfile
├── frontend/        App en React (Vite)
│   └── Dockerfile
└── docker-compose.yml   levanta base + backend + frontend juntos
```

---

## Opción A — Probarlo en tu computadora (desarrollo local)

### 1. Requisitos
- Node.js 20+
- PostgreSQL 14+ instalado (o usar Docker, ver más abajo)

### 2. Base de datos

Creá la base y el usuario en PostgreSQL, por ejemplo:

```sql
CREATE USER masajes_user WITH PASSWORD 'una_password_segura';
CREATE DATABASE masajes_db OWNER masajes_user;
```

Luego cargá el esquema:

```bash
psql -U masajes_user -d masajes_db -f backend/sql/schema.sql
psql -U masajes_user -d masajes_db -f backend/sql/seed.sql   # opcional, tratamientos de ejemplo
```


### 3. Backend

```bash
cd backend
cp .env.example .env
# Editar .env con los datos reales de conexión y un JWT_SECRET propio
npm install
npm run seed:user -- admin "unaContraseñaSegura" "Nombre de tu señora"
npm run dev
```

Esto deja la API corriendo en `http://localhost:4000`. El comando `seed:user` crea el usuario y contraseña con el que se va a ingresar al sistema (podés correrlo de nuevo para cambiar la contraseña).

### 4. Frontend

```bash
cd frontend
cp .env.example .env
# VITE_API_URL debe apuntar a la URL del backend, ej: http://localhost:4000/api
npm install
npm run dev
```

Abrí `http://localhost:5173` e ingresá con el usuario y contraseña que creaste.

---

## Opción B — Levantar todo junto con Docker (recomendado para probar rápido)

Con Docker y Docker Compose instalados:

```bash
docker compose up --build
```

Esto levanta la base de datos, el backend (puerto 4000) y el frontend (puerto 5173) juntos, ya con el esquema cargado.

Después tenés que crear el usuario de acceso, una sola vez:

```bash
docker compose exec backend node src/scripts/crearUsuario.js admin "unaContraseñaSegura" "Nombre de tu señora"
```

⚠️ Antes de usarlo en serio, cambiá las contraseñas y el `JWT_SECRET` que vienen de ejemplo en `docker-compose.yml`.

---

## Opción C — Ponerlo accesible desde internet (celular + PC)

Como pediste que se pueda usar desde varios dispositivos, la forma más simple es alojar el backend+base de datos en un servidor con IP pública y el frontend como sitio estático. Un camino simple y económico:

1. **Backend + base de datos:** un servicio como Railway, Render o un VPS chico (ej. DigitalOcean, Hetzner) usando el `docker-compose.yml` (podés sacar el servicio `frontend` de ahí y alojarlo aparte). Necesitás configurar:
   - `DATABASE_URL` apuntando a la base Postgres
   - `JWT_SECRET` con un valor largo y aleatorio propio
   - `FRONTEND_URL` con la URL pública del frontend (para que el navegador pueda llamar a la API)

2. **Frontend:** se puede alojar gratis en Vercel, Netlify o Cloudflare Pages. Solo hay que:
   - Configurar la variable de entorno `VITE_API_URL` con la URL pública del backend (ej: `https://tu-backend.up.railway.app/api`)
   - Build command: `npm run build` — output: `dist/`

3. Una vez desplegado, se accede desde el celular o la PC simplemente entrando a la URL del frontend, como cualquier página web. Recomiendo agregarla a la pantalla de inicio del celular para que funcione como una app.

Si querés, en otra conversación te puedo ayudar paso a paso con el despliegue en el proveedor que elijas — decime cuál preferís (Railway, Render, un VPS, etc.) y seguimos desde ahí.

---

## Notas importantes de seguridad

- Cambiá **todas** las contraseñas y el `JWT_SECRET` de ejemplo antes de usar la app con datos reales.
- Como maneja datos de salud (patologías), lo ideal es que el sitio corra siempre bajo **HTTPS** una vez publicado en internet (Vercel/Netlify/Railway lo dan automáticamente).
- Los "borrados" de clientes y tratamientos son bajas lógicas (quedan guardados pero ocultos), para no perder el historial.

## Próximos pasos posibles (no incluidos todavía)

- Recordatorios automáticos de turnos por WhatsApp/SMS.
- Reportes por semana/mes además del cierre diario.
- Carga de fotos o archivos adjuntos en la ficha del cliente.
- Exportar el cierre de caja a Excel/PDF.

Si querés que sume alguna de estas funciones, decime y seguimos iterando.
