# Notas de Referencia Documental — `mib01_rules.pdf` e Insumos Visuales (`img/`)

> **Documento fuente analizado:** `references/mib01_rules.pdf` (copia exacta de `docs/mib01_rules.pdf`, código impreso `2014-1/MIB01/GRE01`, ©2014 Dujardin / Asmodee, 7 páginas).
> **Insumos visuales observados en el repositorio:** `img/portada.png`, `img/Ruta25K.png`, `img/Distancia 50_ Ruta Colombiana en Rojo.png`, `img/Ruta Colombiana_ 75 Kilómetros.png`.

Este documento separa estrictamente lo que está **verificado en la fuente**, lo que corresponde a **decisiones de diseño aprobadas para RUTA**, lo que está **pendiente de confirmar** antes de Fase 2 y las **inferencias técnicas**.

---

## 1. Reglas Verificadas en `references/mib01_rules.pdf`

### 1.1 Datos generales del documento
- **Título de la referencia:** *Mille Bornes — The Great Classic* (pág. 1).
- **Número de jugadores impreso:** `2, 3, 4 or 6 players` (pág. 1).
- **Contenido declarado:** `110 cards (Safety, Hazard and Remedy cards), 4 quick reference cards, card tray, and rules` (pág. 1). *(Nota: aunque el paréntesis de portada no menciona "Distance", las cartas Distance se muestran y describen en las págs. 3–5).*
- **Objetivo:** Ser el primer jugador (o equipo, en la variante por equipos de la referencia) en alcanzar `1000 Miles, or more!` en su Zona de Conducción (págs. 2, 4).
- **Victoria por puntos:** Se lleva registro de puntos; el jugador/equipo con más puntos gana (pág. 2). *(El PDF no especifica un umbral acumulado de puntos de partida larga).*

### 1.2 Inicio de partida (`GAME SETUP`, pág. 4)
1. Entregar 1 carta de referencia rápida a cada jugador y retirar las sobrantes.
2. Barajar las cartas de juego y repartir **6 cartas** a cada jugador.
3. Colocar el mazo restante boca abajo en el centro como pila de robo (*draw pile*).
4. Cada jugador mira sus propias cartas sin mostrarlas.
5. **Empieza el jugador más joven** y el juego continúa en sentido horario (*clockwise*).

### 1.3 Zonas de la mesa (`PLAYER CARD PLACEMENT - YOUR DRIVING`, pág. 3)
Cada jugador tiene una *Driving Zone* compuesta por cuatro áreas diferenciadas:
1. **Drive pile:** Primera carta obligatoria debe ser **GO (`Drive`)** o la protección **Emergency Vehicle**. Aquí caen los ataques (excepto Speed Limit) y los remedios (excepto End of Speed Limit).
2. **Speed Limit pile:** Separada del Drive pile. Los oponentes juegan aquí **Speed Limit (50)** y el jugador juega encima **End of Speed Limit**.
3. **Safety Area:** Las cartas de Protección (*Safety*) se colocan una al lado de la otra (sin apilar) para que todos vean inmunidades activas. Si se juega como **Coup Fourré**, se coloca **horizontalmente**.
4. **Distance card pile(s):** Cartas de distancia ordenadas por valor (`25`, `50`, `75`, `100`, `200`). Máximo **2 cartas de `200`** por partida/zona de conducción (págs. 3, 5).

### 1.4 Flujo de turno (`HOW TO PLAY: 2 TO 4 PLAYERS`, pág. 4)
1. Al iniciar tu turno, robas **1 carta** de la **pila de robo** *o* la primera carta de la **parte superior de la pila de descarte** (pasas a tener 7 cartas).
2. Juegas **1 carta** (en tu Driving Zone o en la de un oponente) **o** descartas **1 carta** boca arriba en la pila de descarte (vuelves a 6 cartas).
   - **Arranque:** Una carta `GO` (`Drive`) o `Emergency Vehicle` debe jugarse primero antes de poder jugar cartas de Distancia.
   - **Distancia:** Requiere tener `GO` (o `Drive`) visible en el tope del Drive pile — o haber jugado `Emergency Vehicle` al inicio / sin ataque activo encima. *(Ver matiz sobre remedios en sección 1.5).*
   - **Protección (Safety):** Te otorga **un turno gratis adicional** (*pick another card* / juegas inmediatamente otra vez, págs. 4, 6).
   - **Ataque (Hazard):** Se juega sobre la Drive pile (o Speed Limit pile si es Speed Limit) de un oponente, salvo que tenga la Safety protectora correspondiente.
   - **Remedio (Remedy):** Se juega sobre tu Drive pile (o Speed Limit pile para End of Speed Limit) para resolver el ataque activo.
   - **Descarte obligatorio:** Si no puedes jugar ninguna carta (o decides no hacerlo), descartas 1 carta boca arriba.
