# Registro de Progreso — RUTA

- **Estado actual:** Aplicación publicada y operativa en **Firebase Hosting (`https://rutagameweb.web.app`)** con backend híbrido **Firebase Spark** completo: **Authentication** (`anonymous` + `emailPassword`), **Cloud Firestore (`STANDARD`, `us-east1`)** y **Realtime Database (`rutagameweb-default-rtdb`, `us-central1`)** (`DEC-020`).
- **Fecha de actualización:** 2026-12-07

## Funcionalidades Terminadas y Activas en Producción
- **Perfiles e Historial en Cloud Firestore (`AuthService`, `ProfileComponent` en `/profile`):**
  - Piloto Invitado (Auth Anónimo) o Correo/Contraseña con vinculación opcional, estadísticas acumuladas (`/users/{uid}`) e historial compartido por partida (`/matchHistory/{matchId}`).
- **Salas Online e Invitaciones (`OnlineRoomService`, `OnlineLobbyComponent` en `/online`):**
  - Creación de salas públicas/privadas (2 a 6 jugadores individuales) en `/roomCodes` (Firestore) y parrilla/presencia `onDisconnect` en `/rooms/{roomId}` (RTDB).
  - Reconexión a partidas en curso (`myReconnectableRooms`, auto-recuperación al recargar navegador y botón `Reconectar` en Portada y `/online`) manteniendo asiento y mano privada.
  - Eliminación completa de salas por parte del anfitrión (`deleteRoom` desde lista de salas, sala de espera o mesa de juego) con limpieza de Firestore + RTDB.
  - Sincronización en tiempo real Host-Authoritative en `/games/{roomId}` con manos privadas aisladas por `uid`.
- **Chat Flotante, Botón Flotante Móvil e Inspección de Zonas Rivales (`GameBoardComponent`):**
  - `FloatingChatComponent` en tiempo real en salas online y notas rápidas en modo local.
  - Botón flotante móvil `.mobile-draw-fab` en pantallas `< 768px` durante la fase de robo.
  - Clic en cualquier competidor o pestaña de piloto para inspeccionar su zona completa (`CardZoneComponent`) sin perder visibilidad de tu mano propia.
- **Identidad Visual y Audio (`DEC-017`, `DEC-018`):**
  - 21 ilustraciones PNG originales en `img/`, favicon oficial `img/ruta-favicon.ico`, música de fondo `media/colombia8bit.mp3` con interruptor y Open Graph `public/og-portada.jpg`.

## Pruebas y Despliegues Ejecutados
1. `firebase deploy --only "firestore,database" --project rutagameweb --non-interactive`: reglas e índices de **Cloud Firestore** y reglas de **Realtime Database** compilados y publicados sin errores.
2. `npx ng test --watch=false`: **8 archivos / 21 pruebas pasadas (`0` fallos)**.
3. `npx ng build` y `firebase deploy --only hosting --project rutagameweb --non-interactive`: compilación y publicación en **https://rutagameweb.web.app**.
