# STCI: procedimientos operativos estándar por etapa (receta paso a paso con la app de fichas)

**Versión 1.5 · 11 de diciembre de 2026 (P2 con 18 escenarios, incluido el egreso en el destino; P3 con las dos especificaciones de la variante Q; v1.4: método en cuatro etapas, aprobación de la sesión, línea depurada y exportación) · Flujograma de configuración genérica (Figura 4 del artículo regenerado) · DQ del artículo, sección 3.2 · App de fichas v0.4**

Estos SOP llevan al usuario por el instrumento etapa por etapa, como una receta. Cada paso remite a su ficha interactiva, donde se ven la fórmula, la figura y el ejemplo de SunRail, para contrastar la teoría con lo que calcula la app. Las cifras de ejemplo salen del kit de réplica (audit/stci_check_v14.py y audit/stci_credibility_dq.py, STCI_PAR=tcqsp). Con datos de otra ciudad, la estructura no cambia; cambian los valores.

**Relación con el SOP general (knowledge/claude/UMTP_STCI_SOP_es.md, v1.1).** Ese documento gestiona la cadena completa, del dato al artículo entregado. Estos SOP por etapa cubren el uso del instrumento. Donde un paso ya tiene procedimiento detallado, se cita (SOP-STCI-xx) y no se duplica.

**Cómo leer cada tabla.** Cada paso tiene seis campos:
- **Entrada:** lo que necesita.
- **Acción:** lo que hace el usuario o la app.
- **Fórmula o regla:** lo que aplica.
- **Ficha:** dónde verlo en la app.
- **Salida:** lo que produce.
- **Verificación:** cómo se comprueba que está bien.

**Modo de uso.** Todo lo que sigue es el modo convencional, que es el modo por defecto. En modo avanzado se permiten los cambios marcados con ◇, y el resultado lleva la marca «configuración no estándar» (asistente v0.4, sección 6bis).

## Índice

| ID | Etapa | Pregunta | Fichas | Salida de la etapa |
|---|---|---|---|---|
| SOP-E1 | Configurar: del dato a la variable | ¿Con qué datos de esta ciudad y de este año se alimenta el modelo? | 1.0 a 1.7, C.2 | Conjunto de parámetros con huella, nivel y q de cada entrada |
| SOP-E2 | Diagnosticar: de la variable al semáforo | ¿Dónde se aleja el espaciamiento del óptimo del modelo, y cuánto? | 2.0 a 2.4 | Semáforo por segmento, alertas de hueco y STCI |
| SOP-E3 | Calibrar: del resultado a su credibilidad | ¿Cuánto creer cada diagnóstico? | 3.0 a 3.5, C.2 | Grado por segmento, FC y DQ |
| SOP-E4 | Auditar: de la revisión a la mejora | ¿Qué se aprueba, qué entra al histórico y qué dato conseguir primero? | 4.0 a 4.3, C.1, C.3 a C.5 | FA, reporte comprobado, sesión aprobada o rechazada, histórico y siguiente dato L2 |
| SOP-A | Carga de datos de otra ciudad | ¿Cómo se cargan los datos, con qué fuentes y con qué registro? | A.1 a A.7 | Configuración trazable con registro de auditoría |

```
SOP-A (carga y permisos) ──► SOP-E1 Configurar ──► SOP-E2 Diagnosticar ──► SOP-E3 Calibrar ──► SOP-E4 Auditar
                                    ▲                                                                   │
                                    └──────── aprobado: realimenta la base · C.1: siguiente dato L2 ◄───┘
```

---

## SOP-E1 Configurar: del dato a la variable

**Cuándo.** Al aplicar el instrumento a una ciudad o un año nuevos, o cuando llega un dato nuevo.
**Rol mínimo.** Analista; los datos fuera de catálogo los carga el responsable de datos con facultad delegada (SOP-A).
**Salida.** Un conjunto de parámetros con huella (SOP-STCI-07), con nivel, fuente 1:1 y q de cada entrada.