3. Termina el turno y continúa el jugador de tu izquierda (sentido horario).
4. **Mazo agotado:** Cuando no quedan cartas en la pila de robo, se **rebaraja la pila de descarte** para crear una nueva pila de robo (pág. 4).
5. **Fin de mano:** Continúa hasta que un jugador alcance **1000 Miles or more** con sus cartas de Distancia y Protección en su Driving Zone (pág. 4).

### 1.5 Reglas de cartas verificadas (págs. 2, 3, 5, 6)
- **Nota clave sobre `GO` tras Remedio (pág. 3):** *"Always play a green Remedy card before you play any Distance cards. NOTE: There are 4 other green Remedy cards. Also note that a GO card is not required after you play a Remedy card."* (En esta edición MIB01, después de remediar Gas/Spare Tire/Repairs no hace falta otro GO adicional; solo el `Red Light`/`Stop` requiere `Drive`/`GO` o `Emergency Vehicle`).
- **Regla de ataques simultáneos (pág. 5):** Un jugador **no puede** recibir 2 cartas Hazard simultáneamente en su Drive pile. Sin embargo, **sí puede** tener simultáneamente un Hazard en su Drive pile y un `Speed Limit` en su Speed pile.
- **Correspondencia Ataque / Remedio / Protección (pág. 6 diagrama y págs. 5–6 texto):**
  1. `Out of Gas` (`O`) → Remedio: `Gas` (`G`) → Protección: `Fuel Truck`
  2. `Flat Tire` (`F`) → Remedio: `Spare Tire` (`ST`) → Protección: `Puncture-Proof`
  3. `Accident` (`A`) → Remedio: `Repairs` (`R`) → Protección: `Driving Ace` *(escrito "Diving Ace" por errata en pág. 6 texto)*
  4. `Red Light` / `Stop` → Remedio: `Drive` (`GO`) → Protección: `Emergency Vehicle`
  5. `Speed Limit` (`50`) → Remedio: `End of Speed Limit` → Protección: `Emergency Vehicle` *(el diagrama de pág. 6 vincula `Emergency Vehicle` a ambos: `Speed Limit` y `Red Light`/`Stop`)*.
- **Efecto de `Speed Limit` (pág. 5):** Impide jugar cartas de Distancia de valor superior a `50` (`75`, `100`, `200`) hasta cubrirlo con `End of Speed Limit`.
- **Efecto de `Safety` sobre ataque activo (pág. 6):** Si hay un Hazard en el tope del Drive pile y juegas la Safety correspondiente, la Safety cancela inmediatamente su efecto y te permite jugar de inmediato otra vez.
- **Efecto especial de `Emergency Vehicle` (págs. 3, 6):** Al jugarla, no necesitas carta `GO` al inicio de la partida para empezar a avanzar.

### 1.6 Coup Fourré (págs. 6–7)
- Se ejecuta inmediatamente cuando un oponente juega el Hazard correspondiente en tu Driving Zone, aunque **no sea tu turno**.
- Ventajas verificadas en pág. 7:
  1. Cancela el ataque recibido y **descarta el Hazard**.
  2. Robas **1 carta** para reponer tu mano (de 5 vuelves a 6).
  3. **Juegas inmediatamente otra vez**: robas otra carta (7) y ejecutas tu turno normal. El juego continúa con el jugador a tu izquierda.
  4. Cualquier jugador situado entre el atacante y tú **pierde su turno**.
  5. Ganas **200 puntos** por el Coup Fourré.
  6. La Safety queda activa el resto de la partida y se coloca **horizontalmente** en la Safety Area.

### 1.7 Puntuación verificada (`SCORING`, pág. 3)
- **Distance:** `1` punto por milla recorrida.
- **Each safety:** `100` puntos al jugarla.
- **Coup Fourré:** `200` puntos al jugarla.

