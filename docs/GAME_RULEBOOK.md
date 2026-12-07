# Reglamento de Juego — RUTA

> **Estado del documento:** Borrador normativo de Fase 0.
> **Base documental:** `references/mib01_rules.pdf` y `references/reference-notes.md`.
> **Regla de gobierno:** No iniciar la implementación definitiva del motor (Fase 2) hasta resolver todos los puntos marcados como `[PENDIENTE DE CONFIRMAR]`.

---

## 1. Convenciones de Trazabilidad
- **`[VERIFICADA EN MIB01]`**: Regla leída directamente en `references/mib01_rules.pdf`.
- **`[DECISIÓN APROBADA RUTA]`**: Definición confirmada para el producto RUTA.
- **`[PENDIENTE DE CONFIRMAR]`**: Punto ambiguo, faltante o contradictorio que requiere aprobación del usuario.
- **`[INFERENCIA TÉCNICA]`**: Propuesta técnica de implementación sujeta a validación.

---

## 2. Modalidad y Jugadores
- `[DECISIÓN APROBADA RUTA]` **Modalidad individual sin equipos** para **2 a 6 jugadores**.
- `[DECISIÓN APROBADA RUTA]` No se implementará la modalidad por equipos presente en `mib01_rules.pdf` (pág. 5).
- `[DECISIÓN APROBADA RUTA]` La unidad de recorrido es el **kilómetro (km)** con meta de **1.000 km** (adaptación de las 1.000 millas).
- `[PENDIENTE DE CONFIRMAR]` **(REG-02)** Reglas específicas para **5 y 6 jugadores individuales** (MIB01 solo documenta 2–4 individuales y 4 o 6 en equipos de 2).

---

## 3. Preparación e Inicio
- `[VERIFICADA EN MIB01]` (pág. 4) Se baraja el mazo y se reparten **6 cartas** ocultas a cada jugador.
- `[VERIFICADA EN MIB01]` (pág. 4) Las cartas restantes forman la pila de robo boca abajo.
- `[PENDIENTE DE CONFIRMAR]` **(REG-05)** En MIB01 empieza el jugador más joven. En RUTA digital se requiere confirmar el criterio de primer jugador (anfitrión, sorteo aleatorio al iniciar partida, o rotación por ronda).
- `[VERIFICADA EN MIB01]` (pág. 4) El orden de turnos avanza en sentido horario.

---

## 4. Estructura de la Zona de Conducción (Mesa del Jugador)
`[VERIFICADA EN MIB01]` (pág. 3) Cada jugador posee cuatro áreas visibles:
1. **Pila de Marcha (*Drive pile*):**
   - La primera carta jugada debe ser un **Arranque (`GO` / `Drive`)** o la protección **Vehículo de Emergencia (`Emergency Vehicle`)**.
   - Aquí se colocan los ataques de parada/avería y sus remedios.
   - No puede haber dos ataques simultáneos en la pila de marcha (pág. 5).
2. **Pila de Límite de Velocidad (*Speed Limit pile*):**
   - Separada de la pila de marcha.
   - Los rivales juegan aquí `Límite de Velocidad (50)`.
   - El jugador la cubre con `Fin de Límite de Velocidad`.
   - Un jugador **sí** puede tener simultáneamente un ataque en su pila de marcha y un límite de velocidad activo en su pila de límite (pág. 5).
3. **Zona de Protecciones (*Safety Area*):**
   - Las cartas azules de protección se colocan una al lado de la otra (sin apilar) para visibilidad de toda la mesa.
   - Si una protección se juega como **Coup Fourré**, se coloca **orientada horizontalmente**.
4. **Pilas de Distancia (*Distance piles*):**
   - Agrupadas por denominación (`25`, `50`, `75`, `100`, `200`) para facilitar la suma total de kilómetros.
   - Máximo **2 cartas de `200 km`** por jugador en toda la partida (págs. 3, 5).

---

## 5. Secuencia del Turno
`[VERIFICADA EN MIB01]` (pág. 4) En su turno, el jugador activo (con 6 cartas en mano):
1. **Robar 1 carta** (pasa a 7 cartas):
   - `[DECISIÓN APROBADA RUTA]` **(COL-REG-05)** Se roba **exclusivamente de la pila de robo** (prohibido tomar cartas del descarte). Si el mazo de robo se agota, se rebaraja la pila de descartes.