| Paso | Entrada | Acción | Fórmula o regla | Ficha | Salida | Verificación |
|---|---|---|---|---|---|---|
| E1.1 | GTFS vigente del operador | Cargar el feed y leer las coordenadas de las estaciones | s = distancia entre estaciones consecutivas, en línea recta o por la vía (se declara cuál) | 1.2 | s por segmento; número de segmentos | El calendario del feed cubre el año de aplicación; están todas las estaciones en servicio. SunRail: 16 segmentos, 57.5 mi en línea recta |
| E1.2 | Horario publicado (GTFS) o tiempos observados por parada | Calibrar τ (SOP-STCI-03) | Regresión del tiempo de recorrido frente a la distancia; verificación con TCQSM, Exh. 8-52 | 1.3 | τ central y rango, con su nivel | El valor cae en la verificación TCQSM (1.9–4.1 min). SunRail: 3.0 min (2.3–3.8), L1 |
| E1.3 | Perfil anual NTD de la agencia u origen–destino | Calibrar L (SOP-STCI-04) | L = pasajero-milla ÷ viajes no enlazados, del mismo año y modo | 1.4 | L y rango | La división se reproduce. SunRail: 16.8 mi (15.4–17.0), L1 |
| E1.4 | Velocidades por modo (TCQSM, NTD, NHTS) y, si existen, datos de acceso por estación | Asignar el tamaño de cada estación y su v; si hay datos por estación, calcular la variante Q (SOP-STCI-05) | v por tamaño (S, M, L); s* = √(4·v·L·τ); elasticidad ½ | 1.5 | v por estación, con su nivel | La regla de tamaño está declarada. SunRail: 3 / 13.5 / 26.6 mph → s* 3.17 / 6.73 / 9.45 mi |
| E1.5 | v_cap por tamaño y presupuesto B (encuesta del corredor) | Fijar el alcance de cada estación | alcance = 2·v_cap·B | 1.6 | Alcance por estación | Fuente de B declarada. SunRail: 4.5 mi (S) y 8.86 mi (M, L) con B = 10 min |
| E1.6 | Las entradas anteriores | Declarar nivel, año, granularidad y verificabilidad de cada una (SOP-STCI-06) | Puntaje de 1 a 5 por dimensión; q = promedio de (5 − puntaje)/4 | 1.1, C.2 | q por entrada | Cada entrada tiene cita APA con localizador. SunRail: q de v 0.56 (la más baja) |
| E1.7 | — | Confirmar los parámetros del método ◇ | Banda ±5%; cortes 5/10/15%; e_max 0.25; reglas de grado | 1.7 | Parámetros estándar | La cabecera de la app no muestra la franja «configuración no estándar» |
| E1.8 | Todo lo anterior | Pinar el conjunto de parámetros (SOP-STCI-07) | Huella del conjunto | 1.0 | Configuración lista para ejecutar | La huella queda en el registro (SOP-A, paso A.7) |

**Errores que evita.**
- Mezclar redes distintas en un rango de L, por ejemplo perfiles anteriores y posteriores a la apertura de una estación.
- Usar valores de τ por defecto muy alejados del horario.
- Promediar fuentes de distinto año o tipo.

---

## SOP-E2 Diagnosticar: de la variable al semáforo

**Cuándo.** Después de SOP-E1, o al recalcular con un dato nuevo.
**Rol mínimo.** Analista.
**Salida.** Semáforo por segmento con dirección, alertas de hueco y STCI del corredor.

| Paso | Entrada | Acción | Fórmula o regla | Ficha | Salida | Verificación |
|---|---|---|---|---|---|---|
| E2.1 | v, L y τ de cada estación | Calcular el óptimo del modelo | T(s) = s/(4v) + L·τ/s; s* = √(4·v·L·τ) | 2.1 | s* por estación | En la ficha 2.1, el mínimo de la curva coincide con s*. SunRail S: 3.17 mi |
| E2.2 | s y s* | Calcular la razón de cada segmento, con el s* de la estación de menor velocidad de acceso | r = s/s* | 2.2 (paso ①) | r por segmento | 0 < r; la estación de referencia está declarada |
| E2.3 | r | Calcular la desviación en tiempo | e = (r + 1/r)/2 − 1 | 2.2 (paso ②) | e por segmento | Banda: e ≤ 5% equivale a r entre 0.73 y 1.37. SunRail, Maitland–Winter Park: r 0.84 → e 1.5% |
| E2.4 | e | Asignar nivel y color ◇ | Nivel 0 si e ≤ 5%; 1 si ≤ 10%; 2 si ≤ 15%; 3 si > 15%; un valor igual al corte toma el nivel inferior | 2.2 (paso ③) | Color por segmento | Reparto SunRail: 3 verde, 2 verde claro, 3 ámbar, 8 rojo |
| E2.5 | r y nivel | Asignar dirección y acción | ▼ si r < 1, ▲ si r > 1; acción según la escala de severidad (en banda, vigilar, revisar antes de comprometer capital, análisis obligatorio) | 2.2 (paso ④) | Dirección y acción | SunRail: 11 ▼, 2 ▲, 3 en banda |
| E2.6 | s y alcance | Evaluar la alerta de hueco | hueco si s > 2·v_cap·B; B umbral = s/(2·v_cap) | 2.3 | Alertas y su B umbral | SunRail: 3 alertas (B umbral 12.8 / 11.4 / 10.3 min) |
| E2.7 | e de todos los segmentos | Calcular el STCI ◇ | c = max(0, 1 − e/0.25); STCI = 100 × promedio de c | 2.4 | STCI y su color en la escala 40/60/80 | La app y el kit dan la misma cifra. SunRail: 41.8, ámbar |
| E2.8 | Semáforo y STCI | Revisar la lectura conjunta | El STCI se presenta siempre con el reparto de colores | 2.0, 2.4 | Tablero del corredor | Ningún reporte muestra el STCI sin el reparto |

