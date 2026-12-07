# Visión General del Proyecto — RUTA

## 1. Resumen Ejecutivo
**RUTA** (nombre provisional de trabajo; subtitulado en los bocetos iniciales como *¡Colombia sobre ruedas!*) es un juego de cartas multijugador web inspirado en los clásicos juegos de recorridos de 1.000 kilómetros. Está diseñado para **2 a 6 jugadores en modalidad individual (sin equipos)** desde el navegador web, con salas privadas por código de invitación, sincronización en tiempo real, orientación principal horizontal (**landscape**) e instalabilidad como **PWA**.

## 2. Propuesta de Valor
- **Estrategia accesible y competitiva:** Combinación de avance por kilómetros, bloqueos tácticos a rivales, remedios oportunos y protecciones permanentes con jugadas sorpresa (*Coup Fourré*).
- **Estética retro de juego de mesa:** Dirección artística inspirada en carteles de viaje de los años 50 y carreteras clásicas, con cartas de alto contraste, texturas sutiles de papel, animaciones coreografiadas con GSAP y sonido ambiental/táctil opcional.
- **Cero fricción de acceso:** Aplicación web progresiva alojada en **Firebase Hosting** bajo el plan gratuito **Firebase Spark**, sin descargas pesadas ni servidores dedicados de pago.

## 3. Alcance de la Versión 1 (v1)
- Modalidad **individual** de **2 a 6 jugadores**.
- Salas privadas mediante código de invitación.
- Partidas en tiempo real con Firebase Realtime Database + persistencia de perfiles/historial en Cloud Firestore.
- Interfaz **landscape-first** adaptable a escritorio, tablets y móviles.
- PWA instalable mediante Angular Service Worker.
- **Fuera de alcance en v1:** Modalidad por equipos, motores gráficos pesados (Phaser/PixiJS), servicios de pago (Cloud Functions, Firebase Storage, Google Cloud Blaze), matchmaking público global con ranking competitivo anti-trampa de nivel servidor.

## 4. Organización del Repositorio y Documentación
- `AGENTS.md`: Contexto permanente principal del proyecto para agentes y desarrolladores.
- `.agents/rules/`: Reglas modulares de arquitectura, frontend, reglamento, Firebase Spark, diseño, testing y seguridad.
- `.agents/skills/`: Procedimientos especializados y guías de fase invocables.
- `docs/`: Especificación de producto, reglamento, catálogo de cartas, arquitectura, base de datos, sistema de diseño, roadmap, registro de decisiones, progreso y backlog.
- `references/`: Documento fuente `mib01_rules.pdf` y notas de análisis (`reference-notes.md`).
- `img/`: Bocetos visuales iniciales de portada y cartas.
- `tests/`: Suite futura de pruebas automatizadas del motor y aplicación.