### 1.8 Reglas rápidas opcionales (`FAST PLAY RULES`, pág. 4)
1. Cuando un oponente juega un Hazard en tu Drive pile, puedes jugar **inmediatamente** una carta Remedy (sin ganar ni perder puntos extra, a diferencia del Coup Fourré), y el juego continúa en su flujo normal.
2. Un jugador puede elegir pasar su turno para descartar y reemplazar (del mazo de robo) **hasta 6 cartas** de su mano.

### 1.9 Variantes por número de jugadores en la fuente (págs. 4–5)
- `2 to 4 players`: modalidad individual.
- `4 to 6 players, in teams of 2`: parejas de 2 jugadores que comparten Driving Zone y alternan turnos. *(No documenta 5 jugadores individuales ni 6 jugadores individuales).*

### 1.10 Erratas e inconsistencias internas detectadas en `mib01_rules.pdf`
1. **Pág. 3:** Dice *"There are 5 other red Hazard cards"*, pero la ilustración de la pág. 2 y las fichas de las págs. 5–6 listan **5 tipos en total** (`Stop`/`Red Light`, `Speed Limit`, `Out of Gas`, `Flat Tire`, `Accident`).
2. **Pág. 6:** El texto dice *"Diving Ace"*, mientras que la ilustración de la carta dice *"Driving Ace"*.
3. **Pág. 1 y completo del PDF:** Indica `110 cards` en portada, pero **no especifica cuántas copias existen de cada valor de Distancia ni de cada Ataque, Remedio y Protección**.

---

## 2. Observación de Insumos Visuales Existentes (`img/`)
- `img/portada.png`: Título **RUTA — ¡COLOMBIA SOBRE RUEDAS!**, etiqueta *"8 AÑOS EN ADELANTE | 2 – 6 JUGADORES | JUEGO DE ESTRATEGIA Y CARRERAS"*. Ilustración retro años 50 de un Renault 4 amarillo en carretera andina colombiana, palmas, casona tradicional, señal amarilla de curvas y 4 cartas esquemáticas (roja, verde, azul y amarilla `100`).
- `img/Ruta25K.png`: Carta **DISTANCIA 25 — 25 KM** en crema vintage, verde carretera, amarillo ruta y rojo/negro; Renault 4 amarillo con placa `"COLOMBIA RUTA"`, bandera a cuadros.
- `img/Distancia 50_ Ruta Colombiana en Rojo.png`: Carta **DISTANCIA 50 — 50 KM** con automóvil clásico rojo en carretera montañosa y cafetales.
- `img/Ruta Colombiana_ 75 Kilómetros.png`: Carta **DISTANCIA 75 — 75 KM** con Mazda 323 rojo clásico, placa `"COLOMBIA RUTA"` y paisaje cafetero andino.

---

## 3. Decisiones de Diseño Aprobadas para RUTA
- **Modalidad:** Individual, sin equipos, para **2 a 6 jugadores** (descartando la variante por equipos de la referencia).
- **Meta de recorrido:** **1.000 kilómetros** (adaptación métrica en km de las 1.000 millas).
- **Identidad visual:** Retro años 50 (paleta oficial, `Bree Serif`, `Roboto Condensed`, `Nunito Sans`), sin emojis como arte definitivo de cartas, landscape-first.
- **Arquitectura:** Angular + Firebase Spark (sin Cloud Functions ni Storage).

---

## 4. Contradicciones y Reglas Críticas Pendientes de Confirmar (Bloqueantes para Fase 2)