**Errores que evita.**
- Leer «X% más corto que el óptimo» como un problema. Esa lectura mira la distancia, no el tiempo (ficha 2.2, Maitland–Winter Park).
- Presentar el promedio del corredor sin los colores que esconde.

---

## SOP-E3 Calibrar: del resultado a su credibilidad

**Cuándo.** Siempre antes de reportar un color o el STCI.
**Rol mínimo.** Analista.
**Salida.** Grado de credibilidad por segmento, FC y DQ.

| Paso | Entrada | Acción | Fórmula o regla | Ficha | Salida | Verificación |
|---|---|---|---|---|---|---|
| E3.1 | Rangos de τ, v, L y B | Correr el Monte Carlo (SOP-STCI-08) | P1 = % de 5,000 simulaciones que mantienen la banda base | 3.1 | P1 por segmento; STCI P5/P50/P95 | Semilla y número de corridas declarados. SunRail: 33.4 / 42.4 / 51.3 |
| E3.2 | Variantes estructurales de v y L | Correr los 18 escenarios (Anexo D: A a P, más R y S con egreso en el destino) | P2 = escenarios, de 18, que mantienen la banda base | 3.2 | P2 por segmento; rango del STCI | SunRail: 39.1–69.6 de A a P; R 56.2 y S 58.9; 3 segmentos con la misma banda en los 18 |
| E3.3 | Datos de acceso por estación | Correr la variante Q en sus dos especificaciones (otros modos a pie; bus a 13.5 mph) | P3 = 1 si la banda no cambia con ninguna de las dos | 3.3 | P3 por segmento | SunRail: Q 57.3 (7 de 16 cambian); Q con bus 47.0; P3 sí en 8 de 16 |
| E3.4 | P1, P2 y P3 | Asignar el grado ◇ | Robusto: P1 ≥ 95, P2 = 18, P3. Probable: P1 ≥ 90, P2 ≥ 13, P3. Frágil: P1 < 80 y P2 < 9. Condicional: el resto | 3.4 | Grado por segmento | SunRail: 3 R, 1 P, 11 C, 1 F. Sólido = R o P; trama = C; contorno discontinuo = F |
| E3.5 | q de cada entrada | Calcular el DQ ◇ | DQ = mínimo de q en s, τ, L y v; la alerta de hueco usa s, v_cap y B | C.2 | DQ y su escalón | Si DQ < 0.40, el semáforo sale en gris y no se emite. SunRail: 0.56, provisional bajo |
| E3.6 | P3 | Calcular FC | FC = n(P3 sí)/n | 3.5 | FC con su color | SunRail: FC 8/16 = 0.50 (ámbar) |

**Errores que evita.**
- Llamar «robusto» a un diagnóstico que solo es estable en la simulación. Ejemplo: DeBary–Sanford, con 100% en Monte Carlo pero condicional por P3.
- Reportar un color sin su grado.
- Usar el gris para algo que no sea DQ < 0.40.


## SOP-E4 Auditar: de la revisión a la mejora

**Cuándo.** Después de SOP-E3, antes de reportar y cada vez que llega una corrida nueva.
**Rol mínimo.** Analista para preparar; un usuario autorizado distinto de quien firmó aprueba la sesión (SOP-A).
**Salida.** FA, reporte comprobado, sesión aprobada o rechazada, histórico (general y depurado) y siguiente dato L2.

