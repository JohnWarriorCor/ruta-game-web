---
trigger: always_on
---

# Regla: Seguridad y Limitaciones del Cliente

1. **Transparencia sobre cliente no confiable:** Al no existir Cloud Functions ni servidor autoritativo en Spark, la lógica de turnos, barajado y resolución de jugadas corre en el navegador. Está **prohibido** afirmar que las Security Rules garantizan integridad anti-trampa completa de la partida.
2. **Mitigaciones obligatorias en Firestore y RTDB Rules:**
   - Exigir `request.auth != null` / `auth != null` en operaciones de escritura y lectura privada.
   - Cada usuario solo puede escribir su propio perfil (`/users/{uid}`).
   - En salas/partidas, restringir escrituras a participantes registrados de esa sala y validar tipos, tamaños y campos permitidos mediante Security Rules.
   - No exponer manos privadas de otros jugadores en nodos públicos de RTDB si se separa estado público de manos privadas por `uid` (sujeto al diseño aprobado en `docs/DATABASE_SCHEMA.md`).
3. **Secretos y configuración:**
   - La `firebaseConfig` pública de cliente no sustituye reglas de seguridad.
   - Nunca guardar claves privadas, tokens administrativos ni credenciales de servicio en el repositorio.
4. **Validación de entradas:** Sanitizar alias de jugadores, códigos de sala y mensajes/eventos antes de renderizar o persistir.
