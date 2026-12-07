# Registro de Progreso — RUTA

- **Estado actual:** Aplicación publicada en **Firebase Hosting** (`https://rutagameweb.web.app`), con **100 % de las 19 cartas + reverso + portada utilizando las imágenes PNG originales de `img/`** (`DEC-017`), pista musical de fondo `media/colombia8bit.mp3` con interruptor persistente y metadatos **Open Graph** basados en la portada (`DEC-018`).
- **Fecha de actualización:** 2026-12-07

## Funcionalidades Terminadas
- **Música de fondo con interruptor (`DEC-018`):**
  - Pista `media/colombia8bit.mp3` servida en `/media/colombia8bit.mp3`, reproducida en bucle a volumen moderado (`0.28`) desde `SoundEffectsService` con desbloqueo limpio en la primera interacción del usuario cuando el navegador restringe el autoplay.
  - Botón accesible `Música ON / Música OFF` en `HomeComponent`, `LobbyComponent` y `GameBoardComponent` con persistencia en `localStorage` (`ruta_colombia_music_v1`), independiente del control `Efectos ON / Efectos OFF`.
- **Open Graph basado en la portada original (`DEC-018`):**
  - Creada miniatura optimizada `public/og-portada.jpg` (`1200×800`, `258 KB`, proporción exacta `3:2` sin recorte de `img/portada.png`) para compatibilidad con WhatsApp, Facebook, Telegram y X.
  - Añadidas etiquetas `canonical`, `og:*` y `twitter:*` en `src/index.html` con mensaje de invitación a jugar en `https://rutagameweb.web.app/`.
- **Integración completa de las 21 ilustraciones PNG originales (`DEC-017`, `BL-006`):**
  - Integrados `img/reverso.png` y las 13 cartas nuevas junto con `img/portada.png` y las 6 cartas previas, eliminando los SVG provisionales.

## Archivos Creados o Modificados en Este Hito
- `angular.json`
- `src/index.html`
- `public/og-portada.jpg`
- `src/app/core/audio/sound-effects.service.ts` (+ `sound-effects.service.spec.ts`)
- `src/app/features/home/home.component.ts`
- `src/app/features/lobby/lobby.component.ts`
- `src/app/features/table/game-board.component.ts`
- Documentación sincronizada: `docs/DECISION_LOG.md`, `docs/PROGRESS.md`.

## Pruebas y Verificaciones Ejecutadas
1. `npx ng test --watch=false` (Vitest `4.1.12`): **7 archivos / 20 tests pasados (`0` fallos)**, incluyendo las 2 pruebas unitarias de `SoundEffectsService` (música de fondo, persistencia en `localStorage` y silencio de efectos).
2. `npx ng build`: **exitoso (`0` errores)** verificando `media/colombia8bit.mp3` y `og-portada.jpg` en `dist/ruta-game-web/browser`.
3. `firebase deploy --only hosting --project rutagameweb --non-interactive`: **despliegue exitoso (`44` archivos)** y verificación HTTP `200` en línea sobre `/media/colombia8bit.mp3`, `/og-portada.jpg` y etiquetas Open Graph en `https://rutagameweb.web.app/`.

## Pendientes Restantes
1. **Cantidades exactas de cartas del mazo colombiano (`COL-REG-02`)** y eventuales ajustes para 5–6 individuales (`COL-REG-04`) si difieren de la distribución base (`106` cartas jugables).

## Próximo Paso
Probar el juego completo con todas las cartas originales en **https://rutagameweb.web.app** (o localmente con `npm start`) e indicar si deseas ajustar el conteo de copias en `DEFAULT_DECK_COUNTS` o habilitar multijugador remoto en el futuro.