2. **Ejecutar 1 acción** (vuelve a 6 cartas):
   - **Jugar una carta de Arranque / Remedio** sobre su propia zona.
   - **Jugar una carta de Distancia** en sus pilas de distancia (si cumple condiciones de marcha y límite).
   - **Jugar un Ataque** sobre la zona correspondiente de un oponente (si el oponente no tiene la protección vinculada ni otro ataque ya activo en la pila de marcha cuando sea ataque de marcha).
   - **Jugar una Protección** en su zona de protecciones → otorga **un turno adicional inmediato** (roba otra carta y juega de nuevo).
   - **Descartar 1 carta** boca arriba en la pila de descarte.
3. **Fin de turno:** Pasa al siguiente jugador en sentido horario.

### Reglas específicas verificadas sobre Arranque y Remedios
- `[VERIFICADA EN MIB01]` (pág. 3) No es necesario jugar una carta `GO` adicional después de jugar un Remedio de avería (`Gas`, `Spare Tire`, `Repairs`).
- `[VERIFICADA EN MIB01]` (pág. 6) Si tienes un Ataque en el tope de tu pila de marcha y juegas la Protección correspondiente en tu turno, la Protección cancela inmediatamente el efecto del ataque y te concede turno adicional.
- `[VERIFICADA EN MIB01]` (pág. 6) Si juegas `Emergency Vehicle`, no necesitas carta `GO` al inicio de la partida para empezar a avanzar.
- `[PENDIENTE DE CONFIRMAR]` **(REG-08)** Precisar casos borde:
  1. ¿Puede un rival jugar un Ataque (`Out of Gas`, `Flat Tire`, `Accident`, `Red Light`, `Speed Limit`) contra alguien que aún no ha jugado su carta `GO` inicial?
  2. Si un jugador tiene activos simultáneamente un `Red Light` y un `Speed Limit` y juega `Emergency Vehicle`, ¿se cancelan ambos?
  3. ¿Qué ocurre exactamente si la pila de marcha queda cubierta por una Protección o se descarta el Ataque tras `Emergency Vehicle` / otras Protecciones?

---

## 6. Jugada Especial: Coup Fourré
`[VERIFICADA EN MIB01]` (págs. 6–7):
- Cuando un oponente juega un Ataque sobre tu zona de conducción y tú tienes en mano la **Protección** vinculada, puedes revelarla de inmediato aunque no sea tu turno anunciando **"Coup Fourré!"**.
- Efectos verificados (pág. 7):
  1. Cancela inmediatamente el ataque recibido y el Ataque va al descarte.
  2. Robas **1 carta** para reponer tu mano (vuelves a 6 cartas).
  3. **Juegas inmediatamente otra vez** (robas carta de turno y ejecutas tu turno). Los jugadores situados entre el atacante y tú pierden ese turno, y luego el juego continúa hacia tu izquierda.
  4. Obtienes **200 puntos** por el Coup Fourré.
  5. La Protección se coloca **horizontalmente** y te protege el resto de la partida.
- `[PENDIENTE DE CONFIRMAR]` **(REG-08)** Confirmar explícitamente que `Emergency Vehicle` puede ejecutarse como Coup Fourré también cuando un rival juega `Speed Limit (50)` en tu pila de límite.
- `[INFERENCIA TÉCNICA]` En la versión online deberá existir una mecánica determinista de ventana de reacción (botón/aviso al jugador atacado si posee la protección en mano) para resolver Coup Fourré sin ambigüedad de concurrencia.

---

## 7. Restricciones de Distancia y Fin de Partida
- `[VERIFICADA EN MIB01]` (págs. 3, 5) Solo se permiten **2 cartas de `200 km`** por jugador en una partida.
- `[VERIFICADA EN MIB01]` (pág. 5) Con `Speed Limit (50)` activo, solo pueden jugarse distancias de `25` o `50`.
- `[DECISIÓN APROBADA RUTA]` **(COL-REG-03)** La condición de llegada a meta (`>= 1.000 km` vs. `= 1.000 km` exactos) es **configurable en Nueva Partida**.

---

## 8. Puntuación y Reglas Rápidas
- `[VERIFICADA EN MIB01]` (pág. 3):
  - `1 punto` por cada kilómetro recorrido.
  - `100 puntos` por cada carta de Protección jugada en turno normal.
  - `200 puntos` por cada Protección jugada como Coup Fourré.
- `[DECISIÓN APROBADA RUTA]` **(COL-REG-06)** Se suman las **bonificaciones clásicas**: `+400` puntos al alcanzar la meta de 1.000 km, `+300` puntos por llegar sin cartas de `200 km` y `+300` puntos adicionales por reunir las 4 Protecciones (`700 pts` totales).
- `[PENDIENTE DE CONFIRMAR]` **(REG-07)** Confirmar si en el futuro se desean variantes *Fast Play* opcionales.
