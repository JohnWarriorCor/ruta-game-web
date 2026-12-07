# Backlog del Proyecto — RUTA

| ID | Tipo | Ítem | Prioridad | Fase objetivo | Dependencias | Estado |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **BL-001** | Regla / Definición | Confirmar conteo exacto de copias por carta en el mazo colombiano (`COL-REG-02`) y ajustes eventuales de 5–6 individuales (`COL-REG-04`). *(Ya cerrados: `COL-REG-03`, `COL-REG-05`, `COL-REG-06` en `DEC-015`).* | Media | Siguiente iteración | Aprobación usuario | Parcial |
| **BL-002** | Infraestructura | Inicializar repositorio Git y verificar matriz de compatibilidad sobre Node `v22.19.0`. | Alta | Base | — | Completado |
| **BL-003** | Frontend / Setup | Proyecto Angular 21 Standalone + Signals + Router + SCSS + Tailwind + PrimeNG + GSAP + Font Awesome + PWA + Vitest. | Alta | Base | BL-002 | Completado |
| **BL-004** | Identidad y Assets | Integrar portada original (`img/portada.png`), las 6 cartas PNG originales (`img/*.png`), reverso RUTA y 13 cartas SVG complemento (`2:3`). | Crítica | Actualización | BL-003 | Completado |
| **BL-005** | Motor y Juego | Implementar motor puro modular (`src/app/engine/`), modalidad individual 2–6 jugadores, persistencia `localStorage` y mesa funcional (`GameBoardComponent`). | Crítica | Actualización | BL-003 | Completado |
| **BL-006** | Arte / Assets | Sustituir las 13 cartas SVG complemento y el reverso por las ilustraciones PNG originales del usuario en `img/` (21/21 PNG reales integrados). | Alta | Actualización | Insumos del usuario | Completado |
| **BL-007** | UX / Audio | Incorporar sonidos retro opcionales (silenciables) y coreografías GSAP adicionales al lanzar cartas y ganar la carrera. | Media | Actualización | BL-005 | Completado |
| **BL-008** | Multijugador (Opcional) | Evaluar en el futuro si se habilita multijugador remoto sobre Auth/Firestore/RTDB Spark (Hosting + Analytics ya desplegados en `rutagameweb.web.app`). | Baja | Futuro | Autorización explícita | Diferido |
| **BL-012** | Limpieza | Eliminar el duplicado `docs/mib01_rules.pdf` manteniendo únicamente `references/mib01_rules.pdf`. | Baja | Mantenimiento | Aprobación usuario | Completado |
