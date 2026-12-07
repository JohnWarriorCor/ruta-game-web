---
trigger: always_on
---

# Regla: Restricción Absoluta Firebase Spark

1. **Plan gratuito obligatorio:** Toda la arquitectura debe operar dentro de los límites y capacidades gratuitas de **Firebase Spark**.
2. **Servicios prohibidos:**
   - Cloud Functions desplegadas.
   - Firebase Storage.
   - Google Cloud servicios de pago o APIs que exijan activar facturación Blaze.
   - Infraestructura externa o servidores dedicados no autorizados expresamente.
3. **Servicios permitidos y su uso:**
   - **Firebase Authentication:** identidad de jugadores y sesiones.
   - **Cloud Firestore:** perfiles de usuario, historial de partidas, catálogo de metadatos de usuario y configuración/índice de salas privadas.
   - **Firebase Realtime Database (RTDB):** presencia en sala, estado sincronizado en tiempo real de la partida, eventos de turno y baja latencia.
   - **Firebase Hosting:** despliegue de la aplicación Angular PWA y sus recursos estáticos.
4. **Distribución de recursos:** Todas las ilustraciones SVG, fondos, texturas, tipografías locales (si aplica) y archivos de audio se empaquetan como assets estáticos en Angular (`public/` o `src/assets/`).
5. **Control de cuotas Spark:** Minimizar lecturas/escrituras innecesarias, evitar listeners redundantes, desuscribirse al salir de salas y diseñar modelos compactos.