| ID | Tema | Qué dice `mib01_rules.pdf` | Brecha o contradicción con RUTA | Confirmación requerida |
| :--- | :--- | :--- | :--- | :--- |
| **REG-01** | Composición exacta del mazo (110 cartas) | Solo indica "110 cards" sin desglose por carta. | El motor no puede construir ni barajar un mazo sin cantidades exactas. | Definir cantidad exacta de cada Distancia (25, 50, 75, 100, 200), Ataque (5), Remedio (5) y Protección (4). |
| **REG-02** | Modalidad individual de 5 y 6 jugadores | Solo contempla 2–4 individuales y 4 o 6 en equipos de 2. | RUTA exige 2–6 jugadores individuales (incluye 5 y 6 sin equipos). | Confirmar si el mazo único de 110 cartas aplica a 2–6 individuales (con rebaraje de descarte) o si cambia el tamaño/regla de robo. |
| **REG-03** | Condición de meta: exacta vs. "1.000 o más" | Dice `1000 Miles or more` (pág. 4). | Algunas variantes de Mille Bornes exigen llegar a 1.000 exactos. | Confirmar si en RUTA gana quien alcance `>= 1.000 km` (fiel a MIB01) o `= 1.000 km` exactos. |
| **REG-04** | Robo del descarte y rebaraje del mazo | Permite robar el tope del descarte y rebarajar el descarte al agotarse el mazo (pág. 4). | En reglas clásicas de 1962 no se roba del descarte ni se rebaraja. | Confirmar si RUTA adopta literalmente MIB01 (sí robo del descarte + sí rebaraje). |
| **REG-05** | Primer jugador | "The youngest player starts" (pág. 4). | En partida online anónima/privada no existe edad verificada ni es deseable pedirla. | Confirmar regla digital: anfitrión, aleatorio, o rotación en revanchas. |
| **REG-06** | Estructura de partida y bonificaciones de puntaje | 1 pt/milla, 100 por Safety, 200 por Coup Fourré; dice "el de más puntos gana" sin definir meta de puntos (págs. 2–3). | No queda claro si termina en 1 carrera (gana quien llega a 1.000 km) o varias rondas a 5.000 pts, ni si existen bonos clásicos (400 meta, 300 sin 200s, etc.). | Confirmar partida a 1 ronda (o configurable) y tabla oficial de puntuación RUTA. |
| **REG-07** | Reglas `Fast Play` | Incluye remedio inmediato y descarte/reemplazo de hasta 6 cartas (pág. 4). | Puede alterar fuertemente el ritmo online y la interacción con Coup Fourré. | Confirmar si se omiten en v1 o si se habilitan como opción de sala. |
| **REG-08** | Alcance de `Emergency Vehicle` y estado inicial sin `GO` | `Emergency Vehicle` evita necesitar `GO` al inicio y protege de `Red Light` y `Speed Limit` (págs. 3, 6). | Falta precisar: ¿puede atacarse a un jugador que aún no ha jugado `GO`? Si juega `Emergency Vehicle` teniendo `Red Light` y `Speed Limit`, ¿cancela ambos? ¿El Coup Fourré aplica igual sobre `Speed Limit`? | Confirmar tabla de estados límite para la máquina de estados. |
| **REG-09** | Nomenclatura oficial de cartas en RUTA | Nombres en inglés (*Stop/Red Light, Speed Limit 50, Out of Gas, Flat Tire, Accident*, etc.). | RUTA tiene identidad en español (*¡Colombia sobre ruedas!*, `DISTANCIA 25 KM`). | Confirmar nombres finales en español para las 19 tipologías de carta. |
| **REG-10** | Contradicción interna "5 other red Hazard" vs. 5 totales | Pág. 3 dice "5 other"; págs. 2 y 5–6 muestran 5 totales. | Confirmar que existen exactamente 5 tipos de Ataque. | Confirmar catálogo cerrado de 5 Ataques, 5 Remedios, 4 Protecciones y 5 Distancias. |

---

## 5. Inferencias Técnicas (No Reglas Oficiales)
- `[INFERENCIA TÉCNICA]` Para 2–6 jugadores en partida digital con salas privadas, un límite máximo de 110 cartas con rebaraje automático de la pila de descarte evita que la partida se bloquee por falta de cartas cuando juegan 5 o 6 personas (6 jugadores × 6 cartas = 36 cartas en mano, quedando 74 cartas en mesa/robo).
- `[INFERENCIA TÉCNICA]` En `Coup Fourré` online, tras jugarse un Ataque contra un jugador objetivo, la máquina de estados deberá abrir una ventana determinista de respuesta (ej. confirmación o detección automática del cliente objetivo con temporizador configurable) o resolución por turnos/prioridad para evitar condiciones de carrera en RTDB.
- `[INFERENCIA TÉCNICA]` Si una carta de Protección (`Safety`) da turno extra y es la última carta jugable/disponible, debe mantenerse la coherencia del robo antes de jugar.
