# Esquema de Datos (Firestore + Realtime Database) — RUTA

> **Estado:** Diseño inicial de Fase 0 (sujeto a ajuste fino tras cerrar reglas pendientes en Fase 2 y antes de implementar en Fase 3).
> **Restricción:** 100 % compatible con **Firebase Spark** (sin Cloud Functions ni Storage).

---

## 1. Distribución de Responsabilidades

| Base de datos | Datos almacenados | Motivo arquitectónico |
| :--- | :--- | :--- |
| **Cloud Firestore** | Perfiles de usuario, estadísticas acumuladas, historial de partidas terminadas, índice de códigos de invitación de salas. | Consultas estructuradas, persistencia durable y bajo volumen de escrituras por partida. |
| **Firebase Realtime Database (RTDB)** | Estado vivo de la sala de espera, presencia (`onDisconnect`), estado público de la mesa, manos privadas por `uid`, cola de acciones/eventos. | Baja latencia en tiempo real, detección nativa de desconexión (`onDisconnect`) y menor costo de cuotas Spark para actualizaciones frecuentes de turno. |

---

## 2. Cloud Firestore (Colecciones Iniciales)

### `/users/{uid}`
- `uid`: `string`
- `displayName`: `string` (máx. 24 caracteres)
- `avatarId`: `string` (identificador de avatar retro estático, ej. `"r4-amarillo"`)
- `createdAt`: `timestamp`
- `updatedAt`: `timestamp`
- `stats`: `{ gamesPlayed: number, gamesWon: number, totalKm: number, coupFourreCount: number }`

### `/matchHistory/{matchId}`
*(Solo escritura al finalizar una partida; lectura filtrada por `participantUids`)*
- `matchId`: `string`
- `roomCode`: `string`
- `finishedAt`: `timestamp`
- `winnerUid`: `string`
- `playerCount`: `number` (2–6)
- `participantUids`: `string[]`
- `standings`: `Array<{ uid: string, displayName: string, distanceKm: number, score: number, safetiesCount: number, coupFourreCount: number }>`

### `/roomCodes/{code}`
*(Índice liviano para resolver código de invitación → `roomId` sin escanear colecciones completas)*
- `code`: `string` (ej. 6 caracteres alfanuméricos sin ambigüedad)
- `roomId`: `string`
- `hostUid`: `string`
- `status`: `'waiting' | 'playing' | 'finished'`
- `maxPlayers`: `number` (2–6)
- `createdAt`: `timestamp`
- `expiresAt`: `timestamp`

---

## 3. Firebase Realtime Database (Árbol Inicial)

### `/rooms/{roomId}`
- `meta`:
  - `code`: `string`
  - `hostUid`: `string`
  - `status`: `'waiting' | 'playing' | 'finished'`
  - `maxPlayers`: `number` (2–6)
  - `createdAt`: `number` (ServerValue.TIMESTAMP)
  - `rulesConfig`: objeto de configuración aprobada de partida (ej. opciones que se definan al cerrar Fase 2)
- `players/{uid}`:
  - `uid`: `string`
  - `displayName`: `string`
  - `avatarId`: `string`
  - `seatIndex`: `number` (0..5)
  - `ready`: `boolean`
  - `connected`: `boolean`
  - `lastSeen`: `number`
- `presence/{uid}`: gestionado con `onDisconnect()` para marcar `connected: false`.

### `/games/{roomId}`
*(Separación de estado público vs. estado oculto por diseño Spark)*
- `publicState`:
  - `turnIndex`: `number`
  - `activePlayerUid`: `string`
  - `phase`: `'draw' | 'action' | 'reaction_window' | 'finished'`
  - `deckCount`: `number`
  - `discardTop`: `{ cardId: string, type: string } | null`
  - `discardCount`: `number`
  - `winnerUid`: `string | null`
  - `version`: `number` (contador monotónico de versión de estado)
  - `lastAction`: `{ seq: number, actorUid: string, type: string, targetUid?: string, cardType?: string, timestamp: number }`
  - `zones/{uid}`:
    - `distanceKm`: `number`
    - `distanceCards`: `Record<string, number>` (conteo por valor: `'25'`, `'50'`, `'75'`, `'100'`, `'200'`)
    - `drivePileTop`: `string | null` (ej. `'REM_GO'`, `'HAZ_FLAT_TIRE'`)
    - `speedLimitActive`: `boolean`
    - `safetyArea`: `Array<{ cardType: string, isCoupFourre: boolean }>`
    - `handCount`: `number`
    - `score`: `number`
- `hands/{uid}`:
  - `cards`: `string[]` (IDs de carta en mano; **regla RTDB: solo legible por `auth.uid === $uid`**, escrito por el host al repartir/robar)
- `hostDeck/{roomId}` (bajo `/games/{roomId}/hostSecret`):
  - `drawPile`: `string[]`
  - `discardPile`: `string[]`
  - **Regla RTDB:** solo legible y escribible por `root.child('rooms').child($roomId).child('meta/hostUid').val() === auth.uid`.
- `actionRequests/{roomId}/{requestId}`:
  - Solicitudes de jugada enviadas por cada cliente participante (`actorUid === auth.uid`) para que el cliente anfitrión ejecute la transición determinista en `engine/` y actualice `publicState` + `hands`.

> **Nota sobre seguridad (véase `docs/ARCHITECTURE.md` §5):** Este esquema evita exponer las cartas del mazo y de rivales a jugadores no-anfitriones mediante Security Rules, pero como el cliente anfitrión realiza el barajado y reparto sin Cloud Functions, el navegador del anfitrión sigue siendo un entorno de confianza relativa adecuado para salas privadas entre conocidos.