| Paso | Entrada | Acción | Fórmula o regla | Ficha | Salida | Verificación |
|---|---|---|---|---|---|---|
| E4.1 | Grados (E3.4) | Calcular FA | FA = n(Robusto o Probable)/n | 4.1 | FA con su color | SunRail: FA 4/16 = 0.25 (rojo) |
| E4.2 | Color, grado, nivel de entradas y DQ | Redactar la lectura | Matriz color × grado; sin L2 no hay alerta vinculante | 2.2, 4.2 | Reporte por segmento | Comprobación de la ficha 4.2: color con dirección y grado; «tiempo adicional, en el modelo»; nivel de las entradas; ningún juicio sobre el servicio |
| E4.3 | Sesión firmada y reporte comprobado | Revisar y aprobar, categorizar o descartar la sesión | Lo aprobado o categorizado (no descartado) entra a la línea depurada y realimenta la base; lo demás queda solo en el histórico general con su estado. Quien firmó no aprueba. Facultad «aprobar o categorizar sesiones» (moderador, delegable) | 4.3 | Estado de la sesión; línea depurada | Cada decisión queda en el registro (A.7). SunRail, sesión de ejemplo: 3 de 4 corridas en la línea depurada |
| E4.4 | Pruebas que fallan | Elegir el siguiente dato L2 | Si falla P3: acceso por estación; si falla P2: supuestos estructurales; si falla P1: rangos de entrada. Orden por impacto en el STCI | C.1 | Dato a conseguir y vuelta a SOP-E1 | SunRail: 1.º v por estación, 2.º τ observado, 3.º L por estación |
| E4.5 | Datos trimestrales publicados | Monitor de deriva (SOP-STCI-15) | Revisión si 2 o más segmentos cambian de color o si el STCI baja más de 5 puntos | C.1 | Decisión de revisión | Registro en SOP-STCI-17 |
| E4.6 | Corrida firmada (A.6) | Registrar la corrida en el historial y compararla con la referencia vigente | Se guardan fecha, configuración, huella, e_max, cortes de severidad y de grado, DQ, STCI, colores y grados. Solo se comparan corridas con el mismo e_max y los mismos cortes (artículo, Anexo G, Tabla 19); si difieren, «no comparable». Cada cambio lleva su causa: dato nuevo, configuración o corredor | C.3 | Fila del historial, ΔSTCI, ΔDQ, cambios de color y decisión del monitor de deriva | El cambio se juzga favorable si sube el DQ, FC o FA o una entrada pasa a fuente verificable; el STCI se reporta, no se califica. SunRail: v13 36.1 → TCQSP 41.8 (7 cambios de color); variante Q 57.3, DQ 0.56 → 0.75 |
| E4.7 | Historial o segmentos de la referencia vigente | Ubicar los puntos en la matriz de cuadrantes y leer sus palancas ◇ | Cuadrante = (X ≥ corte_X, Y ≥ corte_Y); cortes por defecto del método (STCI 60, DQ 0.60, c 0.60, P1 90, P2 11). Otro corte solo en modo avanzado, con marca «configuración no estándar» y fila en el registro | C.4 | Cuadrante por punto, trayectoria y palancas con efecto calculado por el kit | Los cuadrantes ordenan señales de revisión; no califican al servicio. SunRail: TCQSP en «señal débil: mejorar el dato»; con variante Q, «desvío con dato suficiente: revisar» |
| E4.8 | Historial (C.3) y criterios de lectura fijados | Analizar el historial: dispersión del punto actual frente a corridas anteriores, variables que lo mueven, correlación y probabilidad | Planos de 2 ejes (4 cuadrantes) o 4 ejes (2 planos); ρ de Spearman; P(STCI ≥ corte) acotada por P5 y P95 del Monte Carlo. Ejes y cortes solo con la facultad «fijar criterios de lectura» (moderador o delegada); cada cambio en el registro | C.5 | Cuadrante del punto actual, trayectoria cronológica, variable que más mueve el STCI, correlaciones y lectura probabilística | Entre corridas, toda estadística con n < 8 se marca «no concluyente»; no hay proyección a futuro sin la serie. SunRail: n = 4 (no concluyente); v es la entrada que más mueve el STCI (32.7–50.4); 5 de 15 pares de variables de segmento con \|ρ\| ≥ 0.503; el más informativo no viene de la fórmula: P1 con c (−0.87), los desvíos grandes son los diagnósticos más firmes |
| E4.9 | Resultado, historial y criterios de lectura | Exportar, imprimir o compartir | CSV del historial y JSON del resultado con metadatos (app, ciudad, fecha, usuario y rol, configuración estándar o no, huella, firma, línea, DQ, licencia); impresión con metadatos; enlace de equipo con ficha, filtros y criterios. Descargar requiere la facultad «descargar resultados e historial» | Todas | Archivo, impresión o enlace | Los valores no públicos nunca se exportan: solo su huella. Cada exportación queda en el registro |

