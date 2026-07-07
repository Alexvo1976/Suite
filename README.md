# SkyBox Share MERN — Español

Aplicación MERN completa para administrar un sky box compartido en el estadio.

Incluye:

- 9 asientos
- 2 parqueaderos
- 4 socios con distinta cantidad de asientos asignados
- Calendario de partidos
- Liberación de asientos/parqueaderos cuando un socio no puede asistir
- Reclamo de recursos disponibles por otros socios
- Creación manual de partidos por administrador
- Importación manual del calendario Liga de Quito 2026
- Importación/sincronización desde API-Football, si tu plan tiene acceso a la temporada solicitada

## Propiedad inicial cargada

| Socio | Correo | Contraseña | Asientos |
|---|---|---|---|
| Alex Villavicencio | alex@skybox.com | Password123! | S1, S2 |
| María Socia | maria@skybox.com | Password123! | S3, S4, S5 |
| Juan Socio | juan@skybox.com | Password123! | S6, S7 |
| Sofía Socia | sofia@skybox.com | Password123! | S8, S9 |

Parqueaderos iniciales:

- P1: Alex Villavicencio
- P2: María Socia

Puedes cambiar estas asignaciones en:

```bash
server/src/seed.js
```

## Requisitos

- Node.js 20+
- MongoDB local o MongoDB Atlas
- MongoDB Compass opcional para ver la base visualmente
- Clave de API-Football/API-SPORTS solo si quieres importar partidos automáticamente

## Instalación local

```bash
cd skybox-share-mern
npm run install-all
```

Crea el archivo `.env` del servidor:

```bash
cp server/.env.example server/.env
```

Conexión local por defecto a MongoDB:

```env
MONGO_URI=mongodb://127.0.0.1:27017/skybox_share
JWT_SECRET=change_this_secret_in_production
PORT=5001
CLIENT_ORIGIN=http://localhost:5173
```

Configuración opcional de API-Football:

```env
API_FOOTBALL_KEY=your_api_football_key_here
LIGA_TEAM_ID=1158
LIGA_SEASON=2026
LIGA_NEXT_MATCHES=30
LIGA_TEAM_ALIASES=LDU Quito,Liga de Quito,LDU de Quito,Liga Deportiva Universitaria
```

## Cómo encontrar el ID de Liga de Quito

Después de agregar `API_FOOTBALL_KEY`, inicia sesión como administrador y abre el panel **Importar partidos de Liga**.

También puedes llamar este endpoint del backend:

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_JWT" \
  "http://localhost:5001/api/matches/external/team-search?search=LDU%20de%20Quito"
```

El ID correcto encontrado para el equipo principal es:

```text
1158 = LDU de Quito
```

No uses `18370`, porque corresponde al equipo sub-20.

## Cargar datos iniciales

```bash
npm run seed
```

Esto reinicia la base de datos y carga:

- 4 socios
- 16 partidos de Liga de Quito 2026
- 9 asientos por partido
- 2 parqueaderos por partido

## Ejecutar la app

```bash
npm run dev
```

Abre:

- Cliente: `http://localhost:5173`
- API: `http://localhost:5001/api/health`

Cuentas de acceso:

```text
alex@skybox.com / Password123!
maria@skybox.com / Password123!
juan@skybox.com / Password123!
sofia@skybox.com / Password123!
```

## Calendario manual Liga de Quito 2026

El proyecto incluye los 16 partidos que proporcionaste manualmente en:

```bash
server/src/data/liga2026ManualMatches.js
```

Incluye partidos de Copa Ecuador, LigaPro y CONMEBOL Libertadores desde el 8 de julio de 2026 hasta el 13 de septiembre de 2026.

Para partidos donde Google mostró la hora como `TBD`, la app guarda una hora temporal al mediodía para poder ordenar la lista, pero en la interfaz muestra:

```text
Hora por confirmar
```

Para reiniciar toda la base y cargar socios + partidos manuales:

```bash
npm run seed
```

Para agregar/actualizar solo estos partidos manuales sin borrar usuarios, liberaciones ni reclamos existentes:

```bash
npm run import:liga-manual
```

La importación crea las asignaciones predeterminadas de 9 asientos y 2 parqueaderos para cualquier partido importado que todavía no tenga asignaciones. Las asignaciones existentes no se sobrescriben.

> Nota: En las pruebas, el plan gratuito de API-Football no permitió usar el parámetro `next` ni acceder a fixtures de 2026. Por eso, para estos partidos de 2026, usa la importación manual salvo que actualices tu plan de API-Football o cambies de proveedor.

## Importar partidos con API-Football

Tienes dos opciones.

### Opción A: Usar el botón de administrador

1. Inicia sesión con `alex@skybox.com / Password123!`.
2. Haz clic en **Importar partidos de Liga**.
3. Ingresa el ID del equipo o déjalo en blanco si ya configuraste `LIGA_TEAM_ID` en `server/.env`.
4. Elige la temporada y el número de partidos a importar.
5. Haz clic en **Importar desde API-Football**.

La app:

- Obtiene fixtures desde API-Football si tu plan tiene acceso a la temporada solicitada.
- Los guarda o actualiza en MongoDB usando el ID externo del fixture.
- Crea las asignaciones de 9 asientos + 2 parqueaderos para partidos nuevos.
- No modifica reclamos/liberaciones existentes.

### Opción B: Usar la línea de comandos

```bash
npm run sync:liga --prefix server
```

## MongoDB Compass

Usa esta cadena de conexión:

```bash
mongodb://127.0.0.1:27017
```

Abre la base:

```bash
skybox_share
```

Colecciones:

- `users`
- `matches`
- `allocations`

La colección `matches` admite partidos manuales e importaciones desde API. Campos importantes:

- `externalId`
- `source`
- `homeTeam`
- `awayTeam`
- `competition`
- `round`
- `stadium`
- `city`
- `apiStatus`

## Flujo principal

1. El socio inicia sesión.
2. Selecciona un partido.
3. Ve los 9 asientos y los 2 parqueaderos.
4. Si no puede asistir, libera uno o más recursos propios.
5. Otro socio puede reclamar un recurso liberado.
6. El recurso reclamado muestra quién lo está usando.
7. El socio que reclamó puede devolverlo al grupo disponible.
8. El propietario original puede cancelar la liberación si nadie lo ha reclamado.
9. El administrador puede agregar partidos manualmente o importar fixtures de Liga de Quito.

## Si aparece `EADDRINUSE` en el puerto 5001

Significa que ya hay otro backend ejecutándose. En Mac puedes liberar el puerto así:

```bash
kill -9 $(lsof -ti:5001)
```

Luego ejecuta nuevamente:

```bash
npm run dev
```

## Ideas para producción

- Invitaciones o notificaciones por correo
- Historial/auditoría de cambios
- Fechas límite para liberar o reclamar recursos
- Flujo de aprobación del administrador
- Integración con Google Calendar
- Sincronización diaria programada
- Validación del calendario contra fuente oficial del estadio o LigaPro
