---
name: firebase-spark
description: >-
  Designs and verifies Firebase Authentication, Firestore, Realtime Database, Hosting, and Security Rules within the free Firebase Spark plan.
  Use when designing schemas, writing security rules, integrating Angular with Firebase, or reviewing Spark quota and client-trust boundaries.
---

# Skill: Integración Firebase Spark

## Propósito
Operar 100 % dentro del plan gratuito Firebase Spark sin depender de Cloud Functions, Firebase Storage ni servicios de pago de GCP, manteniendo transparencia sobre los límites de seguridad de un motor ejecutado en el cliente.

## Procedimiento
1. Revisar `.agents/rules/firebase-spark.md`, `.agents/rules/security.md` y `docs/DATABASE_SCHEMA.md`.
2. Verificar que la solución propuesta NO use Cloud Functions, Storage, Cloud Run, App Check de pago ni triggers de servidor.
3. Asignar responsabilidades correctamente:
   - **Authentication:** identidad y UID de jugador.
   - **Firestore:** perfil de usuario, estadísticas/historial, catálogo o índice de salas privadas por código de invitación.
   - **Realtime Database (RTDB):** presencia (`onDisconnect`), estado vivo de la mesa y secuencia de jugadas/turnos.
   - **Hosting:** SPA/PWA estática con assets locales.
4. Escribir Security Rules verificando autenticación, propiedad de perfil, pertenencia a sala, tipos de datos y límites de tamaño; documentar explícitamente qué riesgos de cliente no confiable permanecen abiertos sin servidor autoritativo.
5. Probar emuladores o reglas antes de dar por válida cualquier integración.