**Errores que evita.**
- Dejar que una sesión sin revisar entre en la línea depurada y contamine la serie.
- Comparar corridas con distinto e_max o cortes.
- Exportar valores no públicos.

---

## SOP-A Carga de datos de otra ciudad

**Pregunta.** ¿Cómo se cargan los datos, con qué fuentes y con qué registro?
**Cuándo.** Al configurar una ciudad en la app, al cargar un dato o al cambiar permisos (control de acceso).
**Referencia.** Asistente v0.4: secciones 2 (pasos), 3 (catálogo), 6 (roles) y 6bis (modos).

| Paso | Entrada | Acción | Fórmula o regla | Ficha o vista | Salida | Verificación |
|---|---|---|---|---|---|---|
| A.1 | Organigrama de la institución | El moderador asigna roles y delega facultades | Cinco roles predefinidos; facultades atómicas | A.7 | Usuarios con rol y facultades | Cada delegación tiene quién, cuándo y vigencia |
| A.2 | Rol del usuario | Elegir la ruta: pública (L0 y L1) o de agencia (añade L2) | El modo convencional rige si no hay facultad de modo avanzado | A.1 | Fuentes visibles en el catálogo | La cabecera muestra el modo |
| A.3 | GTFS | Cargar el corredor | Única entrada obligatoria | A.2 | Segmentos | SOP-E1, paso E1.1 |
| A.4 | Fuente del catálogo, o fuera de catálogo con facultad | Cargar cada variable en su tarjeta | La app pre-recomienda tipo, fuente y formato. Fuera de catálogo: declarar evidencia y aceptar riesgos; marca ◆; segregación de funciones (quien carga no aprueba) | A.3 | Valor con nivel, cita, huella y q | La validez se comprueba: unidad, definición, cobertura de estaciones y fuente declarada |
| A.5 | — | Revisar los parámetros del método | Solo lectura en modo convencional; editables en modo avanzado, con marca y diferencial | A.4, 1.7 | Parámetros confirmados | Sin la franja «configuración no estándar», o con ella y su justificación |
| A.6 | Configuración | Ver el tablero de calidad y la lista «qué dato conseguir primero» | DQ por variable y agregado | A.5, C.2 | Prioridades de datos | El orden coincide con SOP-E4, paso E4.4 |
| A.7 | Configuración aprobada | Ver el resultado y exportar | Fichas 2.2, 2.4, 3.4 y 3.5; PNG 16:9 en modo Captura | A.6 | Fichas y PNG | Los valores no públicos no aparecen en ninguna ficha ni en ningún PNG |
| A.8 | Toda acción | Registrar | Registro inmutable (asistente v0.4, sección 6.5) | A.7 | Registro de auditoría | El auditor reproduce el resultado con la huella |

---

## Mapa paso → ficha (para la app)

| Ficha | Pasos de SOP que la usan |
|---|---|
| 0.0 | Todos (navegación) |
| 1.0 | E1.8 |
| 1.1 | E1.6 |
| 1.2 | E1.1, A.3 |
| 1.3 | E1.2 |
| 1.4 | E1.3 |
| 1.5 | E1.4 |
| 1.6 | E1.5 |
| 1.7 | E1.7, A.5 |
| 2.0 | E2.8 |
| 2.1 | E2.1 |
| 2.2 | E2.2 a E2.5, E4.2 |
| 2.3 | E2.6 |
| 2.4 | E2.7, E2.8 |
| 3.0 | E3 (panorama) |
| 3.1 | E3.1 |
| 3.2 | E3.2 |
| 3.3 | E3.3 |
| 3.4 | E3.4 |
| 3.5 | E3.6 |
| 4.0 | E4 (panorama) |
| 4.1 | E4.1 |
| 4.2 | E4.2 |
| 4.3 | E4.3 |
| C.1 | E4.4, E4.5 |
| C.3 | E4.6 |
| C.4 | E4.7 |
| C.5 | E4.8 |
| C.2 | E1.6, E3.5, A.6 |
| A.1 | A.2 |
| A.2 | A.3 |
| A.3 | A.4 |
| A.4 | A.5 |
| A.5 | A.6 |
| A.6 | A.7 |
| A.7 | A.1, A.8 |
