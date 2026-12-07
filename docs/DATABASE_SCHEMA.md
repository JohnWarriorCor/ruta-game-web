# Esquema de Datos (Híbrido Cloud Firestore + Realtime Database Spark) — RUTA

> **Estado:** Activo en producción dentro del plan gratuito **Firebase Spark** (`rutagameweb`, Firestore `STANDARD` en `us-east1` + RTDB `rutagameweb-default-rtdb` en `us-central1`).
> **Reglas:** [`firestore.rules`](../firestore.rules), [`firestore.indexes.json`](../firestore.indexes.json) y [`database.rules.json`](../database.rules.json).

---

## 1. Distribución de Servicios Spark

| Servicio | Responsabilidad | Motivo arquitectónico |
| :--- | :--- | :--- |
| **Firebase Authentication** | Identidad de jugadores (`uid`), Piloto Invitado (Anónimo) y Correo/Contraseña (incluyendo vinculación de cuenta). | Verificación directa de `auth.uid` en Firestore Rules y RTDB Rules. |
| **Cloud Firestore (`STANDARD`)** | Perfiles (`/users/{uid}`), índice de salas (`/roomCodes/{code}`) e historial compartido (`/matchHistory/{matchId}`). | Consultas indexadas (`isPublic`, `status`, `participantUids array-contains`), tipado e inmutabilidad estricta. |
| **Firebase Realtime Database** | Sala de espera en vivo (`/rooms/{roomId}`), presencia (`onDisconnect`), estado público/manos privadas (`/games/{roomId}`) y chat flotante (`/chats/{roomId}`). | Baja latencia en tiempo real y detección nativa de desconexión. |
| **Firebase Hosting** | Distribución de la SPA/PWA Angular y assets estáticos (`img/`, `media/`, `public/`). | Alojamiento estático gratuito y rápido. |

---

## 2. Cloud Firestore (Colecciones y Reglas)

- **`/users/{uid}`:** `uid`, `displayName` (2–24), `city` (0–36), `vehicle`, `isGuest`, `createdAt`, `updatedAt`, `stats: { gamesPlayed, gamesWon, totalKm, coupFourreCount }`. Lectura/escritura exclusivas del propietario (`request.auth.uid == uid`).
- **`/roomCodes/{code}`:** `code` (6 chars), `roomId`, `name`, `hostUid`, `hostName`, `status` (`waiting | playing | finished`), `maxPlayers` (2–6), `playerCount`, `isPublic`, `participantUids` (máx. 6), `createdAt`, `updatedAt`. Índice compuesto `(status, isPublic, createdAt DESC)`.
- **`/matchHistory/{matchId}`:** `matchId`, `roomCode`, `finishedAt`, `winnerUid`, `winnerName`, `playerCount`, `participantUids`, `standings`. Lectura restringida a participantes (`request.auth.uid in resource.data.participantUids`), índice `(participantUids CONTAINS, finishedAt DESC)`.

---

## 3. Firebase Realtime Database (`rooms`, `games`, `chats`)

- **`/rooms/{roomId}`:** `meta`, `players/{uid}`, `presence/{uid}` (`onDisconnect`).
- **`/games/{roomId}`:**
  - `publicState`: estado público de mesa sin cartas en mano de rivales (`handCount` únicamente).
  - `hands/{uid}`: `{ cards }` — `.read: "auth.uid === $uid"`, `.write: hostUid === auth.uid`.
  - `hostSecret`: `{ drawPile, discardPile, allHands }` — lectura y escritura exclusivas de `hostUid`.
  - `actionRequests/{requestId}`: solicitudes enviadas por participantes y ejecutadas deterministamente por el anfitrión en `src/app/engine/`.
- **`/chats/{roomId}/{messageId}`:** mensajes del chat flotante (1–240 caracteres, `uid === auth.uid`, solo participantes de la sala).
