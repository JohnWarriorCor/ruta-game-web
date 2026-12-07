# Catálogo de Cartas — RUTA Colombia

> **Estado:** **100 % de las cartas y el reverso utilizan ilustraciones PNG originales de `img/`** (`1024×1536`, relación `2:3`).
> **Advertencia documental:** `references/mib01_rules.pdf` declara `110 cards` en su portada, sin detallar copias por carta. Las cantidades indicadas abajo corresponden a la distribución paramétrica base en `DEFAULT_DECK_COUNTS` (`106` cartas jugables), sujeta a ajuste si confirmas otro desglose colombiano (`COL-REG-02`).

---

## 1. Reverso y Portada

| Elemento | Archivo original en `img/` | Proporción |
| :--- | :--- | :---: |
| **Portada principal** | `img/portada.png` | `3:2` (`1536×1024`) |
| **Reverso de carta** | `img/reverso.png` | `2:3` (`1024×1536`) |

---

## 2. Cartas de Distancia (5 tipos — 46 cartas base)

| ID técnico | Valor | Nombre oficial en RUTA | Archivo original en `img/` | Copias base `[COL-REG-02]` |
| :--- | :---: | :--- | :--- | :---: |
| `DIST_25` | 25 km | Distancia 25 km | `img/Ruta25K.png` | 10 |
| `DIST_50` | 50 km | Distancia 50 km | `img/Distancia 50_ Ruta Colombiana en Rojo.png` | 10 |
| `DIST_75` | 75 km | Distancia 75 km | `img/Ruta Colombiana_ 75 Kilómetros.png` | 10 |
| `DIST_100` | 100 km | Distancia 100 km | `img/Tarjeta retro del Swift GTI a toda velocidad.png` | 12 |
| `DIST_200` | 200 km | Distancia 200 km *(máx. 2 por jugador)* | `img/Distancia 200 km por Colombia.png` | 4 |

---

## 3. Cartas de Peligro (5 tipos — 18 cartas base)

| ID técnico | Nombre oficial en RUTA | Archivo original en `img/` | Zona objetivo | Copias base `[COL-REG-02]` |
| :--- | :--- | :--- | :--- | :---: |
| `HAZ_STOP` | Semáforo en Rojo | `img/rojo.png` | `drivePile` | 5 |
| `HAZ_SPEED_LIMIT` | Límite de Velocidad (50 km/h) | `img/Peligro_ Límite de Velocidad 50 km_h.png` | `speedLimitPile` | 4 |
| `HAZ_OUT_OF_GAS` | Sin Combustible | `img/sin_combustible.png` | `drivePile` | 3 |
| `HAZ_FLAT_TIRE` | Pinchazo | `img/pinchazo.png` | `drivePile` | 3 |
| `HAZ_ACCIDENT` | Accidente | `img/accidente.png` | `drivePile` | 3 |

---

## 4. Cartas de Solución (5 tipos — 38 cartas base)

| ID técnico | Nombre oficial en RUTA | Archivo original en `img/` | Peligro que resuelve | Copias base `[COL-REG-02]` |
| :--- | :--- | :--- | :--- | :---: |
| `REM_GO` | Arranque (¡A Rodar!) | `img/siga.png` | Inicia recorrido y supera `Semáforo en Rojo` | 14 |
| `REM_END_LIMIT` | Fin del Límite | `img/fin_limite.png` | `Límite de Velocidad (50 km/h)` | 6 |
| `REM_GAS` | Combustible | `img/gasolina.png` | `Sin Combustible` *(no requiere otro Arranque)* | 6 |
| `REM_SPARE_TIRE` | Llanta de Repuesto | `img/llanta.png` | `Pinchazo` *(no requiere otro Arranque)* | 6 |
| `REM_REPAIRS` | Reparación | `img/reparacion.png` | `Accidente` *(no requiere otro Arranque)* | 6 |

---

## 5. Cartas de Seguridad (4 tipos — 4 cartas base)

Valen `100 pts` en turno normal (+ turno extra) o `200 pts` como **Coup Fourré** (colocadas horizontalmente + reposición + turno inmediato); reunir las 4 otorga `+300 pts` adicionales (`700 pts` en total).

| ID técnico | Nombre oficial en RUTA | Archivo original en `img/` | Inmunidad | Copias |
| :--- | :--- | :--- | :--- | :---: |
| `SAF_EMERGENCY` | Vehículo de Emergencia | `img/emergancia.png` | `Semáforo en Rojo` y `Límite de Velocidad` (permite avanzar sin `Arranque` inicial) | 1 |
| `SAF_FUEL_TRUCK` | Camión Cisterna | `img/cisterna.png` | `Sin Combustible` | 1 |
| `SAF_PUNCTURE_PROOF` | Neumáticos Antipinchazos | `img/neumatico.png` | `Pinchazo` | 1 |
| `SAF_DRIVING_ACE` | As del Volante | `img/as_volante.png` | `Accidente` | 1 |
